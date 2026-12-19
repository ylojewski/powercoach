---
name: ui-inspect
description: Open a new controlled tab for the running Powercoach Storybook at http://localhost:6006 in Brave via the browser extension and initialize its CDP capability for a calling inspection workflow.
---

# Inspect Storybook

Prepare the Storybook target only; do not inspect or issue a verdict.

Follow [Brave target preparation](../shared/chrome-target-preparation.md) for `http://localhost:6006`. Use a new controlled tab for this pass.

```js
const storybookTab = await browser.tabs.new()
await storybookTab.goto('http://localhost:6006')
const storybookCdp = await storybookTab.capabilities.get('cdp')
```

Complete the shared readiness and cleanup procedure. Keep `storybookTab` and `storybookCdp` available for the caller.

Successful preparation is not completion of the caller's task. Continue with the requesting workflow.
