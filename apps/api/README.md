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
- `pnpm lint` – lint the codebase with ESLint.
- `pnpm format` – format the sources using Prettier.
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

Initial endpoints focus on service readiness:

- `GET /v1/health` – returns `{ ok: true, uptime: number }` via the health feature in `src/features/health`.

New features can follow the `src/features/health` structure and be registered in `src/app/buildApp.ts` with their own route prefix. Application setup lives in `src/app`, and the server starts in `src/app/startServer.ts`.

## Testing strategy

Tests use Fastify's `inject` API for fast, hermetic end-to-end coverage without opening network sockets. Each test spins up an in-memory Fastify instance to validate handlers and plugins without side effects.
