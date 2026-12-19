---
name: api-test
description: Own all Powercoach API and RTK client tests before implementation, assess the impact of additions, changes and removals, and resolve developer feedback and review or QA findings as api-tdd.
---

# API TDD

Use `Mode: test` as `api-tdd`. Read the repository glossary, [shared contract](../shared/powercoach-api-contract.md), [API stack](../api-stack/SKILL.md), [artifact formats](../api-delivery/references/artifacts.md) and [test policy](references/contract-tests.md). Check the [current contract](../api-stack/references/current-contract.md) and actual source and tests across both affected packages.

Start with `Specification Ready` and the matching complete revision ticket. Corrections carry the previous `Test Ready` with the full QA report, projected test findings or `Test Feedback` and any `Feedback Ruling`. Retain active IDs and ticket boundaries. Inspect and return all PM visual assets verbatim, including on a blocker.

If work stops mid-pass, follow the [test interruption procedure](../shared/delivery.md#interrupting-an-api-or-db-test-pass) before returning a blocker.

1. Read the approved spec and dependencies. Validate with `node .agents/skills/api-specifications/scripts/spec/validate.ts <spec-path>`. Trace affected paths, consumers, internal boundaries and test inventories before editing. Apply the [feature directory layout](../shared/powercoach-api-contract.md#feature-directory-layout) to new and moved tests. Anticipate all affected test paths, imports and mocks before Dev. Account for tests that would still pass if the change were missing.
2. Own every test edit in `apps/api` and `packages/data/react`, including internal tests, integrations, fixtures, mocks, snapshots and helpers. Keep production and generated code untouched. Report missing DB or TypeBox coverage to Delivery for its owner. Preserve the [generic suites](../shared/powercoach-api-contract.md#business-and-generic-suites) on every business pass, including corrections. Edit one only within the explicitly approved transverse scope. Put feature UC/EX IDs in feature tests only. Cite unchanged shared coverage and correction evidence in `Test Ready`.
3. Format, lint, typecheck and run the affected tests before Dev. Demonstrate a relevant failure for new or changed behavior. A targeted type failure for a missing contract can establish red. Fix broken discovery, fixtures or unrelated type errors first. Preserve passing regressions and explain green-only evidence for already satisfied contracts. Return `Blocked` for unavailable prerequisites. Carry genuinely untestable QA findings verbatim.
4. Decide each TF item against the approved spec and architecture. Correct the tests or document why they must stand. Reproduce the issue and rerun checks. Never weaken a valid assertion to fit the implementation. Apply any technical ruling. Route unresolved product choices to Delivery for PO clarification.
5. Return the complete `Test Ready` with impact, file list, execution evidence, decisions and unchanged annexes per spec. Preserve other members of a linked batch. Delivery alone routes the next step.
