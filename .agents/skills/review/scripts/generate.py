"""Generate an inline review editor from a read-only Git snapshot."""

import argparse
import base64
import difflib
import gzip
import hashlib
import io
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import tempfile

TEMPLATE = Path(__file__).resolve().parents[1] / "assets" / "editor.html"
MARKER = "__REVIEW_DATA__"
LIMIT = 1_000_000
DIFF = ["diff", "--no-ext-diff", "--no-textconv", "--no-renames", "--no-color"]
HUNK = re.compile(rb"^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@", re.M)
SENSITIVE = re.compile(
    r"(^|/)(.*\.env([.-].*)?|\.envrc|\.aws|\.ssh|\.npmrc|\.netrc|\.pypirc|id_(rsa|ed25519|ecdsa|dsa)"
    r"|\.?((api|access|auth|private)[_-]?)?(key|token)s?(\.(json|txt|ya?ml))?"
    r"|.*\.(key|pem|p12|pfx|jks|keystore)|.*(credentials?|secrets?)(\..*)?)(/|$)", re.I
)


def git(*args, stdin=b"", allow_one=False):
    # check-ignore rejects pathspec magic, including --literal-pathspecs.
    flags = [] if args[0] == "check-ignore" else ["--literal-pathspecs"]
    result = subprocess.run(
        ["git", "--no-optional-locks", *flags, *args],
        input=stdin, stdout=subprocess.PIPE,
    )
    if result.returncode and not (allow_one and result.returncode == 1):
        raise SystemExit("Git failed to read the comparison.")
    return result.stdout


def ignored_paths(paths):
    """Apply local Git exclusions even to tracked files and deleted paths."""
    names = b"".join(b"./" + os.fsencode(path) + b"\0" for path in paths)
    if not names:
        return set()
    ignored = git("check-ignore", "--no-index", "--stdin", "-z", stdin=names, allow_one=True)
    return {os.fsdecode(name.removeprefix(b"./")) for name in ignored.split(b"\0") if name}


def resolve(ref, allow_unborn=False):
    rev = git("rev-parse", "--verify", "--quiet", "--end-of-options", ref + "^{commit}", allow_one=True)
    if not rev:
        if not (allow_unborn and ref == "HEAD"):
            raise SystemExit(f"Unknown commit {ref!r}.")
        # Git knows the empty tree without writing it into the object database.
        rev = git("hash-object", "-t", "tree", "--stdin")
    return rev.decode().strip()


def changes(revs, paths):
    raw = git(*DIFF, "--raw", "--no-abbrev", "-z", *revs, "--", *paths)
    parts = iter(raw.rstrip(b"\0").split(b"\0"))
    entries = {}
    for meta, name in zip(parts, parts):
        old_mode, new_mode, old_id, new_id, status = meta[1:].decode().split()
        if status == "U":
            raise SystemExit("Resolve merge conflicts before taking a review snapshot.")
        entries[os.fsdecode(name)] = (old_mode, new_mode, old_id, new_id)
    if len(revs) == 1:
        for name in git("ls-files", "-z", "--others", "--exclude-standard", "--", *paths).split(b"\0"):
            if not name or name.endswith(b"/"):
                continue
            path = os.fsdecode(name)
            # A staged deletion may have been recreated outside the index.
            before = entries.get(path, ("000000", "", "", ""))
            entries[path] = (before[0], "local", before[2], "")
    return entries


def tracked_files(base, paths):
    """Unchanged paths use the common blob from the base, even for an older target."""
    raw = git("ls-tree", "-rlz", "--full-tree", base, "--", *paths)
    for row in raw.split(b"\0"):
        if not row:
            continue
        meta, name = row.split(b"\t", 1)
        mode, _, oid, size = meta.split()
        yield os.fsdecode(name), mode, oid, int(size) if size != b"-" else 0


def read_blobs(candidates):
    """Read Git objects in bounded batches without following links on disk."""
    start = 0
    while start < len(candidates):
        end, size = start, 0
        while end < len(candidates) and size < 4_000_000:
            size += candidates[end][2]
            end += 1
        batch = candidates[start:end]
        data = io.BytesIO(git("cat-file", "--batch", stdin=b"".join(oid + b"\n" for _, oid, _ in batch)))
        for item, oid, length in batch:
            if data.readline().split() != [oid, b"blob", str(length).encode()]:
                raise SystemExit(f"Cannot read the blob for {item['p']!r}.")
            yield item, data.read(length)
            data.read(1)
        start = end


def local_file(path):
    file = Path(path)
    if file.parent.resolve() != file.parent.absolute():
        raise SystemExit(f"Unexpected symlink in parent path of {path!r}.")
    if file.is_symlink():
        return os.fsencode(os.readlink(file))
    if not file.is_file():
        raise SystemExit(f"Cannot review non-regular file {path!r}.")
    return file.read_bytes()


