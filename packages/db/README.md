# @powercoach/db

Database toolkit for Powercoach built on Drizzle ORM and PostgreSQL. It ships schema definitions, migrations, seeds, and helpers for creating typed database clients.

## Features

- Zod-validated environment loading via `@powercoach/util-env` (`DATABASE_URL` required).
- Drizzle schema definitions under `src/lib/schema` with a metadata table.
- Local development Docker Compose stack for PostgreSQL.
- CLI scripts for generating and running migrations plus seeding.
- Helper `createClient` to connect with `pg` and wrap the client with Drizzle.

## Scripts

- `pnpm db:up` – start the local PostgreSQL container.
- `pnpm db:down` – stop and clean local containers and volumes.
- `pnpm db:generate --name <target>` – generate a migration with a unique camelCase suffix. Add `--custom` for a seed-only step.
- `pnpm db:migrate` – apply migrations to the configured database.
- `pnpm db:seed` – seed the database with sample data.
- `pnpm db:reset` – full cycle: down, up, migrate, and seed.
- `pnpm test` – run Vitest suite with coverage.
- `pnpm build` – bundle the package with tsdown.

## Test database targets

When starting with no migrations, keep an empty Drizzle journal at `src/lib/migrations/meta/_journal.json` with `{"version":"7","dialect":"postgresql","entries":[]}`. The generator imports this file before it runs Drizzle Kit.

Append each new migration's suffix to `src/lib/operations/targets.ts` in Drizzle journal order. For example, a migration named `0001_coachRegistration.sql` exposes the target `coachRegistration`. An optional `src/lib/seeds/0001_coachRegistration.ts` exports `async function execute(db)` and runs immediately after the matching SQL, before later schema changes. Use explicit columns from that step. Keep production reference data in SQL.

Use the existing target when storage is unchanged. For later changes, choose a distinct name such as `coachRegistrationEmailVerification`. Keep published names and migrations intact.

Import `dbTest` from `@/test/utils` and use `dbTest.at(target)` for an isolated database per test. The bare `dbTest` starts empty. Both provide `db`, `pg`, `databaseUrl` and `migrateTo(nextTarget)` for forward upgrades on the same connection. The current `db:seed` demo remains separate from the numbered test seeds.

## Usage

```ts
import { createClient } from '@powercoach/db'

async function example() {
  const { db, pg } = await createClient()
  const result = await db.select().from(/* tables here */)
  await pg.end()
}
```

Ensure `DATABASE_URL` is defined before using the package. Use the helper `resetCachedEnv` from `@powercoach/db` when tests mutate environment variables.
