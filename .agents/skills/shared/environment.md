# Local delivery environment

For each new root intent, the **host (root) Delivery** prepares the Mac once for the entire Manager, UI, API or DB chain, including requests from an iPad. Complete each step before starting the next. Standalone advice outside delivery does not start an intent.

## 1. Wait for services

Follow [service startup and reuse](services.md). Confirm the checkout's root `pnpm dev` and all readiness checks, including the database through the API and Manager proxy. Leave the launch running. Do not start browser preparation while services are starting or rebuilding. DB Delivery owns [local schema and demo data](../db-delivery/references/local-development.md) after isolated QA.

## 2. Verify Brave control

Only after step 1 succeeds, prepare **Brave on the Mac** through the ChatGPT browser extension. The Codex plugin is named `chrome@openai-bundled`.

1. Inspect `codex plugin list --marketplace openai-bundled --json` for that exact ID, installation and enabled state. If missing, disabled or incomplete, use `codex plugin add chrome@openai-bundled --json` once when available and authorized, then check the result. Respect host policy and any required consent. Never uninstall, change profiles or edit permissions to force access.
2. Verify the active session exposes `$chrome:control-chrome` and its required tool. Refresh session capabilities after activation where supported. Never reinstall a healthy plugin to repair a session.
3. Dispatch **one** isolated worker without conversation history (`fork_turns="none"`) under the same permissions as the upcoming roles. Request only [brave-connect startup](../brave-connect/SKILL.md#startup) with `$brave-connect` and `Mode: startup` on separate lines, regardless of the owning area. This environment check is outside product role envelopes and validators. Send no PM intent or assets.

Wait for the worker to confirm the expected CDP result on `http://localhost:3000` and closure of its temporary tab. Never run a second probe on Storybook.

## 3. Record and share readiness

Save the root PID, terminal reference, service results, Brave origin, CDP result and tab cleanup in the existing delivery checkpoint. Only then dispatch product work. Pass readiness to each supplier Delivery as coordination context, outside the verbatim PM intent, specifications and role artifacts. Share only the result of the Brave check. The startup worker can finish immediately.

Nested deliveries, all other agents, corrections, rework and resumed passes **must not repeat either startup check**. For a real inspection, the worker uses [brave-connect session](../brave-connect/SKILL.md#session) through the target skill, even if a different agent ran startup. Connecting in a fresh session requires no existing tab and no second probe.

## Failure and recovery

On failure at any step, **immediately return `Blocked` for the whole intent** with the step, target, precise reason and recovery condition. Do not advance or continue independent work. Report any subsequent loss of service or browser access to the host immediately.

Only the host may repeat the affected check after an observed failure. Preserve successful results in the checkpoint. For example, if Brave loses access during QA, recover only Brave, update the checkpoint and resume that QA pass. A product finding, worker replacement or PM pause alone never triggers an environment check.