def lines(data):
    if not data:
        return []
    if b"\0" in data:
        raise ValueError
    return [s.removesuffix("\r") for s in data.decode().removesuffix("\n").split("\n")]


def ranges(path, revs, old, untracked, ignore_space=False):
    args = [*DIFF, "-U0", "--inter-hunk-context=0"]
    if ignore_space:
        args.append("--ignore-all-space")
    if untracked:
        patch = git(*args, "--no-index", "--", "-", os.path.abspath(path), stdin=old, allow_one=True)
    else:
        patch = git(*args, *revs, "--", path)
    for x, deleted, y, added in HUNK.findall(patch):
        d, a = int(deleted or 1), int(added or 1)
        # A zero-count Git range points to the line before the insertion.
        yield [int(x) - (d > 0), d, int(y) - (a > 0), a]


def change_status(entry):
    if not entry:
        return "N"
    src, dst, _, _ = entry
    return "A" if src == "000000" else "D" if dst == "000000" else "M"


def snapshot(path, entry, revs):
    src, dst, old_id, new_id = entry
    status = change_status(entry)
    item = dict(p=path, status=status, before=[], after=[], hunks=[])
    if status == "M" and src != dst and dst != "local":
        item["mode"] = [src, dst]
    if "160000" in (src, dst):
        return dict(item, binary=True)
    old = b"" if status == "A" else git("cat-file", "blob", old_id)
    new = b""
    if status != "D":
        new = local_file(path) if len(revs) == 1 else git("cat-file", "blob", new_id)
    try:
        before, after = lines(old), lines(new)
    except ValueError:
        return dict(item, binary=True)
    if old and not old.endswith(b"\n"):
        item["noEolBefore"] = True
    if new and not new.endswith(b"\n"):
        item["noEolAfter"] = True
    if not before or not after or (dst != "local" and src[:3] != dst[:3]):
        hunks = [[0, len(before), 0, len(after)]] if before or after else []
    else:
        hunks = list(ranges(path, revs, old, dst == "local"))
        if not hunks and before != after:
            return dict(item, binary=True)
        # A concurrent edit or a Git filter can make line anchors unsafe.
        expected = before.copy()
        for x, d, y, a in reversed(hunks):
            expected[x:x + d] = after[y:y + a]
        if expected != after:
            raise SystemExit(f"Git line ranges differ from the content of {path!r}.")
    return dict(item, before=before, after=after, hunks=hunks)


def encode(payload):
    return json.dumps(payload, separators=(",", ":")).replace("<", "\\u003c").encode()


def tree_order(file):
    """Depth first, folders before files, with e.g. test2 before test10."""
    parts = file["p"].split("/")
    def natural(name):
        return tuple(int(s) if i % 2 else s for i, s in enumerate(re.split(r"([0-9]+)", name.casefold())))
    return tuple((i == len(parts) - 1, natural(name), name) for i, name in enumerate(parts))


def compact(file):
    # Store unchanged lines once. Hunk offsets reconstruct the original side.
    if file["status"] != "M" or "before" not in file or file.get("binary"):
        return file
    old = file["before"]
    removed = [old[x:x+d] for x, d, _, _ in file["hunks"]]
    return {k: v for k, v in file.items() if k != "before"} | {"removed": removed}


def tokens(lines, start, count):
    for number in range(start, start + count):
        for match in re.finditer(r"\w+|[^\w\s]", lines[number]):
            yield match.group(), number + 1, match.start(), match.end()


def highlights(before, after, hunks):
    """Align tokens across line wraps. Never pair two lines just because they share an offset."""
    marks = {"before": {}, "after": {}}
    for x, deleted, y, added in hunks:
        if not deleted or not added:
            continue
        # Bound work for generated files and long, repetitive replacements.
        if sum(map(len, before[x:x+deleted])) + sum(map(len, after[y:y+added])) > 16000:
            continue
        left, right = list(tokens(before, x, deleted)), list(tokens(after, y, added))
        if len(left) * len(right) > 500000:
            continue
        matcher = difflib.SequenceMatcher(None, [t[0] for t in left], [t[0] for t in right], autojunk=False)
        if matcher.ratio() < 0.5:
            continue
        for tag, a, b, c, d in matcher.get_opcodes():
            if tag == "equal":
                continue
            for side, changed in (("before", left[a:b]), ("after", right[c:d])):
                for _, line, start, end in changed:
                    spans = marks[side].setdefault(line, [])
                    if spans and spans[-1][1] == start:
                        spans[-1][1] = end
                    else:
                        spans.append([start, end])
    return marks


