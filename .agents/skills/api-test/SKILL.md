---
name: api-test
description: Translate an approved Powercoach API or generated-client spec and routed corrections into executable public contract tests, then return Test Ready for implementation.
---

# API TDD

Use `Mode: test` as `api-tdd`. Read the repository glossary, [API delivery contract](../shared/powercoach-api-contract.md), [API stack](../api-stack/SKILL.md), relevant [artifact models](../api-delivery/references/artifacts.md), and the [executable test policy](references/contract-tests.md). Use the [current contract](../api-stack/references/current-contract.md) to identify existing compatibility cases. Read the actual approved spec and any explicit dependencies. HTTP specs live under `apps/api/docs/specifications/vN/<feature-path>.md`, cross-cutting consumer specs under `apps/api/docs/specifications/transverse/<topic>.md`.

Accept `Specification Ready`, complete `QA Ko`, or the complete `Review Ko` projection for `api-tdd` with the latest `Test Ready`. Require the matching complete `Spec Revision Ticket`. For an accepted spec question use the revised approved spec and ticket supplied by delivery. Bare IDs cannot establish the finding. Preserve every received `CR-*`, `QA-*` or accepted `SQ-*`. Delivery handles other owners' findings.

1. Establish the spec path, active scope and non-scope. Inspect every listed item in an active `PM Visual Assets` block. In all returned artifacts, including `Blocked`, copy the block verbatim before the ticket when present. Validate the spec from the repository root with `node .agents/skills/api-specifications/scripts/spec/validate.ts <spec-path>`.
2. Translate each in-scope `UC-*` and applicable `EX-*` into an assertion at its public boundary. Carry their IDs and applicable correction IDs in test names. Preserve previously approved behavior. On correction, add or correct the regression test that would have detected the finding.
3. Edit public tests and the scoped fixture/setup they need. The implementation and internal tests belong to `api-dev`. A returned `Test Ready` identifies the public test files that role must preserve. If a QA finding cannot be expressed as a meaningful public test, copy it verbatim to `Untestable findings` for independent QA.
4. Format and lint the changed tests, typecheck the tests, and run the relevant package tests. Use the repository toolchain and a real isolated test environment when required. An intentionally red test must collect, reach the intended boundary and expose missing approved behavior. A missing approved public export may be the targeted type failure. Distinguish it from a typo, unresolved dependency, invalid fixture, unexpected setup error or unavailable PostgreSQL container. Correct a test-side defect or return `Blocked` when the required evidence cannot be established. Preserve valid green regression tests when the behavior already exists.
5. Return the canonical `Test Ready` carrying contracts, correction IDs, untestable findings and verbatim matching ticket and active asset block. Keep the revision ID outside `Addresses`. With an explicitly authorized `Linked SR Batch`, cover the combined contract and return a separate complete artifact per spec path and ticket.

This role returns to its caller. Spec changes, implementation, peer routing and independent QA belong to their designated stages.
