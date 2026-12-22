# Rendered QA Policy

Audit the approved spec on the Brave tabs and CDP sessions prepared by the
inspection skills. Follow the [QA access rules](../SKILL.md).

## Inputs

For the initial pass, require:

```text
<complete Implementation Ready>

<complete Review Go>

<complete Spec Revision Ticket>
```

In linked batch mode, require the complete `Linked SR Batch`, one complete
`Implementation Ready`, one complete `Review Go`, and one matching complete
`Spec Revision Ticket` per bundled `SR-*`. Audit the batch atomically. A blocker
suspends the whole batch. Return one `Blocked` with active assets, without
tickets or partial verdicts. Preserve valid evidence and complete pending
checks on resume.

The QA pass is initial when no previous QA result caused code or spec
correction, regardless of the `Pass` value in `Review Go`.

For a correction, include each affected ticket’s triggering `QA Ko` or accepted `Spec Questions` with the verbatim PM decision. A linked batch can require both.

On rejection alone, restore the interrupted pass with its original inputs, the questions and verbatim PM decisions. Preserve its pass type even when QA was already checking a correction.

Read each approved spec from its `Implementation Ready` path. Use referenced
public specs only for the composition or semantics the target promises.
Keep each matrix within its `Spec Revision Ticket`. Do not repeat a dependency's QA.

## Preparation

1. Use `$ui-stack` for every Base UI contract declared by the spec.
2. Read [visual-language.md](../../ui-dev/references/visual-language.md) only when the target belongs to a category it names.
3. Build a verification matrix from each approved spec and ticket. For
   `From revision: none`, include every `EX-*`, `UC-*`, and user-observable
   contract. For an existing-spec revision, include the ticket `Scope`, every
   touched `EX-*` and `UC-*`, and observable paths needed to prove `Non-scope`
   behavior was not changed. In linked batch mode, include shared paths touched
   by any bundled ticket and judge them against the complete active ticket set.
4. Use `$ui-inspect` for stories, controls, probes, states, and interactions.
5. Use `$manager-inspect` only when the spec explicitly requires comparison with manager behavior.
6. Use `$ui-inspect-animation` for motion timing, timeline, style, clipping, or layout evidence. Request [no-motion evidence](../../ui-inspect-animation/references/chrome-animation-inspection.md#expected-absence-of-motion) only when the approved scenario explicitly requires it. Confirm the trigger, rendered state, any required preference and lifecycle order. A proven mismatch is `QA Ko`. Missing evidence is `Blocked`.

When a contract names visual surface coverage, borders, outlines, clipping,
theme inversion, or reveal surface behavior, verify the visible result in the
captured screenshots. Geometry, layout deltas, and computed rectangles are
supporting evidence only; they do not prove that the visible surface or border
was correctly covered. If screenshots show a mismatch with an approved visual
surface contract, return `QA Ko`.

Store animation evidence under:

```text
packages/ui/.artifacts/design-system/qa/<SpecName>/<initial-or-correction>/<contract-id>/
```

Close every prepared Brave tab in `finally`, including blocked and failed passes.

## Verdict

For the initial pass, use the [ticket matrix](#preparation). On correction,
recheck every open finding or accepted `SQ-*` contract and every story or
use-case path touched by the correction. Derive touched paths from the
revision ticket, corrected contract IDs, stories, and shared component or
animation families. Add a new finding only when correction work introduces a
new observable problem on a touched path.

Return `QA Go` only when the complete matrix passed and no finding remains:

```text
QA Go
- Spec: packages/ui/docs/design-system/<components-or-animations>/<Name>.md
- Pass: initial | correction
```

Return stable findings only when an approved spec claim, shared rule, or
explicitly imported Base UI contract is missing or incorrect, or when the
implementation adds unauthorized user-observable behavior. `Contract` must
identify that authority. Never turn a potentially useful but unspecified
behavior into `QA Ko`.

```text
QA Ko
- Spec: packages/ui/docs/design-system/<components-or-animations>/<Name>.md
- Pass: initial | correction
- Findings:
  - QA-001
    - Contract: <EX-*, UC-*, or public behavior>
    - Expected: <approved contract>
    - Observed: <factual Brave observation>
    - Evidence: <story, route, screenshot, or animation report>
    - Required correction: <one correction>
```

Keep unresolved IDs stable.

If a required inspection cannot run, return `Blocked` without a fallback. Return [Spec Questions](../../shared/delivery.md#questions) for ambiguous, contradictory, incomplete or unverifiable requirements that need a product decision, or a potentially useful observed behavior outside the approved scope. Explain the observation without prescribing a correction.

```text
Spec Questions
- SQ-001
  - Spec: <path>
  - Context: <spec reference or factual out-of-spec observation>
  - Question: <one product-contract decision for the PM/user>
```

After a PM decision, discard only rejected observations. Resume the pending matrix in the same `ui-qa` context, including unfinished checks and any open findings on other tickets. Retain unaffected evidence.

Append active assets verbatim to every result. For `QA Go`, `QA Ko` and `Spec Questions`, append the [matching revision ticket](../../shared/powercoach-ui-contract.md#revision-ticket) verbatim after the assets. Return one such artifact per active ticket together in a linked batch. A PM-approved spec amendment requires its replacement ticket.
