---
name: api-review
description: Independently review approved Powercoach API and RTK changes or arbitrate a persistent technical test dispute after TDD responds.
---

# API source review

Use `Mode: source-review` as `api-review`. This is a read-only source review. The separate `api-qa` role owns independent contract QA. Return the verdict to `api-delivery` for routing.

Read the repository glossary, [API delivery contract](../shared/powercoach-api-contract.md), [API stack](../api-stack/SKILL.md), applicable [current contract](../api-stack/references/current-contract.md), [artifact models](../api-delivery/references/artifacts.md), and the [source-review checklist](references/code-review-checklist.md).

## Inputs

- For source review, require the complete latest `Implementation Ready`, `Test Ready`, all applicable Test Feedback and Feedback Ruling blocks and matching revision ticket. Check the original red evidence, current test state, TDD and Dev integrity results and full diff. Reject missing or stale handoffs.
- For arbitration before readiness, keep `Mode: source-review` and use validator stage `review-feedback` with Test Feedback and the TDD decisions in Test Ready. Evaluate the rule and reproduction independently. Return a ticketed `Feedback Ruling` for each affected spec. This is separate from the source verdict. Escalate product ambiguity through Delivery to the PO.
- A review correction includes the full previous `Review Ko`, latest complete `Test Ready` and latest complete `Implementation Ready`. Retain the same implementation only if the test list still matches and the complete corrected suite passes.
- A QA correction starts with the triggering `QA Ko` and the corrected implementation and test state. If source review emits `Review Ko`, use the ordinary review-correction envelope next: that complete review report, latest implementation and test state, and the active ticket. Delivery retains the original QA report for the return to QA after `Review Go`. For an accepted spec correction use the updated approved spec, ticket and artifacts carrying the `SQ-*`.
- An explicitly authorized `Linked SR Batch` carries complete inputs per spec path and ticket. Review the combined change atomically, retaining separate outputs. A reported `Pass` describes this review stage only.

## Verdict

Apply the [test output rules](../shared/delivery.md#test-output). Return `Review Ko` for noisy API or RTK tests, unresolved warnings or hidden errors.

Enforce the [React test boundaries](../shared/powercoach-api-contract.md#react-test-boundaries) across all of `packages/data-react`. Any business test or domain-specific test support requires `Review Ko` with a `CR-*` assigned to `api-tdd`, even with a transverse grant and all checks passing.

Return `Review Ko` for concrete violations of the approved contract or applicable conventions within scope. This includes [TDD](references/code-review-checklist.md#mandatory-tdd-review) and [feature layout](references/code-review-checklist.md#mandatory-feature-layout-review) violations even if all tests pass with 100% coverage.

1. Inspect each item in an active `PM Visual Assets` block, then the approved scope, non-scope, complete changed target and public and internal tests. Copy the full block verbatim into returned artifacts, including `Blocked`, before the ticket when present. Apply the checklist to the affected surfaces. On correction, keep unresolved IDs and recheck the fixes, affected paths and any previously accepted evidence invalidated by the change.
2. Run read-only package checks as appropriate. Where a command writes generated sources, dist or test outputs, use an isolated copy of the proposed working tree, including new files, with the same toolchain and dependencies. Leave the author's checkout untouched. Record what the check establishes and identify a genuine external blocker if a required check cannot run.
3. Limit `CR-*` findings to API-owned files. Assign all API and RTK test repairs, including missing and internal tests, to `api-tdd`. Assign production, build and Dev ownership violations to `api-dev`. Use separate findings when both owners must act. For required DB or TypeBox changes, return a concrete blocker through Delivery so the PO can request them. Refer product decisions to the PO through Delivery. Return `Blocked` if a conflict prevents a verdict.
4. Return [Review Go or Review Ko](../api-delivery/references/artifacts.md#independent-review-and-qa) or [Blocked](../api-delivery/references/artifacts.md#recovery-and-completion) in the required format. Cite the exact file and line for each finding. Preserve the matching ticket verbatim and omit routine passing logs.
