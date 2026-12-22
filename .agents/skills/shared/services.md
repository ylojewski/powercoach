# Local development services on macOS

Run from the checkout root with the Node version in `.nvmrc`. Use the shell for HTTP probes, including the API on port 8080. Never navigate a browser to that port.

- During delivery, only [`$delivery`](../delivery/SKILL.md) runs [this step](environment.md#2-wait-for-services) once for the whole chain. Record the root PID, terminal reference and readiness in the host checkpoint. Leave the session running.
- For an explicit [ngrok sharing request](../ngrok/SKILL.md), use this procedure independently. Keep the PID, terminal and readiness for that request. No issue lookup, delivery checkpoint, Brave probe or branch change is needed.

## Identify existing services

Check listeners and launches in progress on the Mac. If the sandbox hides processes or refuses loopback connections, repeat the checks with host access before deciding anything is absent.

```sh
lsof -nP -iTCP:3000 -iTCP:6006 -iTCP:8080 -iTCP:5432 -sTCP:LISTEN
pgrep -lf 'pnpm(\.cjs)? (run )?dev|turbo (watch|run openapi:generate)|storybook/.+ dev|vite/.+ dev|tsx.+src/index.ts'
docker compose -f packages/db/docker-compose.dev.yml ps
```

Trace parent PIDs with `ps -p "$pid" -o pid,ppid,command=` and check working directories with `lsof -a -p "$pid" -d cwd -Fn`. Identify the [root dev command](../../../package.json) in this exact checkout and its Turbo watch process. Allow its initial OpenAPI generation to finish. Confirm the app listeners belong to this launch. Healthy ports alone cannot establish that the workspace is watched.

| Service | Package directory | Turbo target | Readiness URL |
| --- | --- | --- | --- |
| API | `apps/api` | `@powercoach/api#dev:server` | `http://localhost:8080/v1/health/` |
| Manager | `apps/manager` | `@powercoach/manager#dev` | `http://localhost:3000/` |
| Storybook | `packages/ui` | `@powercoach/ui#dev` | `http://localhost:6006/` |

## Reuse or start the root command

- If port 5432 is occupied, confirm it maps to the local Compose container `powercoach_db_dev`. The [Turbo graph](../../../turbo.json) starts PostgreSQL when needed. Keep migrations and demo data separate from startup.
- Reuse a matching root launch, including one starting or rebuilding. Wait for [readiness](#verify-readiness) even when a port is temporarily free.
- When the root command is absent and all three app ports are free with no launch in progress, run `pnpm dev` once in a persistent terminal at the checkout root.
- If independent services, an unrelated listener or uncertain ownership prevent safe startup, return `Blocked` with the conflicting process, port and recovery condition. Never kill Yann's processes, switch ports, duplicate a launch or substitute a partial stack or custom watcher.

## Verify readiness

For Manager and Storybook, run `curl --noproxy '*' -sS --max-time 5 -o /dev/null -w '%{http_code} %{content_type}\n' "$url"` on each URL in the table. Require HTTP 200 without redirects and HTML. Check the API status and body directly and through the Manager proxy.

```sh
curl --noproxy '*' -sS --max-time 5 -w '\n%{http_code} %{content_type}\n' http://localhost:8080/v1/health/
curl --noproxy '*' -sS --max-time 5 -w '\n%{http_code} %{content_type}\n' http://localhost:3000/api/v1/health/
```

Require HTTP 200 and JSON with `live`, `ready` and `database` all `true` for both health endpoints. Retry during startup with a bounded wait, checking the original terminal for errors. On failure return `Blocked` with the affected URL, status and sanitized error. Never relaunch over a failed health check.
