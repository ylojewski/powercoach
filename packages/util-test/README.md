# @powercoach/util-test

Vitest helper utilities shared across Powercoach packages.

## What it includes

- `stubEnv` – stub multiple environment variables in one call using `vi.stubEnv`.
- `expectZodParseToThrow` – assert that a Zod schema rejects invalid input and capture the resulting error.
- `spyOnConsole` – silence and assert console methods by spying on specific functions.

## Usage

```ts
import { expectZodParseToThrow, spyOnConsole, stubEnv } from '@powercoach/util-test'

const error = expectZodParseToThrow(schema, { invalid: true })
spyOnConsole(['error'])
stubEnv({ NODE_ENV: 'test' })
```

Utilities are designed to be small building blocks that keep tests focused on behavior instead of setup noise.

## PostgreSQL

Set both `globalSetup` and `setup` to `'postgres'` in `@powercoach/config/vitest`. Docker runs one disposable PostgreSQL 16 container per Vitest project. Import the factories from `@powercoach/util-test/postgres` and supply the typed `migrateTo` function from DB.

- `createAppTest({ buildApp, migrateTo })` exposes `appTest.at(target)`. Call it once at file scope. All tests in that file share one database. Requesting `app` builds and closes a fresh Fastify instance for that test.
- `createDbTest(migrateTo)` exposes `dbTest` for an empty database or `dbTest.at(target)` for a prepared database. Each test gets its own database.

Targets include their matching seed. Add scenario-specific rows in the test or a shared fixture and restore any changes that could affect another test in the same API file.

## React helpers

React test helpers are available from the dedicated `@powercoach/util-test/react` subpath so
Node-only test packages do not need to load React test tooling through the main entrypoint.

```tsx
import { renderWithRouter } from '@powercoach/util-test/react'

renderWithRouter(<Layout />, {
  initialEntry: '/reviews',
  pathnameProbe: true
})
```
