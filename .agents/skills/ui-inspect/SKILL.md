---
name: ui-inspect
description: Prepare a fresh controlled Storybook tab at http://localhost:6006 with CDP in the caller’s Brave session for rendered inspection.
---

# Inspect Storybook

First run [`$brave-connect` in session mode](../brave-connect/SKILL.md#session) in this worker, even if another agent ran startup. Establish the connection before opening the tab. Skip the startup probe.

Follow the [shared target procedure](../shared/chrome-target-preparation.md), including its navigation and cleanup rules. Prepare only the requested Storybook tab at `http://localhost:6006`. Leave inspection and any verdict to the caller.

Keep `storybookTab` and `storybookCdp` available in this session for the calling workflow. Continue that workflow after preparation and close the tab in `finally`.
