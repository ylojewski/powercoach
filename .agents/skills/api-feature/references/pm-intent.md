# PM intent export

Trigger only on a PM message whose complete trimmed content is exactly `intent` while in PM Advice Mode. Resolve a PascalCase target from the current API Q&A, such as `CoachRoster` or `ReactGeneration`. If the target is ambiguous, ask which target to export before writing.

1. Take one timestamp in the Europe/Paris time zone. Use compact 24-hour `YYYYMMDD-HHMM`. Write the intent in the repository root at `docs/intents/Api_<Target>_<YYYYMMDD-HHMM>.md`.
2. Preserve each available complete PM question and API PM advice answer verbatim, in conversation order and in its original language. Omit the initial skill/mode envelope and the isolated export command. Preserve formatting, code, wording and decisions.
3. Copy each local image or video supplied in this PM discussion into the same directory. Keep the original file and extension. Use `Api_<Target>-<context-slug>_<YYYYMMDD-HHMM>.<extension>` with the same timestamp as the intent. Use the PM's label or Q&A context for a lowercase ASCII kebab-case slug. Use `asset-1`, `asset-2` and so on for unlabeled assets, and distinguish repeated labels. If an asset cannot be read or copied, report the specific blocker. Preserve existing unrelated files if a destination name already exists.
4. Use this file structure, repeating the Q/A headings for each pair. Include the Assets section when copies exist. List their actual repository-relative paths.

```md
# <Target>

Q&A avec api-dev en mode pm-advice

## Q1

<verbatim question>

## A1

<verbatim answer>

## Assets

- docs/intents/Api_<Target>-<context-slug>_<YYYYMMDD-HHMM>.<extension>
```

On success return only the created intent path and copied asset paths. The export records the conversation. Spec approval and implementation authorization follow the shared delivery contract.
