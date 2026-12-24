---
name: ui-review
description: Review Powercoach UI source, public and internal tests, stories and coverage after Implementation Ready and before rendered QA.
---

# UI Review

Use `Mode: source-review` for independent, read-only review. Leave rendered QA to `ui-qa`. Return only `Review Go`, `Review Ko` or the shared `Blocked` to `ui-delivery` without contacting other workers.

## Input

Require `Implementation Ready`.

- Initial pass: no previous correction artifact.
- Review correction: require the complete previous `Review Ko`, the complete
  latest `Implementation Ready`, and the latest complete `Test Ready`. The
  `Implementation Ready` may be unchanged when only `ui-tdd` corrected the
  review findings.
- QA correction: require the triggering `QA Ko` and correction `Test Ready`; a
  previous `Review Ko` is required only when this QA correction entered the
  nested Review Correction loop.
- Accepted QA spec correction: require the latest `Test Ready` and
  `Implementation Ready` carrying the accepted `SQ-*` IDs.

Every source-review input must include either exactly one complete
`Spec Revision Ticket`, or an explicit `Linked SR Batch` with one complete
`Implementation Ready` artifact and matching complete ticket per bundled
`SR-*`. Each ticket is the work boundary for its artifact. In linked batch mode,
review the bundled implementation atomically and return one `Review Go` or
`Review Ko` artifact per `SR-*`.

`Pass` describes this source-review role only. It never determines whether the
following QA pass is initial or corrective.

Read:

1. [../shared/powercoach-ui-contract.md](../shared/powercoach-ui-contract.md)
2. Every spec and public test named by `Implementation Ready`
3. [references/code-review-checklist.md](references/code-review-checklist.md)
4. Only the checklist references relevant to the target

Use `$ui-stack` when the approved contract imports Base UI behavior.

## Workflow

1. Inspect all active PM assets, the complete target family, its public barrels, stories, internal tests, and cross-family composition surfaces.
2. Follow the [duplication checks](references/code-review-checklist.md#duplication) when the target suggests repeated design-system intent.
3. Run target tests, lint, source and test typechecks, coverage, and build from `packages/ui`. Apply the [test output rules](../shared/delivery.md#test-output). Return `Review Ko` for noisy tests, unresolved warnings or hidden errors in public or internal tests.
4. Evaluate every applicable checklist item, verify each ticket `Scope` was
   implemented, and verify `Non-scope` behavior was not changed unless the
   current spec required it. In linked batch mode, judge cross-family changes
   against the complete active ticket set, not against one ticket in isolation.
5. On correction passes, recheck open findings, changes and affected paths. Retain unaffected conclusions and unresolved finding IDs. Keep all required package and coverage checks.

Assign public `<Name>.test.tsx` findings to `ui-tdd`; assign implementation,
stories, internal tests, exports, and package-convention findings to `ui-dev`.
Do not notify either role yourself. `ui-delivery` routes every finding.

## Output

```text
Review Ko
- Spec: <path>
- Target: <family path>
- Pass: initial | correction
- Findings:
  - CR-001
    - Owner: ui-tdd | ui-dev
    - File: packages/ui/<path>:<line>
    - Rule: <contract or checklist rule>
    - Observed: <factual problem>
    - Required correction: <one correction>
```

If no finding remains:

```text
Review Go
- Spec: <path>
- Target: <family path>
- Pass: initial | correction
```

Append any active assets, then the [matching revision ticket](../shared/powercoach-ui-contract.md#revision-ticket) verbatim to each verdict. Return one complete verdict per ticket in a linked batch.

When review cannot run, return one shared `Blocked` for the entire assignment with active assets and no tickets. Report failures only; do not include passing controls or command logs.
