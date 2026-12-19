# Local development services on macOS

The root Delivery prepares services once per [delivery chain](environment.md). Run from the checkout root with the Node version in `.nvmrc`. Keep the session available to all workers and nested deliveries. Only the root handles a later outage or a newly required service.

## Identify existing services

Check listeners and launches in progress on the Mac. If the sandbox hides processes or refuses loopback connections, repeat the checks with host access before deciding anything is absent.

```sh
lsof -nP -iTCP:3000 -iTCP:6006 -iTCP:8080 -iTCP:5432 -sTCP:LISTEN
pgrep -lf 'pnpm (run )?dev|turbo (watch|run openapi:generate)|storybook/.+ dev|vite/.+ dev|tsx.+src/index.ts'
docker compose -f packages/db/docker-compose.dev.yml ps
```

Match each app PID to this checkout with `lsof -a -p "$pid" -d cwd -Fn` and `ps -p "$pid" -o command=`. If port 5432 is occupied, confirm it maps to the local Compose container `powercoach_db_dev`. Wait for tasks starting or rebuilding. A free port during a Turbo restart still belongs to that task.

| Service | Package directory | Turbo target | Readiness URL |
| --- | --- | --- | --- |
| API | `apps/api` | `@powercoach/api#dev:server` | `http://localhost:8080/v1/health/` |
| Manager | `apps/manager` | `@powercoach/manager#dev` | `http://localhost:3000/` |
| Storybook | `packages/ui` | `@powercoach/ui#dev` | `http://localhost:6006/` |

## Start only missing services

- [Check readiness](#verify-readiness) and reuse healthy services. Never kill or restart Yann's processes, switch ports, start a second copy or add custom watchers. On an unrelated or ambiguous listener, report the port and owner and block the affected work.
- If any app is required and all three apps are absent, run [`pnpm dev`](../../../package.json) once in a persistent terminal.
- The [Turbo graph](../../../turbo.json) starts PostgreSQL for API and Manager. For DB-only work, or if PostgreSQL alone is missing and required, run `pnpm exec turbo run '@powercoach/db#dev'`. Keep migrations and demo data separate from startup.
- On a partial stack, watch only missing required app targets in one persistent terminal. Preserve the root OpenAPI step before starting Manager. For example, when API is running and both UIs are missing, use the following commands.

```sh
pnpm exec turbo run openapi:generate &&
  pnpm exec turbo watch '@powercoach/manager#dev' '@powercoach/ui#dev' --output-logs=new-only
```

For a dry run, simulate all apps absent with `pnpm exec turbo run '@powercoach/api#dev:server' '@powercoach/manager#dev' '@powercoach/ui#dev' --dry=json`. Omit running targets to check a partial start. Verify only missing app servers and their prerequisites appear. Never pass dry-run arguments through `pnpm dev`.

## Verify readiness

Probe known listeners before reuse and after starting. For each required URL in the table, run `curl --noproxy '*' -sS --max-time 5 -o /dev/null -w '%{http_code} %{content_type}\n' "$url"`. Require HTTP 200 without redirects and HTML for the UIs. Check the API body too.

```sh
curl --noproxy '*' -fsS --max-time 5 http://localhost:8080/v1/health/
```

Require JSON with `live`, `ready` and `database` all `true`. For Manager integration, verify the same response through `http://localhost:3000/api/v1/health/`. Retry during startup with a bounded wait, checking the original terminal for errors. On failure report the affected URL, status and sanitized error. Never relaunch over a failed health check. Record which services were reused or started and their readiness. These checks cover availability only. Rendered QA uses the inspection skills.
