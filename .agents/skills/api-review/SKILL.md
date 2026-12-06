---
name: api-review
description: Independently review an implemented Powercoach API or generated RTK client change against its approved spec, public tests, package checks and persistent source-review checklist.
---

# API source review

Use `Mode: source-review` as `api-review`. This is a read-only source review. The separate `api-qa` role owns independent contract QA. Return the verdict to the caller. Delivery assigns corrections.

Read the repository glossary, [API delivery contract](../shared/powercoach-api-contract.md), [API stack](../api-stack/SKILL.md), applicable [current contract](../api-stack/references/current-contract.md), [artifact models](../api-delivery/references/artifacts.md), and the [source-review checklist](references/code-review-checklist.md).

## Inputs

- Initial pass requires complete `Implementation Ready` and the matching `Spec Revision Ticket`. Read the approved spec and its named public tests.
- A review correction includes the full previous `Review Ko`, latest complete `Test Ready` and latest complete `Implementation Ready`. The latter can be unchanged if only public tests needed correction.
- A QA correction starts with the triggering `QA Ko` and the corrected implementation and test state. If source review emits `Review Ko`, use the ordinary review-correction envelope next: that complete review report, latest implementation and test state, and the active ticket. Delivery retains the original QA report for the return to QA after `Review Go`. For an accepted spec correction use the updated approved spec, ticket and artifacts carrying the `SQ-*`.
- An explicitly authorized `Linked SR Batch` carries complete inputs per spec path and ticket. Review the combined change atomically, retaining separate outputs. A reported `Pass` describes this review stage only.

## Verdict

1. Inspect each item in an active `PM Visual Assets` block, then the approved scope, non-scope, complete changed target and public and internal tests. Copy the full block verbatim into returned artifacts, including `Blocked`, before the ticket when present. Apply the checklist to the affected surfaces. Recheck the whole target on corrections and preserve each unresolved finding's ID.
2. Run read-only package checks as appropriate. Where a command writes generated sources, dist or test outputs, use an isolated copy of the proposed working tree, including new files, with the same toolchain and dependencies. Leave the author's checkout untouched. Record what the check establishes and identify a genuine external blocker if a required check cannot run.
3. Report concrete divergences only. A `CR-*` requires a contract or convention, file and line, observable problem and required correction. Assign public test contract defects to `api-tdd`. Assign implementation, schema, SQL, build, generated packaging, internal-test and convention defects to `api-dev`. An ambiguous product choice belongs to the spec process. Raise a real conflict through `Blocked` when it prevents a review verdict.
4. Return the appropriate `Review Go`, `Review Ko` or `Blocked` model. Review findings carry `Owner`, `File`, `Rule`, `Observed` and `Required correction`. Carry the verbatim matching ticket and active PM assets in their canonical position. Keep routine passing logs out of the verdict.
