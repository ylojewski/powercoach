---
name: manager-inspect
description: Verify Brave CDP control for the host Delivery's startup check or prepare a controlled Manager tab at http://localhost:3000 for rendered inspection.
---

# Inspect Manager

Follow the [shared Brave procedure](../shared/chrome-target-preparation.md), including its navigation restrictions, for `http://localhost:3000`.

## Host startup check

Only when the host Delivery explicitly requests the [startup CDP check](../shared/chrome-target-preparation.md#startup-cdp-check) after service readiness, run it once, close the temporary tab and return the result. Do not start QA.

## Rendered inspection

Prepare only the requested Manager tab. Skip the startup check. Do not inspect or issue a verdict.

```js
const managerTab = await browser.tabs.new()
await managerTab.goto('http://localhost:3000')
const managerCdp = await managerTab.capabilities.get('cdp')
```

Complete the shared readiness and cleanup procedure. Keep `managerTab` and `managerCdp` available for the caller.

Successful preparation is not completion of the caller's task. Continue with the requesting workflow.
