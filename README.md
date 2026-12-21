# Powercoach Monorepo

Turborepo-powered workspace that hosts the Powercoach backend, frontend manager, and shared tooling packages. Everything runs on Node 26, pnpm, and TypeScript with reproducible developer workflows.

[![CI](https://github.com/ylojewski/powercoach/actions/workflows/ci.yml/badge.svg)](https://github.com/ylojewski/powercoach/actions/workflows/ci.yml) [![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

**Topics:** monorepo · turborepo · fastify · react · typescript · pnpm

This repository is managed with [Turborepo](https://turbo.build/). The root package declares the applications under `apps/` and shared packages under `packages/` as workspaces, enabling incremental builds and caching across the monorepo.

## Workspace layout

### Applications

- [`@powercoach/api`](./apps/api) – Fastify HTTP API that exposes health checks and future service endpoints.
- [`@powercoach/manager`](./apps/manager) – Active React + Vite manager, built from the revamp.

### Shared packages

- [`@powercoach/config`](./packages/config) – Centralized Oxlint, Oxfmt, package manifest formatting, tsconfig, Vite, Vitest, Drizzle, commitlint, and tsdown configuration.
- [`@powercoach/data-typebox`](./packages/data-typebox) – TypeBox select, insert and update schemas generated from the Drizzle tables in `@powercoach/db`.
- [`@powercoach/data-react`](./packages/data-react) – RTK Query client generated from the API OpenAPI contract and exposed through `@powercoach/data-react/rtk`.
- [`@powercoach/db`](./packages/db) – Drizzle ORM schema, migrations, seeds, and typed Postgres client utilities.
- [`@powercoach/util-env`](./packages/util-env) – Zod-powered environment loader with dotenv support and caching helpers.
- [`@powercoach/util-test`](./packages/util-test) – Vitest utilities for spying on console output, stubbing environment variables, and validating Zod schemas.

## Getting started

1. Use the project's Node version and install dependencies:
   ```sh
   nvm install
   nvm use
   npm install --global pnpm@10.20.0
   pnpm install --frozen-lockfile
   ```
2. Start development with Turbo. It generates OpenAPI before building the RTK Query client and starting the manager.
   ```sh
   pnpm dev
   ```

Turbo restarts the API after its dependencies and OpenAPI document are up to date. The RTK Query client rebuilds when that document or the client sources change. Turbo builds `@powercoach/ui` before starting the manager and rebuilds its public outputs when UI inputs change. Storybook runs separately against the UI sources. Running `pnpm dev` inside `apps/api` still uses `tsx watch` for standalone development.

Other helpful commands:

- `pnpm build` – run the build pipeline for all packages.
- `pnpm data:sync` – refresh the TypeBox schemas, OpenAPI document, and RTK Query client.
- `pnpm lint` – run lint tasks.
- `pnpm test` – run tests.
- `pnpm pre-commit` – run the full formatting, linting, typing, testing, and build chain expected before commits.

Turbo caches the results of tasks to speed up subsequent runs. The cache directory `.turbo/` is ignored from version control.

## Versioning with Changesets

Run these commands from the workspace root. [Agent deliveries](.agents/skills/shared/delivery.md#after-final-qa-go) create one pending changeset for the root feature and one for each dependency, with Yann’s approval per package. Reuse those notes. An indirect version bump has no description of the feature.

1. For changes without a note, run `pnpm changeset` in a feature branch. Select the affected apps or packages, choose a version bump, and describe the change. Commit the generated Markdown note in `.changeset/` with the PR.
2. Run `pnpm changeset status` to preview the pending versions.
3. When preparing a release, run `pnpm changeset version`. Review and commit the updated package manifests, each affected package’s `CHANGELOG.md`, and the removal of the consumed notes.

To change the shared settings, edit `packages/config/src/changeset/config.json` and run `pnpm --filter @powercoach/config build`. Each `pnpm changeset` command copies the built `@powercoach/config/changeset.config.json` export into the Git-ignored `.changeset/config.json` before starting the CLI.
