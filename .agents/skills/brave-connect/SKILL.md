---
name: brave-connect
description: Connect to Brave on the Mac for Powercoach. Use startup mode for the host Delivery’s one CDP check, or session mode inside a Manager or Storybook inspection worker before opening a fresh tab.
---

# Brave Connect

Choose the mode from the caller. The startup worker and the inspecting worker can be different agents. Each connects in its own session. Follow the [navigation rules](../shared/chrome-target-preparation.md#navigation) in both modes. Never enumerate or access personal tabs.

## Connect in this session

Use the active `$chrome:control-chrome` setup and tool rules. Resolve the installed plugin root dynamically. Connecting to the extension **before opening a controlled tab** is the first step for an authorized inspection, including in a new QA worker.

Reuse a verified Brave connection in this session. In a fresh session initialize the browser runtime, select Brave explicitly and immediately read the complete documentation.

```js
const browser = await agent.browsers.get("brave")
nodeRepl.write(await browser.documentation())
```

A closed tab does not invalidate the browser connection. Keep browser, tab and CDP bindings local. Never transfer them between agents or require an earlier worker to remain active.

## Startup

Only the isolated worker dispatched by the host after [service readiness](../shared/environment.md) runs `Mode: startup`.

1. Connect locally. [Prepare one temporary target](../shared/chrome-target-preparation.md#prepare-one-target) at `http://localhost:3000`.
2. Send `Runtime.evaluate` with `expression: "6 * 7"` and `returnByValue: true`. Require the number `42` with no exception.
3. Close the temporary tab in `finally`, including on failure. Report the verified origin, numeric result and successful closure to the host. Stop without collecting QA evidence or issuing a verdict.

## Session

Use `session` within [manager-inspect](../manager-inspect/SKILL.md) or [ui-inspect](../ui-inspect/SKILL.md). This is a local preparation step within the current role. Keep the calling envelope and its mode unchanged. No additional worker is needed.

Connect locally and return control to the target skill with `browser` available. That skill opens the fresh inspection tab and prepares CDP. Skip the startup probe, even in a new or resumed worker with no local bindings.

## Failure

On a denied connection, failed command, unexpected result or failed cleanup, report [Blocked](../shared/powercoach-ui-contract.md#shared-blocker) through the caller to the host. Identify the mode, failing step, target, reason and recovery condition. Follow [host recovery](../shared/environment.md#failure-and-recovery). Never change browsers, ports or permissions to force access.
