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

From the workspace root, `pnpm lint`, `pnpm format`, `pnpm typecheck` and `pnpm test` include both root and package checks. Pass Turbo filters after the command to select packages. Use `--filter=//` to select the root, alone or alongside another filter.

```sh
pnpm test --filter=@powercoach/api --filter=@powercoach/manager
pnpm typecheck --filter=//
pnpm lint --filter=// --filter=@powercoach/manager
```

## GitHub issues

Start a Powercoach delivery with [`$delivery 42`](.agents/skills/delivery/SKILL.md), substituting the GitHub issue number. The host checks the issue before starting services. The title selects one of `manager`, `api`, `db` and `ui`. The unmodified description supplies the PM intent. For example, `feat(manager): gérer l’équipe` routes to `$manager-delivery` after the [startup checks](.agents/skills/shared/environment.md) and creates `feat/manager/gerer-l-equipe`.

Area coordinators handle delegated assignments and resumes. The host handles PM decisions, the journal and [one pull request](.agents/skills/delivery/SKILL.md#host-pull-request) for the whole chain, returning its verified link and the commit SHA. The commit and PR retain the original issue title.

Run these commands from the workspace root with a positive issue number.

- `pnpm issue:intent <id>` reads the issue description. Use `pnpm --silent issue:intent <id>` for verbatim stdout, including trailing newlines. Missing or blank descriptions fail. For delivery, `pnpm --silent issue:intent --delivery <id>` returns JSON with `number`, `title`, validated `area` and verbatim `body` from the same GitHub response.
- Before services, `pnpm --silent issue:checkout --check-title "$id" "$title"` runs commitlint on the full prospective message and checks the normalized branch name locally and on `origin`. Use the number and exact title from the delivery JSON as separate arguments. This read-only preview queries Git without fetching refs or rereading the issue.
- After startup, `pnpm --silent issue:checkout --check-main` checks the current `main` against freshly fetched `origin/main`. On success, `pnpm issue:checkout "$id" --expect-title "$title"` rechecks availability and creates the branch. Only the branch name normalizes accents and punctuation.
- `pnpm issue:commit "$id" --expect-title "$title"` commits the staged files with the issue title, closing reference and branch name. Both commands with `--expect-title` stop before writing if GitHub's title has changed. The original single-number forms remain available outside delivery. Use `pnpm --silent issue:commit --pr-body <id> <branch> <sha>` to verify and print the PR body without creating a commit.
- `pnpm issue:commit:no-verify <id>` passes `--no-verify` to `git commit`, skipping the `pre-commit` and `commit-msg` hooks. It accepts the same optional `--expect-title "$title"` and keeps the issue and branch checks.

Every issue read verifies the returned number and repository against the request and `origin`. Set `GITHUB_TOKEN` for private issues. With no token the commands read public issues. If GitHub rejects the token with HTTP 401, they warn on stderr and retry the public read once.

## Skill and script maintenance

Run the skill tests and the root script checks from the workspace root.

```sh
node --test '.agents/skills/**/*.test.ts' '.agents/skills/**/*.test.mjs'
pnpm typecheck:scripts
pnpm test:scripts
```

For just the DB validators, run `node --test '.agents/skills/db-*/scripts/*/*.test.ts'`.

Vitest runs `scripts/**/*.test.ts` and requires 100% coverage of TypeScript sources under `scripts` except `scripts/changeset/config.ts`. Lint and formatting cover the entire directory. The pre-commit hook always runs the root script checks for types and tests.

Each command in `scripts/issue` has a matching `.test.ts` file. These tests use temporary Git repositories and simulated GitHub responses.

## Versioning with Changesets

Run these commands from the workspace root. [Agent deliveries](.agents/skills/shared/delivery.md#after-final-qa-go) create one pending changeset for the root feature and one for each dependency, with Yann’s approval per package. Reuse those notes. An indirect version bump has no description of the feature.

1. For changes without a note, run `pnpm changeset` in a feature branch. Select the affected apps or packages, choose a version bump, and describe the change. Commit the generated Markdown note in `.changeset/` with the PR.
2. Run `pnpm changeset status` to preview the pending versions.
3. When preparing a release, run `pnpm changeset version`. Review and commit the updated package manifests, each affected package’s `CHANGELOG.md`, and the removal of the consumed notes.

To change the shared settings, edit `packages/config/src/changeset/config.json` and run `pnpm --filter @powercoach/config build`. Each `pnpm changeset` command copies the built `@powercoach/config/changeset.config.json` export into the Git-ignored `.changeset/config.json` before starting the CLI.
