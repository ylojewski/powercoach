---
name: ui-inspect
description: Prepare a fresh controlled Storybook tab at http://localhost:6006 with CDP in the caller’s Brave session for rendered inspection.
---

# Inspect Storybook

Follow the [shared Brave procedure](../shared/chrome-target-preparation.md) in the caller’s worker, starting with [`$brave-connect` in session mode](../brave-connect/SKILL.md#session). Prepare only `http://localhost:6006`. Return `storybookTab` and `storybookCdp` locally for inspection and cleanup by the caller.
