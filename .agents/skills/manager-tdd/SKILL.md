---
name: manager-tdd
description: Translate approved Powercoach manager product specs, review findings, QA findings, or accepted spec questions into Vitest and Testing Library executable tests in the manager app.
---

# Manager TDD

Use `Mode: test` from the exact [Manager test envelope](../manager-delivery/references/orchestration.md#test). Outside delivery, require `Feature Spec Ready`, `QA Ko` or `Review Ko`.

Read the [glossary](../../../docs/glossary.md), [Manager contract](../shared/powercoach-manager-contract.md) and [test policy](references/test-policy.md). Use `$manager-stack` when testing public UI usage.

Return only `Test Ready` or `Blocked`. Send it to `manager-delivery` for delegated work or to the caller for a standalone request.

## Scope

- Enforce the [test output rules](../shared/delivery.md#test-output) in Manager tests and helpers, including expected route errors.
- In `apps/manager`, own the public executable contract. Internal implementation tests belong to `manager-dev`.
- Expect a meaningful red result for new behavior before implementation. Apply the [Manager checks](../shared/powercoach-manager-contract.md#checks) without weakening passing regressions.
- Do not weaken a spec to make tests pass.
- Do not add SSR, hydration, pre-hydration, or server/client mismatch tests.

When `PM Visual Assets` is active, inspect every listed asset before writing or correcting tests and copy the block verbatim in the returned artifact.
