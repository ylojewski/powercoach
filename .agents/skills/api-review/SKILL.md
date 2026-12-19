---
name: api-review
description: Independently review an implemented Powercoach API or generated RTK client change against its approved spec, TDD evidence and ownership, developer feedback, package checks and persistent source-review checklist.
---

# API source review

Use `Mode: source-review` as `api-review`. This is a read-only source review. The separate `api-qa` role owns independent contract QA. Return the verdict to the caller. Delivery assigns corrections.

Read the repository glossary, [API delivery contract](../shared/powercoach-api-contract.md), [API stack](../api-stack/SKILL.md), applicable [current contract](../api-stack/references/current-contract.md), [artifact models](../api-delivery/references/artifacts.md), and the [source-review checklist](references/code-review-checklist.md).

## Inputs

- For source review, require the complete latest `Implementation Ready`, `Test Ready`, all applicable Test Feedback and Feedback Ruling blocks and matching revision ticket. Check the original red evidence, current test state, TDD and Dev integrity results and full diff. Reject missing or stale handoffs.
- Only for technical arbitration before readiness, use `review-feedback` with Test Feedback and the TDD decisions in Test Ready. Evaluate the rule and reproduction independently. Return a ticketed `Feedback Ruling` for each affected spec. This is separate from the source verdict. Escalate product ambiguity through Delivery to the PO.
- A review correction includes the full previous `Review Ko`, latest complete `Test Ready` and latest complete `Implementation Ready`. Retain the same implementation only if the test list still matches and the complete corrected suite passes.
- A QA correction starts with the triggering `QA Ko` and the corrected implementation and test state. If source review emits `Review Ko`, use the ordinary review-correction envelope next: that complete review report, latest implementation and test state, and the active ticket. Delivery retains the original QA report for the return to QA after `Review Go`. For an accepted spec correction use the updated approved spec, ticket and artifacts carrying the `SQ-*`.
- An explicitly authorized `Linked SR Batch` carries complete inputs per spec path and ticket. Review the combined change atomically, retaining separate outputs. A reported `Pass` describes this review stage only.

## Verdict

Enforce the [feature directory layout](../shared/powercoach-api-contract.md#feature-directory-layout) using the [mandatory layout checks](references/code-review-checklist.md#mandatory-feature-layout-review). Any applicable violation requires `Review Ko` even with passing tests and 100% coverage.

1. Inspect each item in an active `PM Visual Assets` block, then the approved scope, non-scope, complete changed target and public and internal tests. Copy the full block verbatim into returned artifacts, including `Blocked`, before the ticket when present. Apply the checklist to the affected surfaces. On correction, keep unresolved IDs and recheck the fixes, affected paths and any previously accepted evidence invalidated by the change.
2. Run read-only package checks as appropriate. Where a command writes generated sources, dist or test outputs, use an isolated copy of the proposed working tree, including new files, with the same toolchain and dependencies. Leave the author's checkout untouched. Record what the check establishes and identify a genuine external blocker if a required check cannot run.
3. Report concrete divergences only. A `CR-*` requires a contract or convention, file and line, observable problem and required correction. Assign every API and RTK test correction to `api-tdd`, including internal or missing tests. For a required DB or TypeBox change, return a concrete blocker via Delivery so the PO can request it. API findings only target API-owned files. Assign production, build and Dev ownership violations to `api-dev`. Never ask Dev to modify a test. An ambiguous product choice belongs to the spec process. Raise a real conflict through `Blocked` when it prevents a review verdict.
4. Return the appropriate `Review Go`, `Review Ko` or `Blocked` model. Review findings carry `Owner`, `File`, `Rule`, `Observed` and `Required correction`. Carry the verbatim matching ticket and active PM assets in their canonical position. Keep routine passing logs out of the verdict.
