---
name: db-stack
description: Locate installed Drizzle, PostgreSQL and TypeBox evidence for Powercoach schema, migration, seed and generated model questions.
---

# Powercoach DB stack

Use this reference within the role already assigned. Consult the [DB contract](../shared/powercoach-db-contract.md). PO and QA stay within approved public surfaces. The source paths below serve technical roles and document the current implementation. Confirm affected behavior from the actual candidate, the installed package version, its declarations and a focused runtime check.

## Follow the data

| Question | Where to look |
|---|---|
| What does Drizzle Kit read? | [DB scripts](../../../packages/db/package.json), [Drizzle config](../../../packages/db/drizzle.config.js) and [shared builder](../../../packages/config/src/drizzle/buildConfig.ts). The config uses compiled `./dist` for environment loading. Kit scans `src/lib/schema` and writes `src/lib/migrations`. Use the wrapper with `tsx --tsconfig tsconfig.src.json` for aliases. |
| How are records linked? | [Athletes](../../../packages/db/src/lib/schema/athletes.ts) and [coach settings](../../../packages/db/src/lib/schema/coachSettings.ts) both require membership pairs from [coach organizations](../../../packages/db/src/lib/schema/coachOrganizations.ts). An existing coach and an existing organization alone do not prove a valid pair. A primary key on coach settings limits the number of rows per coach but cannot require every coach to have one. |
| Where did existing assignments come from? | [Migration 0002](../../../packages/db/src/lib/migrations/0002_add_organization_membership.sql) fills the new field from the lowest available organization ID before enforcing membership. Probe the cases of zero, one and several memberships before proposing an analogous migration. This historical choice is specific to its revision. |
| How do tests prepare PostgreSQL? | DB and API set `globalSetup: 'postgres'` and `setup: 'postgres'` in Vitest. The [shared harness](../../../packages/util-test/src/lib/postgres) owns the PostgreSQL 16 Testcontainer and isolated databases. `createDbTest` binds the DB fixture to the [migration runner](../../../packages/db/src/lib/operations/migrateTo.ts). DB publishes the [targets](../../../packages/db/src/lib/operations/targets.ts). |
| Which rows come from which seed? | [Migration 0004](../../../packages/db/src/lib/migrations/0004_seed_exercise_catalog.sql) supplies catalogue reference data. The legacy [db:seed](../../../packages/db/scripts/seed.ts) runs [main](../../../packages/db/src/lib/seeds/main.ts) and can select an additive seed using `PULL_SLUG` or the normalized branch. Verify `metadata` and actual records. A missing additive import may be logged and skipped. |
| How does a bound reach TypeBox? | [rangeCheck](../../../packages/db/src/utils/rangeCheck.ts) emits a PostgreSQL check and associates its expression with a SQL column name and bounds. [getColumnBounds](../../../packages/db/src/utils/getColumnBounds.ts) maps that metadata back to Drizzle properties. Arbitrary SQL checks are opaque to the generator. |
| How does an enum reach both layers? | [Muscle chain](../../../packages/db/src/lib/schema/muscles.ts) and [publication status](../../../packages/db/src/lib/schema/exercises.ts) derive literal tuples with [enumValues](../../../packages/db/src/utils/enumValues.ts). Text column metadata guides TypeScript and generation. The SQL `CHECK` enforces allowed strings. A native PostgreSQL enum would change the storage type. |
| Which exports are generated? | The [generator](../../../packages/data-typebox/scripts/generate.ts) scans exported `PgTable` objects, orders their Drizzle export names, refines fields with `drizzle-typebox` callbacks and writes `src/lib/models.generated.ts` next to the [barrel](../../../packages/data-typebox/src/lib/index.ts). Check the public package separately. |
| Which types require deliberate handling? | The [custom timestamp](../../../packages/db/src/lib/schema/timestamps.ts) reads an ISO string and is emitted with `date-time` format. Numeric bounds, TypeBox enums, required keys, null unions and omitted writes vary per field and operation. Check the installed `drizzle-typebox` output for a new kind. |
| Which columns are read-only? | Inspect `generated.type` and `generatedIdentity.type` on public Drizzle columns. The `always` mode excludes a field from insert and update. A default alone leaves it writable. Apply the [TypeBox test boundaries](../shared/powercoach-db-contract.md#typebox-test-boundaries) across all tables. |

## Commands

Use the [repository toolchain](../shared/delivery.md#toolchain) from the root. Build the DB contract with `pnpm exec turbo run build --filter=@powercoach/data-typebox --force`. The wider `pnpm data:sync --force` also builds API and RTK. Leave those checks to their owner.

After building DB in a verification copy, set `NODE_ENV=test` and an explicit `DATABASE_URL` for the disposable target. The environment loader requires both, including for generation. `pnpm --filter @powercoach/db db:generate --name <target>` generates a named step when the schema changes. Add `--custom` for a seed-only step. Follow the [target rules](../shared/powercoach-db-contract.md#database-targets). Inspect SQL, journal and snapshots. A clean diff alone cannot establish a safe upgrade. `pnpm --filter @powercoach/db db:migrate` applies migrations. Only the legacy demo uses `PULL_SLUG=main pnpm --filter @powercoach/db db:seed` on a fresh migrated database. See [DB verification](../shared/powercoach-db-contract.md#isolation-and-verification).

For local development only DB Delivery follows the [post-QA synchronization procedure](../db-delivery/references/local-development.md). The seed wrapper is non-idempotent.

Use the [CI action](../../../.github/actions/core/ci/action.yml) and [Turbo graph](../../../turbo.json) to check the actual scope of automated checks. CI uses filters before the final forced build and checks the working tree for changes when that action runs. It cannot establish preservation for a populated database without a relevant test.
