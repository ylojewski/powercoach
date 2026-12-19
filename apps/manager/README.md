# @powercoach/manager

Active React + Vite application for the Powercoach manager, built from the revamp.
This is the only manager included in the main workspace, Turbo, and CI/CD.

## Prerequisites

- Node.js 26 (see the root `.nvmrc`)
- pnpm 10.20.0

## Environment variables

Copy `.env.example` to `.env` and set the backend origin:

| Variable            | Description                         |
| ------------------- | ----------------------------------- |
| `VITE_API_BASE_URL` | Base URL for the API proxy in Vite. |

During local development the Vite dev server proxies `/api` requests to `VITE_API_BASE_URL`, removing the `/api` prefix.

## Scripts

- `pnpm dev` – start the Vite dev server.
- `pnpm build` – create a production build and prepare Vercel output.
- `pnpm preview` – preview the production build locally.
- `pnpm lint` – run Oxlint with type-aware rules.
- `pnpm format` – check formatting with Oxfmt and check `package.json` with Prettier.
- `pnpm typecheck` – run TypeScript type checks for source and tests.
- `pnpm test` – execute Vitest with coverage.

## Architecture notes

- `src/main.tsx` wires React Strict Mode, the system theme, the Redux provider and the router.
- `src/app` owns application assembly, `AppNavigation`, the mounted navigation state, `SystemTheme` and store creation.
- `src/core` owns the open `Navigation` contract, route and drawer mounting, the reducer and typed store hooks.
- Each feature augments `Navigation` and declares its own routes. `src/features/home` contributes `HomeNavigation`, renders `Hello world` and exposes the route-mounted `/drawer` example.
- `@powercoach/data-react/rtk` provides the generated RTK Query slice, types and hooks. Run `pnpm build` from the repository root to regenerate the client.
