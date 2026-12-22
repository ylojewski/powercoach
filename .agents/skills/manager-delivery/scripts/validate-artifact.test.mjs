import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, realpathSync, rmSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

import { validateArtifactText } from "./validate-artifact.mjs";

const spec = "apps/manager/docs/specs/Search.md";
const ticket = `Spec Revision Ticket
- ID: SR-002
- Spec: ${spec}
- From revision: 1
- To revision: 2
- Reason: Users can clear the filter.
- Scope:
  - Clear the current filter from the field.
- Non-scope:
  - Keep the existing search results.`;

for (const name of ["Powercoach", "Powercoach QA", "Équipe"]) {
  test(`Manager CLI validates stdin in a checkout named ${name}`, (t) => {
    const root = mkdtempSync(join(realpathSync(tmpdir()), `${name}-`));
    t.after(() => rmSync(root, { force: true, recursive: true }));
    const scripts = join(root, "manager-delivery", "scripts");
    mkdirSync(scripts, { recursive: true });
    symlinkSync(new URL("../../shared", import.meta.url), join(root, "shared"), "dir");
    const cli = join(scripts, "validate-artifact.mjs");
    copyFileSync(new URL("./validate-artifact.mjs", import.meta.url), cli);
    const run = (input) =>
      spawnSync(process.execPath, [cli, "--role", "manager-qa"], { input, encoding: "utf8" });
    const header = `QA Go\n- Spec: ${spec}`;

    const valid = run(`${header}\n\n${ticket}`);
    assert.equal(valid.status, 0, valid.stderr);
    const incomplete = run(header);
    assert.equal(incomplete.status, 1, incomplete.stderr);
    assert.match(incomplete.stderr, /exactly one Spec Revision Ticket/);
  });
}

test("importing the Manager validator does not start the CLI", () => {
  const args = ["--input-type=module", "--eval", 'import "./validate-artifact.mjs"'];
  const result = spawnSync(process.execPath, args, {
    cwd: import.meta.dirname,
    encoding: "utf8",
    input: ""
  });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stderr, "");
  assert.equal(result.stdout, "");
});

test("accepts new and revised Manager tickets only with matching, consecutive revisions", () => {
  const validate = (revision) => validateArtifactText(`Feature Spec Ready
- Spec: ${spec}
- Approval: explicit PM/user go
- Addresses: none

${revision}`, { role: "manager-po" }).issues;
  assert.deepEqual(validate(ticket), []);
  const first = ticket
    .replace("SR-002", "SR-001")
    .replace("From revision: 1", "From revision: none")
    .replace("To revision: 2", "To revision: 1");
  assert.deepEqual(validate(first), []);
  for (const invalid of [
    ticket.replace("SR-002", "SR-000"),
    ticket.replace("SR-002", "SR-003"),
    ticket.replace("From revision: 1", "From revision: none"),
    ticket.replace("SR-002", "SR-003").replace("To revision: 2", "To revision: 3")
  ]) {
    assert.ok(validate(invalid).length, invalid);
  }
});

test("checks the owner of every Manager review finding", () => {
  const review = `Review Ko
- Spec: ${spec}
- Target: apps/manager/src/features/search
- CR-001
  - Owner: manager-tdd
  - File: apps/manager/src/features/search/Search.test.tsx:4
  - Rule: Public behavior
  - Observed: Missing reset case
  - Required correction: Exercise clearing the filter.
- CR-002
  - Owner: manager-dev
  - File: apps/manager/src/features/search/Search.tsx:8
  - Rule: Reset the filter
  - Observed: Filter remains active
  - Required correction: Clear the selected filter.

${ticket}`;
  const validate = (text) => validateArtifactText(text, { role: "manager-review" }).issues;
  assert.deepEqual(validate(review), []);
  assert.ok(validate(review.replace("manager-tdd", "manager-qa")).length);
  assert.ok(validate(review.replace("manager-dev", "ui-dev")).length);
});

const legacy = `Design System Intent Required
- Feature: Search
- Manager spec: none yet
- User need: Clear an active filter.
- Missing UI capability: Clear action
- Consumer scenario: A user can clear the filter from the field.
- Proposed DS intent: Expose a clear action for the search field.

PM Visual Assets
- /tmp/filter.png`;

test("accepts a legacy UI proposal only from the Manager author", () => {
  const result = validateArtifactText(legacy, { role: "manager-po" });
  assert.deepEqual(result.issues, []);
  assert.equal(result.type, "Design System Intent Required");
  assert.ok(validateArtifactText(legacy, { role: "manager-dev" }).issues.length);
});

test("rejects ambiguous legacy proposals before recovery", () => {
  for (const text of [
    legacy.replace("- Proposed DS intent:", "- Missing:"),
    legacy + "\n- Proposed DS intent: Also change the navigation."
  ]) {
    assert.ok(validateArtifactText(text, { role: "manager-po" }).issues.length);
  }
});

test("keeps outgoing dependency requests separate from local questions", () => {
  const proposal = JSON.stringify({
    acceptance: "Results match the filter.",
    capability: "example.filter",
    intent: "Support filtering.",
    kind: "Dependency Intent",
    provider: "api",
    requester: "manager"
  });
  const questions = `Product Questions
- PQ-001
  - Context: The selection can be cleared.
  - Question: Should that restore all results?`;
  const po = { role: "manager-po" };
  assert.deepEqual(validateArtifactText(questions, po).issues, []);
  assert.ok(validateArtifactText(proposal, po).issues.length);
  assert.ok(validateArtifactText(questions + "\n" + proposal, po).issues.length);
});

