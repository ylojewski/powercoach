---
name: brave-connect
description: Connect to Brave on the Mac for Powercoach. Run the host’s single startup probe or connect locally for a Manager or Storybook inspection.
---

# Brave Connect

Use the caller’s mode. Follow the [navigation rules](../shared/chrome-target-preparation.md#navigation) in both modes. Never enumerate or access personal tabs.

## Connect in this session

Use the active `$chrome:control-chrome` setup and tools. Resolve the installed plugin root dynamically. Connect before opening a controlled tab.

Reuse a verified Brave connection in this session. In a fresh session initialize the browser runtime, select Brave explicitly and immediately read the complete documentation.

```js
const browser = await agent.browsers.get("brave")
nodeRepl.write(await browser.documentation())
```

A closed tab does not invalidate the browser connection. Keep browser, tab and CDP bindings local. Never transfer them between agents or require an earlier worker to remain active.

## Startup

Only the isolated worker dispatched by [`$delivery`](../delivery/SKILL.md) after [service readiness](../shared/environment.md#2-wait-for-services) runs `Mode: startup`. One probe covers the entire delivery chain.

1. Connect locally. [Prepare one temporary target](../shared/chrome-target-preparation.md#prepare-one-target) at `http://localhost:3000`.
2. Send `Runtime.evaluate` with `expression: "6 * 7"` and `returnByValue: true`. Require the number `42` with no exception.
3. Close the temporary tab in `finally`, including on failure. Report the verified origin, numeric result and successful closure to the host. Stop without collecting QA evidence or issuing a verdict.

## Session

Use `session` within [manager-inspect](../manager-inspect/SKILL.md) or [ui-inspect](../ui-inspect/SKILL.md). Keep the current worker, envelope and role mode.

Connect locally and return control to the target skill with `browser` available. That skill opens the fresh inspection tab and prepares CDP. Skip the startup probe, even in a new or resumed worker with no local bindings.

## Failure

On a denied connection, failed command, unexpected result or failed cleanup, follow the [shared failure procedure](../shared/chrome-target-preparation.md#prepare-one-target). Never change browsers, ports or permissions to force access.
