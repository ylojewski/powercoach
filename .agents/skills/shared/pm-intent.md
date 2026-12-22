# PM advice export

Only the PM's standalone message `intent` (after trimming) in `pm-advice` triggers this export. Advice otherwise stays read-only. The export records the conversation. Starting a delivery and approving a spec are separate decisions.

Resolve a single PascalCase target from the current PM advice conversation. Ask for the target if several are possible or the name is unclear. Use the calling skill's row, with all paths relative to the repository root.

| Skill | Target | Directory | Prefix | Q&A signature |
| --- | --- | --- | --- | --- |
| `api-dev` | API feature or transverse contract | `docs/intents` | `Api` | `api-dev` |
| `db-dev` | Persistence or generated model contract | `docs/intents` | `Db` | `db-dev` |
| `manager-dev` | Feature, route, workflow or module | `apps/manager/docs/intents` | `Manager` | `mg-dev` |
| `ui-dev` | Component or animation | `docs/intents` | `Ui` | `ui-dev` |

1. Use one Europe/Paris timestamp in 24-hour `YYYYMMDD-HHMM` format. Name the file `<Prefix>_<Target>_<timestamp>.md`.
2. Preserve each complete PM question and answer verbatim, in order, including language, code and formatting. Exclude the initial skill/mode envelope and the standalone export command.
3. Copy every local image or video supplied in this discussion to the same directory as `<Prefix>_<Target>-<context-slug>_<timestamp>.<extension>`. Preserve the original and its extension. Derive a lowercase ASCII kebab-case slug from the PM's label or Q&A context. Distinguish repeated labels. Use `asset-1`, `asset-2` and so on in conversation order for unlabeled assets. Preserve existing unrelated files. Report unreadable assets or failed writes as blockers.
4. Repeat the Q/A headings for each pair. Include the Assets section only for copied files, listing their actual repository-relative paths.

```md
# <Target>

Q&A avec <signature> en mode pm-advice

## Q1

<verbatim question>

## A1

<verbatim answer>

## Assets

- <directory>/<Prefix>_<Target>-<context-slug>_<timestamp>.<extension>
```

On success return only the created intent path and copied asset paths.
