---
name: manager-inspect
description: Prepare a fresh controlled Manager tab at http://localhost:3000 with CDP in the caller’s Brave session for rendered inspection.
---

# Inspect Manager

Follow the [shared Brave procedure](../shared/chrome-target-preparation.md) in the caller’s worker, starting with [`$brave-connect` in session mode](../brave-connect/SKILL.md#session). Prepare only `http://localhost:3000`. Return `managerTab` and `managerCdp` locally for inspection and cleanup by the caller.
