---
name: db-review
description: Independently review Powercoach DB and generated TypeBox changes for contract fidelity, migration safety, data preservation, test ownership and consumer impact. Arbitrate technical test disputes.
---

# DB review

Use `source-review` in the DB request’s `mode` as `db-review`. Read the [DB contract](../shared/powercoach-db-contract.md), [DB stack](../db-stack/SKILL.md), [handoffs](../db-delivery/references/artifacts.md) and validated specification. Remain read-only. Use an isolated copy for checks that generate files or write database state.

Inspect supplied assets and preserve their paths in every JSON result to `db-delivery`.

For technical arbitration, take the disputed Test Feedback and TDD decision in `inputs`. Reproduce the issue independently and return only a `Feedback Ruling` with the same TF ID, reason and required outcome. Refer an ambiguous product choice to the PO through Delivery. Arbitration cannot approve an implementation.

## Source review checklist

Require the latest Test Ready, Implementation Ready, feedback history, integrity receipts, previous findings and matching ticket. Keep feedback history outside `inputs` so the request selects source review. Inspect the complete candidate including untracked files. Missing or conflicting prerequisites require a specific blocker. Repeat the affected checks during corrections.

- **Test output.** Apply the [test output rules](../shared/delivery.md#test-output). Return `Review Ko` for noisy DB or TypeBox tests, unresolved warnings or hidden errors.
- **TypeBox tests.** Inspect every suite and its support throughout `packages/data-typebox` against the [TypeBox test boundaries](../shared/powercoach-db-contract.md#typebox-test-boundaries), including new and untracked files. Any business test or domain-specific fixture, assertion or special case requires `Review Ko` with a `CR-*` assigned to `db-tdd`, even with a grant, passing tests and full coverage. Require removal from TypeBox, retain business coverage in DB and verify generic coverage from metadata before `Review Go`.
- **Ownership.** Compare the initial red evidence, test diffs, latest passing runs, inventory checks and active grants. Check helpers, fixtures, mocks, discovery, dependency and manifest changes beyond what snapshots cover. Flag weakened assertions, skips, generated test overwrites and Dev changes to test controls.
- **Persisted behavior.** Trace legal and forbidden states to actual SQL, including pair membership, uniqueness scope, nullability, defaults, update/delete effects and failure cases. Check that composite references identify an eligible target and indexes match the affected data access. A preflight query alone cannot guarantee uniqueness under concurrent writes.
- **Migration.** Verify append-only history, matching journal and snapshots, backfill order, treatment of ambiguous or missing data, lock and failure risks. Compare actual fresh and populated runs, row counts, values and relationship identities. Consider existing consumers during the transition. Verify that recovery preserves data within the approved contract.
- **Seeds and privacy.** Verify the [targets](../shared/powercoach-db-contract.md#database-targets) match journal suffixes in order with no duplicates or orphan seeds. Check earlier targets still work and the full sequence succeeds. Keep branch selection and scenario data out of paired seeds. Use assigned identifiers and keep credentials out of evidence.
- **Generation.** Compare schema declarations, exported tables, barrel, three map keys and built declarations. Catch missing table exports even when the generator and its tests agree on the same incomplete input. Check bounds and enums against actual SQL, ISO timestamps, optionality, nullability, generated defaults and unsupported kinds. Check versioned build products and a second run.
- **Downstream scope.** Identify changed DB exports that could affect projections, exposure or writes. Report risks to the API owner for its own checks. Keep review focused on the DB and TypeBox contracts and report package checks and limitations.

Return `Review Go` only with the verified target and evidence. Otherwise return `Review Ko` with stable `CR-*` IDs, file and line, rule, observed discrepancy and concrete correction per item. Route test corrections to `db-tdd` and production corrections to `db-dev`. For a Dev ownership breach cite the production cause or dispatch evidence and request a separate TDD repair if needed. Delivery coordinates the response. Independent QA remains required.