def prepare_display(files):
    """Derive both views from the same immutable lines, including pre-existing reviews."""
    with tempfile.TemporaryDirectory() as folder:
        target = Path(folder) / "after"
        for f in files:
            if not f.get("removed") or "marks" in f:
                continue
            before = f["after"].copy()
            for (_, _, y, n), removed in reversed(list(zip(f["hunks"], f["removed"]))):
                before[y:y+n] = removed
            target.write_bytes(("\n".join(f["after"]) + "\n").encode() if f["after"] else b"")
            old = ("\n".join(before) + "\n").encode() if before else b""
            clean = list(ranges(target, (), old, True, ignore_space=True))
            if clean != f["hunks"]:
                f["cleanHunks"] = clean
            f["marks"] = highlights(before, f["after"], clean)


def page(payload):
    template = TEMPLATE.read_bytes()
    if template.count(MARKER.encode()) != 1:
        raise SystemExit("Expected one review data marker in the editor template.")
    data = encode(payload)
    if len(template) + len(data) >= LIMIT:
        packed = gzip.compress(data, compresslevel=6, mtime=0)
        data = encode({"gzip": base64.b64encode(packed).decode()})
    return template.replace(MARKER.encode(), data)


def render(payload, candidates):
    # Always keep all paths and all diffs. Fit complete unchanged files in the
    # remaining space. Keep room for a later checkpoint and its base64 wrapper.
    limit = LIMIT - 26000 if payload.get("record") else LIMIT
    result = page(payload)
    if len(result) >= limit:
        raise SystemExit("Review exceeds 1 MB. Split the comparison by path.")
    pending = []
    size = 0
    for item, blob in read_blobs(candidates):
        try:
            content = lines(blob)
        except ValueError:
            item["binary"] = True
            continue
        pending.append((item, content))
        item["after"] = content
        size += len(blob)
        if size >= 2 * LIMIT:
            candidate = page(payload)
            if len(candidate) >= limit:
                break
            result = candidate
            pending.clear()
            size = 0
    else:
        candidate = page(payload)
        if len(candidate) < limit:
            return candidate

    # Find the longest prefix of the last batch that fits once compressed.
    low, high = 0, len(pending)
    while high - low > 1:
        mid = (low + high) // 2
        for item, content in pending[:mid]:
            item["after"] = content
        for item, _ in pending[mid:]:
            item.pop("after", None)
        candidate = page(payload)
        if len(candidate) < limit:
            result = candidate
            low = mid
        else:
            high = mid
    for item, _ in pending[low:]:
        item.pop("after", None)
    return result


def record_path(review_id):
    if not re.fullmatch(r"[a-f0-9]{16}", review_id):
        raise SystemExit("Invalid review ID.")
    folder = Path(".artifacts/reviews")
    path = folder / (review_id + ".json")
    if path.resolve() != path.absolute() or not ignored_paths([str(path)]):
        raise SystemExit("Review records must be in the ignored .artifacts/reviews directory.")
    folder.mkdir(mode=0o700, parents=True, exist_ok=True)
    return path


def store_record(path, record):
    with tempfile.NamedTemporaryFile(mode="w", encoding="utf-8", dir=path.parent, delete=False) as f:
        json.dump(record, f, ensure_ascii=False, indent=2)
        f.write("\n")
    os.replace(f.name, path)


