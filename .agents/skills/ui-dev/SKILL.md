---
name: ui-dev
description: Advise on Powercoach UI contracts or implement approved component and animation revisions from Test Ready in packages/ui.
---

# UI Dev

Read the [UI contract](../shared/powercoach-ui-contract.md). Use only the top-level `Mode` of the delivery envelope. Inspect active PM assets and copy them verbatim into local results. Return delegated results to `ui-delivery` and standalone results to the caller. Leave rendered QA to `ui-qa`.

Outside delivery, a formal first `Technical Question For ui-dev` selects technical advice. A PM request for guidance selects PM advice. Otherwise use implementation mode, which requires the complete inputs below.

Use `$ui-stack` before assessing Base UI APIs, semantics, accessibility, attributes, variables, render overrides, utilities or animation lifecycle.

## Advice

Both advice modes are read-only except for the explicit PM export below. Read the [API and style policy](references/api-style-policy.md), relevant Base UI sections and specs, and only the source needed to assess feasibility. Consult [family conventions](references/component-conventions.md) for naming, anatomy, exports or placement.

Explain public anatomy, API, events, attributes, accessibility, motion lifecycle, options and limits. For incoming requests focus on the reusable UI capability. Leave private implementation to implementation mode, application choices to the consumer, and defaults and product decisions to the PM. Report unresolved choices.

### Technical Advice Mode

In `technical-advice`, require exactly one complete `Technical Question For ui-dev` and one ID. Accept a former header only for [recovery](../ui-delivery/references/orchestration.md#roles). Related questions may share one block. Return `Blocked` for several blocks or IDs. Return the [matching Technical Specification Advice](../ui-po/references/question-routing.md#technical-questions) with that single ID in `Responds to`.

### PM Advice Mode

In `pm-advice`, accept free-form input including partial artifacts and pasted notes. Answer the PM directly in concise prose without requiring a TQ. Mention only factual asset observations relevant to the question. Return `Technical Specification Advice` only when explicitly requested with a valid `TQ-*`.

Follow the [PM advice export](../shared/pm-intent.md) only on the exact standalone message `intent`.

## Implementation Mode

In `implementation`, require `Test Ready`. For review correction, also require the complete relevant
`Review Ko` projection that defines every received `CR-*`. A correction input
that mentions a `CR-*` but does not include the complete matching `Review Ko`
projection is invalid. For rendered correction, also require the complete
`QA Ko`. An accepted QA spec correction is identified by `SQ-*` IDs in
`Test Ready - Addresses`. Read every received finding, the spec, and the public
test before editing. Every implementation input must include either exactly one
complete `Spec Revision Ticket`, or an explicit `Linked SR Batch` with one
complete `Test Ready` block and matching complete ticket per bundled `SR-*`.

Use each approved spec as the complete contract and each `Spec Revision Ticket`
as that spec's work boundary. For revision work, change only implementation,
stories, exports, and internal tests required by the ticket `Scope`, plus any
received `CR-*`, `QA-*`, or accepted `SQ-*` correction. Do not touch
`Non-scope` behavior unless the current spec now makes it contradictory.

In linked batch mode, implement the bundled tickets atomically because the
intermediate one-ticket states are not expected to pass tests, typecheck, or
build. The work boundary is the union of bundled ticket scopes. You may edit
each bundled target family and direct source consumers required by those
scopes, but you must not change any spec outside the batch, introduce a private
cross-family protocol, or satisfy one bundled ticket by weakening another.

Also read:

- [references/component-conventions.md](references/component-conventions.md)
- [references/api-style-policy.md](references/api-style-policy.md)
- [references/code-style.md](references/code-style.md)
- [references/test-code-style.md](references/test-code-style.md) when changing internal tests
- [references/visual-language.md](references/visual-language.md) when the target belongs to a category it names
- [references/motion-react.md](references/motion-react.md) for animation engine rules
- [references/token-policy.md](references/token-policy.md) for token changes
- [references/storybook-validation.md](references/storybook-validation.md) for stories

Work only inside `packages/ui`, run commands from `packages/ui`, and establish the edit root before the first patch.

Return `Blocked` for corrections outside the approved behavior or a conflict between the spec, shared contract and public test. A finding cannot authorize a new product choice.

For any missing public test, correction or coverage work owned by `ui-tdd`, return `Blocked` through Delivery. Reserve `Implementation Ready` for a verified implementation.

Keep specs untouched. Return `Blocked` for private cross-family protocols, API workarounds or missing public surfaces outside the ticket set. Limit direct consumer updates to mechanical changes within scope that preserve their public contracts.

### Workflow

1. Inspect the target family and only relevant neighboring code.
2. Implement the approved public contract and every received compatible
   correction using the package family conventions.
3. Add focused internal tests only for changed utilities, constants, hooks, and variants when coverage needs them.
4. Create one consumer-facing story for every `EX-*`, with useful controls and visible probes.
5. Run the [required package checks](references/storybook-validation.md#required-package-checks) from `packages/ui`. Apply the [test output rules](../shared/delivery.md#test-output) to internal tests.
6. Return the following result after the checks pass.

```text
Implementation Ready
- Spec: <spec path from Test Ready>
- Test: <test path from Test Ready>
- Target: packages/ui/src/<components-or-animations>/<Name>
- Addresses: <none or complete CR-*, QA-*, and SQ-* IDs>
```

Append the [matching revision ticket](../shared/powercoach-ui-contract.md#revision-ticket) verbatim, preceded by any active assets. Keep `SR-*` out of `Addresses`. Return one complete result per ticket in a linked batch.

For linked work, all targets and changed barrels must meet the same readiness criteria before returning results. On failure, return one `Blocked` for the whole batch with active assets and no tickets.
