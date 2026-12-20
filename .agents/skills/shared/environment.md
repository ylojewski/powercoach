# Local delivery environment

Before dispatching the PO for **every new root intent**, the **root Delivery** prepares the Mac once for the whole chain. This applies to Manager, UI, API and DB, including requests from an iPad. Standalone advice outside delivery does not start an intent.

Record the root process, terminal reference, service readiness and Brave access in the existing delivery checkpoint. Nested deliveries, corrections and resumed work inherit these results. Only the root handles an observed outage or retries a failed step on recovery. Keep environment details out of specifications and role artifacts.

## Services

Follow [service startup and reuse](services.md) to ensure the checkout's root `pnpm dev` is running and ready. DB Delivery owns [local schema and demo data](../db-delivery/references/local-development.md) after isolated QA.

## Browser capability

Prepare **Brave on the Mac** through the ChatGPT browser extension for the whole chain. The Codex plugin is named `chrome@openai-bundled`.

1. Inspect `codex plugin list --marketplace openai-bundled --json` for that exact ID, installation and enabled state. If missing, disabled or incomplete, use `codex plugin add chrome@openai-bundled --json` once when available and authorized, then check the result. Respect host policy and any required consent. Never uninstall, change profiles or edit permissions to force access.
2. Verify the active session exposes `$chrome:control-chrome` and its required tool. Refresh session capabilities after activation where supported. Never reinstall a healthy plugin to repair a session.
3. Before product work, dispatch **one** isolated worker without conversation history under the same permissions as the upcoming roles. Ask it to run only the [Brave connection check](chrome-target-preparation.md#connection-check) through `manager-inspect` or `ui-inspect`. This checks access from a child session without opening the product or running QA. Only workers performing actual inspections connect again in their own sessions.

## Failure and recovery

If a prerequisite fails, including unavailable or ambiguous Brave selection, missing worker access, extension consent or connection failure after the permitted activation attempt, **immediately return `Blocked` for the whole intent**. Include the failed step, target, precise reason and recovery condition. Do not dispatch the PO or continue independent work. If an active worker later loses access, return that blocker to the root immediately. Preserve completed steps and resume at the failed step once the missing capability is restored.
