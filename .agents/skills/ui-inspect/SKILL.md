---
name: ui-inspect
description: Open a new controlled tab for the running Powercoach Storybook at http://localhost:6006 in Brave via the browser extension and initialize its CDP capability for a calling inspection workflow.
---

# Inspect Storybook

Follow the [shared Brave procedure](../shared/chrome-target-preparation.md), including its navigation restrictions, for `http://localhost:6006`. Prepare only the requested Storybook tab. Never run the host's startup check. Do not inspect or issue a verdict.

```js
const storybookTab = await browser.tabs.new()
await storybookTab.goto('http://localhost:6006')
const storybookCdp = await storybookTab.capabilities.get('cdp')
```

Complete the shared readiness and cleanup procedure. Keep `storybookTab` and `storybookCdp` available for the caller.

Successful preparation is not completion of the caller's task. Continue with the requesting workflow.
