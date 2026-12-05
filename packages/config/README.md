# @powercoach/config

Centralized configuration presets for the Powercoach monorepo. Each config is built with tsdown and exposed through package exports for consistent linting, formatting, building, and testing across apps and packages.

## What it provides

- **Oxlint** rules for JavaScript and TypeScript, including type-aware linting.
- **Oxfmt** formatting with import groups and Tailwind class sorting.
- **Prettier** sorting and formatting for `package.json`.
- **TypeScript** project templates for source and test builds.
- **tsdown** build preset for Node.js packages and TypeScript declaration generation.
- **Vite** base config with React plugin support.
- **Vitest** configuration for unit and coverage runs.
- **Drizzle** CLI configuration for database packages.
- **Commitlint** preset for conventional commit messages.

## Usage

Import the needed entry point from the package exports:

```js
// oxlint.config.mts
export { config as default } from '@powercoach/config/oxlint'

// tsdown.config.mts
export { config as default } from '@powercoach/config/tsdown'

// vite.config.js
import { buildConfig } from '@powercoach/config/vite'
export default buildConfig(import.meta.url)
```

See the `src` directory for the full list of available configs and helpers.

The source TypeScript preset defines workspace aliases relative to the project extending it. Use `@/app`, `@/core`, `@/features` and `@/types` for those source directories, `@/src/*` for other source paths, and `@/scripts/*` and `@/test/*` for project scripts and test support.

A workspace with specific source directories declares their aliases alongside the shared aliases in its `tsconfig.src.json`. TypeScript replaces the entire `paths` map when a workspace overrides it. Each test config extends its workspace source config first and `@powercoach/config/tsconfig.test.json` second, so the same aliases apply to source and tests. Vite and Vitest resolve them through these TypeScript configs.

From a workspace, `pnpm exec config <script> [arguments]` runs the script defined in `@powercoach/config/package.json`. Shared `lint`, `format`, `test`, and `typecheck` scripts operate in the calling workspace. Use `lint:fix` or `format:write` to apply corrections.

Run `pnpm --filter @powercoach/config build` after editing a preset and include the regenerated `dist` files in the same change.