def resume(output, scope, review_id, save, first=None):
    path = record_path(review_id)
    record = json.loads(path.read_text(encoding="utf-8"))
    name = record["source"]
    if record["scope"] != scope or Path(name).name != name or not name.endswith(".html"):
        raise SystemExit("The review belongs to a different conversation.")
    source = output.parent / name
    if source.is_symlink() or source == output:
        raise SystemExit("Choose a distinct destination for the resumed review.")
    # Read only data from the original generation, never execute a saved document.
    raw = re.search(rb'<script id="pt-snapshot" type="application/json">([^<]+)</script>', source.read_bytes())
    if not raw:
        raise SystemExit("Missing original review snapshot.")
    data = json.loads(raw[1])
    if "gzip" in data:
        data = json.loads(gzip.decompress(base64.b64decode(data["gzip"])))
    if data["id"] != review_id or data["scope"] != scope:
        raise SystemExit("Original review ID or scope mismatch.")
    if first:
        data["first"] = first
    prepare_display(data["files"])
    if save:
        raw = sys.stdin.buffer.read(16385)
        if len(raw.strip()) >= 16384:
            raise SystemExit("Checkpoint exceeds 16 KiB.")
        state = json.loads(raw)
        model, private = state["modelContent"], state["privateContent"]
        if (model.get("revue") != review_id or private.get("scope") != scope
                or model.get("base") != data["base"] or model.get("cible") != data["head"]
                or not isinstance(model.get("commentaires"), list)):
            raise SystemExit("Checkpoint does not match this review.")
        previous = (record.get("state") or {}).get("privateContent", {})
        stamp = private.get("editedAt"), private.get("updatedAt")
        if not all(type(n) is int and n >= 0 for n in stamp):
            raise SystemExit("Missing or invalid checkpoint timestamps.")
        if stamp < (previous.get("editedAt", 0), previous.get("updatedAt", 0)):
            raise SystemExit("A newer checkpoint already exists.")
        record["state"] = state
        store_record(path, record)
    data["saved"] = record.get("state")
    result = page(data)
    if len(result) >= LIMIT:
        raise SystemExit("Review exceeds 1 MB. The saved checkpoint remains available.")
    output.write_bytes(result)
    print(f"Review {review_id}, {len(result)} bytes, {output}")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    parser.add_argument("--base", default="HEAD")
    parser.add_argument("--head", help="Target commit. Omit for local changes including untracked files.")
    parser.add_argument("--exclude", action="append", default=[], help="Skip a file or directory.")
    parser.add_argument("--tree-only", action="append", default=[], help="Show these changes only in the full tree.")
    parser.add_argument("--first", help="Open this path first.")
    parser.add_argument("--record", action="store_true", help="Initialize an ignored local review record.")
    parser.add_argument("--resume", metavar="ID", help="Reopen the original snapshot with its saved comments.")
    parser.add_argument("--save", action="store_true", help="Read a checkpoint from stdin when resuming.")
    parser.add_argument("paths", nargs="*", help="Files or directories relative to the repository root.")
    args = parser.parse_intermixed_args()
    output = args.output.absolute()
    os.chdir(os.fsdecode(git("rev-parse", "--show-toplevel").removesuffix(b"\n")))
    scope = hashlib.sha256(os.fsencode(Path.cwd()) + b"\0" + os.fsencode(output.parent.resolve())).hexdigest()[:16]
    if args.resume:
        return resume(output, scope, args.resume, args.save, args.first)
    if args.save:
        parser.error("--save requires --resume ID")
    revs = [resolve(args.base, allow_unborn=not args.head)]
    if args.head:
        revs.append(resolve(args.head))
    exclude = {Path(p) for p in args.exclude}
    tree_only = {Path(p) for p in args.tree_only}
    files, candidates = [], []
    entries = changes(revs, args.paths)
    tracked = {p: (mode, oid, size) for p, mode, oid, size in tracked_files(revs[0], args.paths)}
    paths = tracked.keys() | entries.keys()
    for path in sorted(paths - ignored_paths(paths)):
        components = (Path(path), *Path(path).parents)
        if Path(path).absolute() == output or exclude.intersection(components):
            continue
        if Path(path).name == ".env.example":
            item = dict(p=path, status=change_status(entries.get(path)), protected=True)
        elif SENSITIVE.search(path):
            print(f"Skipped sensitive path {path!r}.", file=sys.stderr)
            continue
        elif path in entries:
            item = snapshot(path, entries[path], revs)
        else:
            item = dict(p=path, status="N")
            mode, oid, size = tracked[path]
            if mode == b"160000":
                item["binary"] = True
            elif size <= LIMIT or path == args.first:
                candidates.append((item, oid, size))
        if path in entries and tree_only.intersection(components):
            item["treeOnly"] = True
        files.append(item)
    if not files:
        raise SystemExit("No files to review in this scope.")

    def priority(candidate):
        item, _, size = candidate
        path = item["p"]
        # Favor source code over long guides, generated files and test fixtures.
        supplemental = re.search(r"(^|/)(dist|build|generated|\.agents|docs|fixtures)/|\.(test|spec|stories)\.|\.map$", path)
        return (path != args.first, size > 12_000 and bool(supplemental), size, path)

    candidates.sort(key=priority)
    files.sort(key=tree_order)
    payload = dict(base=revs[0][:8], head=revs[1][:8] if args.head else "local",
                   scope=scope, files=[compact(f) for f in files])
    review_id = hashlib.sha256(encode(payload)).hexdigest()[:16]
    payload["id"] = review_id
    if args.first and any(f["p"] == args.first for f in files):
        payload["first"] = args.first
    if args.record:
        payload["record"] = True
        path = record_path(review_id)
        if path.exists():
            record = json.loads(path.read_text(encoding="utf-8"))
            if record["scope"] != scope:
                raise SystemExit("The review belongs to a different conversation.")
            if (output.parent / record["source"]).is_file():
                return resume(output, scope, review_id, False, args.first)
            payload["saved"] = record.get("state")
    prepare_display(payload["files"])
    result = render(payload, candidates)
    output.write_bytes(result)
    if args.record:
        store_record(path, dict(scope=scope, source=output.name, state=payload.get("saved")))
    included = sum("after" in f for f in files)
    print(f"Review {review_id}, {len(files)} paths, {included} contents, {len(result)} bytes, {output}")


if __name__ == "__main__":
    main()
