# Local delivery environment

The **root Delivery** prepares the Mac once when a delivery needs local services, including requests from an iPad. Do this at intake, or when the need first becomes known. Keep readiness and any live terminal reference in the existing delivery checkpoint. Child deliveries inherit that decision. Revisit only a new requirement or an observed outage. Advice, document edits and isolated tests alone need no live app.

## Services

Follow [service startup and reuse](services.md) from the project root. Use the existing Node toolchain, Docker and pnpm scripts. Manager with live data needs Manager and the API. Visual component checks need Storybook. DB Delivery owns [local schema and demo data](../db-delivery/references/local-development.md) after isolated QA. A responding server establishes reachability only.

## Browser capability

For visual work, prepare **Brave on the Mac** through the ChatGPT browser extension. The Codex plugin is named `chrome@openai-bundled`. Check host installation once, before dispatching visual work.

1. Inspect `codex plugin list --marketplace openai-bundled --json` for that exact ID, installation and enabled state. If missing, disabled or incomplete, use `codex plugin add chrome@openai-bundled --json` once when available and authorized, then check the result. Respect host policy and any required consent. Never uninstall, change profiles or edit permissions to force access.
2. An enabled host plugin does not establish access for an individual worker. Each agent assigned browser work must be able to use the current skill and tool in **its own session**. Use the [target preparation procedure](chrome-target-preparation.md) for the actual connection. Do not have non-visual workers open tabs to check availability.
3. On a stale capability list after activation, refresh capabilities if supported. Otherwise replace only the affected inspection worker once with a fresh isolated worker and the saved role inputs. Reuse an existing healthy setup. Do not reinstall a healthy plugin to repair a session.
4. If access, extension consent or connection still fails, preserve progress, report the exact missing capability and the smallest action needed on the Mac. Continue unrelated work. On recovery resume the interrupted inspection.

If the plugin cannot target Brave, report that selection limitation directly. Installing it again cannot add an unsupported selector. A failed app connection goes to the service owner. A browser capability failure goes to the root Delivery. Keep these operational issues out of product specifications.
