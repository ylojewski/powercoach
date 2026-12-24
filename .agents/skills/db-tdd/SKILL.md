---
name: db-tdd
description: Own Powercoach DB and data-typebox executable tests before implementation, including migrations, state preservation, generators, support files and developer feedback as db-tdd.
---

# DB TDD

Apply the [test output rules](../shared/delivery.md#test-output) to DB and TypeBox tests, including the database harness and generator.

Follow the [TypeBox test boundaries](../shared/powercoach-db-contract.md#typebox-test-boundaries) on every pass. Put business assertions and fixtures in `packages/db` only. In `packages/data-typebox`, derive expectations from metadata across all tables. A new file or helper under `test/` follows the same rule as the existing suites. Report any generic coverage gap to Delivery for transverse scope.

Use `test` in the DB request’s `mode` as `db-tdd`. Read the [DB contract](../shared/powercoach-db-contract.md), [DB stack](../db-stack/SKILL.md) and [handoffs](../db-delivery/references/artifacts.md). Require a validated specification and the active ticket. On a correction read the prior Test Ready, findings, feedback and applicable rulings. Keep production, migrations, seeds and generated deliverables untouched. Inspect supplied assets and preserve their paths in every JSON result to `db-delivery`, which verifies a private integrity snapshot on each pass.

## Establish the executable contract

Trace every addition, rename, revision and removal across schema exports, SQL, seeds, consumers and the three model maps. Review expected positives, rejections, retained behavior and obsolete paths. Compare test discovery and actual coverage with the ticket. Constrain edits to the DB packages’ tests and test support. A generated module’s `*.generated.test.ts` file is authored test code. Protect generic coverage under the [DB ownership rules](../shared/powercoach-db-contract.md#authority-and-ownership). API TDD owns repository, HTTP and RTK tests.

Colocate each operation's tests with its source in `src/lib/operations`. Keep migration scenarios in `test/`. Exercise test helpers through these scenarios. The shared Vitest configuration excludes `test/**` from coverage and still runs the suites there.

Import `dbTest` from `@/test/utils` in `packages/db`. Use `const test = dbTest.at(target)` for a fresh database per test at the [named target](../shared/powercoach-db-contract.md#database-targets). The callback receives `db`, `pg`, `databaseUrl` and `migrateTo`. Plain `dbTest` starts empty. The harness owns the container, migration sequence and cleanup. Keep these out of individual tests. Arrange scenario rows with fixtures, direct inserts or shared helpers.

| Claim | Useful test |
|---|---|
| A relation constrains an assignment | Insert valid records, then cross valid identifiers that violate the pairing. On rejection check the relevant SQLSTATE and surviving rows. Test duplicate keys, update and deletion semantics when affected. |
| A migration preserves prior data | Check a fresh install and, when there is prior state, start at the earlier target, arrange representative rows, then call `await migrateTo(nextTarget)` on that database. Compare stable IDs, counts, ambiguous and missing links. Never reseed the baseline to repair a failed transition. |
| A seed establishes reference or sample rows | Verify rows and links by stable keys at the intended step, their absence before it and preservation through later steps. Check that revisiting a target adds no duplicates. Exercise the legacy demo command only for its own contract. |
| An enum or bound is enforced | Exercise domain limits, nulls and defaults in DB tests. Cover TypeBox operations generically using the exported bounds, enum values and nullability. |
| Generation evolves with tables | Check public Drizzle exports against all three generated maps, including removed and renamed keys. Exercise the compiled entry point, regeneration, runtime validators and inferred types. Require generated-always fields on reads with their declared nullability and omit them from both write models. Distinguish writable columns with defaults. |

Use disposable PostgreSQL for SQL behavior. Mocks can exercise wrapper error handling. Build fresh prerequisites before testing the candidate so stale `dist` cannot hide a failure. Record the command and observed red result for new or changed behavior. A targeted failing type assertion can establish red for a type change. Missing Docker, bad fixtures or unrelated failures call for repair or a blocker. Justify a green baseline only for retained, already satisfied or maintenance behavior. Keep the original red evidence through later passes.

## Return

For a blocker during a granted edit, follow the [interrupted test pass](../shared/delivery.md#interrupting-an-api-or-db-test-pass) procedure before returning the blocker.

For a TF, reproduce it, decide `corrected` or `keep` and explain the rule and rerun. Respect a technical ruling. Preserve every active ID and untestable observation. Return the complete `Test Ready` including impacted surfaces, test paths, unchanged coverage, contracts and evidence. Send remaining product choices to Delivery. Do not edit the implementation to make a test fail or pass.
