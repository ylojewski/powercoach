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

The app mounts `v1` once. Each parent mounts its direct children from its own `features/` directory using local URL prefixes. The coach feature registers a Fastify plugin that loads the seeded demonstration coach once per request to its routes. Roster and settings read that coach from the request and accept calls without credentials.

The server and OpenAPI generator use the same route tree. Each operation ID combines the full versioned path and the HTTP method. For example, `GET /v1/coach/roster` produces the native RTK Query endpoint `apiSlice.endpoints.v1CoachRosterGet` and the hook `useV1CoachRosterGetQuery`.

`app` builds the Fastify instance and passes one `Repository` to the features at registration. The OpenAPI build registers the features without opening a PostgreSQL connection.

## Testing strategy

Route integration tests use Fastify's `inject` API and a PostgreSQL container. Run Docker before starting the API tests. Service tests exercise the business rules directly with typed repository dependencies.
