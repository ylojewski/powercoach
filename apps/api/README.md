# @powercoach/api

Fastify HTTP API that powers Powercoach services. The server is written in TypeScript, bundled with tsdown, and exposed through Turborepo tasks.

## Prerequisites

- Node.js 26 (see the root `.nvmrc`)
- pnpm 10.20.0

## Installation

```sh
pnpm install
```

## Available scripts

- `pnpm dev` – start the Fastify server with live reload via `tsx`.
- `pnpm build` – bundle the API with tsdown and generate `dist/openapi.json`.
- `pnpm test` – execute the Vitest end-to-end tests.
- `pnpm lint` – lint the codebase with Oxlint.
- `pnpm format` – format the sources using Oxfmt.
- `pnpm typecheck` – check types with TypeScript.

## Environment variables

Copy `.env.example` to `.env` and adjust the values if needed.

| Variable    | Description                            |
| ----------- | -------------------------------------- |
| `HOST`      | Hostname/IP address to bind the server |
| `LOG_LEVEL` | Pino log level                         |
| `NODE_ENV`  | NodeJS environment                     |
| `PORT`      | Port for the HTTP server               |

## API surface

The app and the OpenAPI generator mount the same feature tree. `@/app` orchestrates the application. Mount each API version explicitly in `registerFeatures` in `src/app/buildApp.ts`. Each feature declares its local `namespace` with `defineFeature` and lists its direct children from its own `features/` directory. `core/definitions` joins those namespaces into the URL prefix and Fastify plugin name. For example, mounting `roster` under `v1` and `coach` gives it the prefix `/v1/coach/roster` and the name `powercoach.v1.coach.roster.feature`.

```ts
export const coachFeature = defineFeature({
  children: [rosterFeature, settingsFeature],
  namespace: 'coach',
  plugins: [contextPlugin]
})
```

Each matched route returns its owning feature's full name in `x-feature-name`, including validation and service errors. Swagger tags use the local namespace. For example, `GET /v1/exercises/code` belongs to `exercises` and uses its tag. A feature can supply a `description` for that tag in OpenAPI. Operation IDs combine the full versioned path and the HTTP method. For example, `GET /v1/coach/roster` produces the native RTK Query endpoint `apiSlice.endpoints.v1CoachRosterGet` and the hook `useV1CoachRosterGetQuery`.

Each feature can own `schemas/`, `plugins/` and `features/` directories with an `index.ts` entry point. In its Fastify scope, `registerFeature` installs the declared `schemas` in order, then `plugins`, runs `setup` for local routes and mounts `children`. Descendants inherit registered schemas and plugin capabilities. Put shared definitions at the nearest common ancestor of their consumers.

Define each HTTP schema in its own TypeBox module and derive the TypeScript type with `Static`. List schemas with an `$id` in the feature's `schemas` array. Use inline request schemas directly on the route. For example, `v1/schemas/exercise.ts` supplies the shared `Exercise` model for both `exercises` and `references`. The lookup query and response belong to `exercises/schemas/`. Generic schema primitives live in `core/schemas/`.

Use `definePlugin` for technical plugins that provide decorators or lifecycle hooks in their owner's scope. Use plain filenames such as `plugins/context.ts` and `app/plugins/helmet.ts`. The `coach` feature installs its `context` plugin before mounting `roster` and `settings`. It loads the seeded demonstration coach once per validated request to those routes. Both endpoints accept requests without credentials.

`app` builds the Fastify instance and passes one `Repository` to the features at registration. The OpenAPI build registers the features without opening a PostgreSQL connection. Swagger collects tag descriptions as these features mount. Keep helpers used by a single production module private to that module and test them through its entry point.

## Testing strategy

Route integration tests use Fastify's `inject` API and a PostgreSQL container. Run Docker before starting the API tests. Service tests exercise the business rules directly with typed repository dependencies.
