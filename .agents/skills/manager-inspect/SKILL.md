---
name: manager-inspect
description: Open a new controlled tab for the running Powercoach manager at http://localhost:3000 in Brave via the browser extension and initialize its CDP capability for a calling inspection workflow.
---

# Inspect Manager

For the root Delivery's startup check, follow only the [Brave connection check](../shared/chrome-target-preparation.md#connection-check) and return before opening a tab.

For rendered work, prepare the manager target only. Do not inspect or issue a verdict.

Follow [Brave target preparation](../shared/chrome-target-preparation.md) for `http://localhost:3000`. Use a new controlled tab for this pass.

```js
const managerTab = await browser.tabs.new()
await managerTab.goto('http://localhost:3000')
const managerCdp = await managerTab.capabilities.get('cdp')
```

Complete the shared readiness and cleanup procedure. Keep `managerTab` and `managerCdp` available for the caller.

Successful preparation is not completion of the caller's task. Continue with the requesting workflow.
