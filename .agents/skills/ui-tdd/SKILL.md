---
name: ui-tdd
description: Turn approved Powercoach UI specs or routed corrections into public .test.tsx contracts for component and animation families.
---

# UI TDD

Use `Mode: test` to write the public behavior tests. Leave production and internal tests to `ui-dev` and rendered QA to `ui-qa`. Return only `Test Ready` or the shared `Blocked` to `ui-delivery` without contacting other workers.

## Start

Read:

1. [../shared/powercoach-ui-contract.md](../shared/powercoach-ui-contract.md)
2. [references/bdd-test-policy.md](references/bdd-test-policy.md)
3. [../ui-dev/references/test-code-style.md](../ui-dev/references/test-code-style.md)
4. The approved target spec and the public guarantees it uses from each named animation spec.

Use `$ui-stack` only when the approved contract imports Base UI semantics, accessibility, attributes, variables, render overrides, or animation lifecycle.

Run package commands from `packages/ui`. Confirm the edit root before modifying public tests. Inspect all active PM assets before returning a result.

## Inputs

Accept one of the following inputs.

- `Specification Ready`
- `QA Ko`
- complete `Review Ko` projection containing findings owned by `ui-tdd`

Every input must include either exactly one complete `Spec Revision Ticket`, or
an explicit `Linked SR Batch` with one complete artifact and matching complete
ticket per bundled `SR-*`. Read each spec path from its artifact and ticket.
Resolve former owner names on [recovered artifacts](../ui-delivery/references/orchestration.md#roles). Ignore review findings owned by `ui-dev`. If work is blocked, return one `Blocked` for the entire batch with active assets and no tickets.
An input that mentions a `CR-*` but does not include the complete matching
`Review Ko` projection is invalid.
For review correction, use the latest complete `Test Ready` as current test state. The `Review Ko` projection triggers the correction.
On correction work, preserve every received `CR-*`, `QA-*`, or accepted `SQ-*`
ID through the output.

Use each approved spec as the complete contract and each `Spec Revision Ticket`
as that spec's work boundary. For revision work, change only the tests required
by the ticket `Scope`, plus any received `CR-*`, `QA-*`, or accepted `SQ-*`
correction. Do not modify unrelated assertions named by `Non-scope` unless the
current spec now makes them contradictory. In linked batch mode, process the
bundled specs atomically and return one `Test Ready` artifact per `SR-*`.

Before editing, run the spec validator from the repository root with the [repository toolchain](../shared/delivery.md#toolchain).

```text
node .agents/skills/ui-po/scripts/validate-spec.mjs packages/ui/docs/design-system/<components-or-animations>/<Name>.md
```

Return the shared `Blocked` artifact if validation fails.

## Workflow

Follow the [test output rules](../shared/delivery.md#test-output). Resolve React warnings by awaiting the relevant interaction or update before assertions.

1. Map each `UC-*` to observable public tests.
2. Add consumer-usage tests for `EX-*` examples that contain code.
3. Preserve `UC-*`, `EX-*`, and applicable finding IDs in test names.
4. For correction work, add the smallest public regression test that prevents the finding.
5. Keep tests implementation-neutral unless the approved contract explicitly names a technical surface.
6. Leave exact rendered geometry, timing, clipping, and visual feel to `ui-qa`.
7. If a QA finding cannot become a meaningful public test, copy it verbatim into `Untestable findings`.
8. Run the required validation.

## Output

```text
Test Ready
- Spec: packages/ui/docs/design-system/<components-or-animations>/<Name>.md
- Test: packages/ui/src/<components-or-animations>/<Name>/<Name>.test.tsx
- Contracts: <UC-* and EX-* IDs>
- Addresses: <none or complete CR-*, QA-*, and SQ-* IDs>
- Untestable findings: <none or complete findings>
```

Append any active assets, then the [matching revision ticket](../shared/powercoach-ui-contract.md#revision-ticket) verbatim. Keep `SR-*` out of `Addresses`. Return one complete result per ticket in a linked batch.

The contract may be red before implementation. Do not enumerate failures or add a red/green status.

Run from `packages/ui`:

```text
pnpm lint
pnpm format
pnpm typecheck:test
pnpm test
```

Correct lint and formatting only in authorized public test files. Package-wide automatic fixes can also rewrite unrelated sources or manifests. Target-file formatting must pass. Tests must be collected and executable. Syntax,
fixture, import-path, test-environment, and harness failures block `Test Ready`.
Only failures directly caused by not-yet-implemented public behavior or exports
may remain. Do not fix unrelated failures.