test("accepts only one Manager verdict and never borrows the ticket's Spec", () => {
  const qa = { role: "manager-qa" };
  const header = `QA Go\n- Spec: ${spec}`;
  const validate = (body) => validateArtifactText(`${body}\n\n${ticket}`, qa).issues;
  assert.deepEqual(validate(header), []);
  assert.ok(validate("QA Go").length);
  assert.ok(validate(`${header}\n- Spec: ${spec}`).length);
  assert.ok(validate(`${header}\n\nBlocked
- Role: manager-qa
- Target: manager
- Reason: lost browser control
- Resume with: a working connection`).length);

  const review = `Review Go\n- Spec: ${spec}\n- Target: apps/manager/src`;
  const ko = `Review Ko\n- Spec: ${spec}\n- Target: apps/manager/src
- CR-001
  - Owner: manager-dev
  - File: apps/manager/src/Search.tsx:10
  - Rule: Clear filters
  - Observed: The filter remains
  - Required correction: Reset the filter`;
  const check = (body) => validateArtifactText(`${body}\n\n${ticket}`, { role: "manager-review" }).issues;
  assert.deepEqual(check(ko), []);
  assert.ok(check(`${review}\n\n${ko}`).length);
  assert.ok(check(ko.replace("Owner: manager-dev", "Owner: manager-dev\n  - Owner: manager-tdd")).length);
});

test("rejects Manager tickets the journal cannot accept and empty or ambiguous scope", () => {
  const text = `QA Go\n- Spec: ${spec}\n\n${ticket}`;
  const validate = (input) => validateArtifactText(input, { role: "manager-qa" }).issues;
  assert.deepEqual(validate(text.replaceAll("Search.md", "subfolder/Legacy-Name.md")), []);
  for (const name of ["Title + Label.md", "../Search.md", "Title#SR-002.md"]) {
    assert.ok(validate(text.replaceAll("Search.md", name)).length);
  }
  assert.ok(validate(text.replace("  - Clear the current filter from the field.", "")).length);
  assert.ok(validate(text.replace("To revision: 2", "To revision: 2\n- To revision: 3")).length);
});

test("ties every Manager SQ to its own ticket", () => {
  const item = `- SQ-001
  - Spec: ${spec}
  - Context: The selection can be cleared.
  - Question: Is that intended?`;
  const next = item.replace("SQ-001", "SQ-002");
  const check = (last) => validateArtifactText(`Spec Questions\n${item}\n${last}\n\n${ticket}`, { role: "manager-qa" }).issues;
  assert.deepEqual(check(next), []);
  assert.ok(check(next.replace("Search.md", "Other.md")).length);
  assert.ok(check(next.replace(`  - Spec: ${spec}`, "")).length);
});


test("Manager PO addresses only accepted spec questions, implementation keeps all correction kinds", () => {
  const validate = (addresses) => validateArtifactText(`Feature Spec Ready
- Spec: ${spec}
- Approval: explicit PM/user go
- Addresses: ${addresses}

${ticket}`, { role: "manager-po" }).issues;
  assert.deepEqual(validate("SQ-001, SQ-002"), []);
  for (const invalid of ["QA-001", "SQ-001, CR-001", "SQ-001, SQ-001", "SQ-001, SQ-12"]) {
    assert.ok(validate(invalid).length, invalid);
  }
  const implemented = `Implementation Ready
- Spec: ${spec}
- Test: apps/manager/src/Search.test.tsx
- Target: apps/manager/src/Search.tsx
- Addresses: CR-001, QA-001, SQ-001

${ticket}`;
  const check = (text) => validateArtifactText(text, { role: "manager-dev" }).issues;
  assert.deepEqual(check(implemented), []);
  assert.ok(check(implemented.replace("CR-001", "none")).length);
  assert.ok(check(implemented.replace("src/Search.test.tsx", "../api/Search.test.tsx")).length);
});

test("Manager findings require a local file with a valid line number", () => {
  const review = `Review Ko
- Spec: ${spec}
- Target: apps/manager/src/features/search
- CR-001
  - Owner: manager-dev
  - File: apps/manager/src/Search.tsx:8
  - Rule: Clear filters
  - Observed: The filter remains
  - Required correction: Reset the filter

${ticket}`;
  const check = (text) => validateArtifactText(text, { role: "manager-review" }).issues;
  assert.deepEqual(check(review), []);
  for (const invalid of ["apps/api/src/Search.ts:8", "apps/manager/src/Search.tsx", "apps/manager/src/Search.tsx:0", "apps/manager/../api/Search.ts:8"]) {
    assert.ok(check(review.replace("apps/manager/src/Search.tsx:8", invalid)).length, invalid);
  }
  assert.ok(check(review.replace("Review Ko", "Review Go")).length);
});

test("Manager QA Go cannot silently include a QA finding without its own header", () => {
  const result = `QA Go
- Spec: ${spec}
- QA-001
  - Contract: UC-001
  - Expected: Empty filter
  - Observed: Active filter
  - Evidence: report.md
  - Required correction: Clear it

${ticket}`;
  assert.ok(validateArtifactText(result, { role: "manager-qa" }).issues.length);
});
