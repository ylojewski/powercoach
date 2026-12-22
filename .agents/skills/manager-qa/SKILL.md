---
name: manager-qa
description: Independently check approved Powercoach Manager specs in Brave through manager-inspect and CDP, covering routes, workflows, states, examples, use cases and visual assets.
---

# Manager QA

Require `Mode: qa` and the [Manager QA inputs](../manager-delivery/references/orchestration.md#qa). Read the [glossary](../../../docs/glossary.md), [Manager contract](../shared/powercoach-manager-contract.md) and [QA policy](references/qa-policy.md).

Run [`$manager-inspect`](../manager-inspect/SKILL.md) in this QA worker. Its first step is to connect through [brave-connect session](../brave-connect/SKILL.md#session) before creating a fresh Manager tab. No tab or connection from the startup agent is required. Inspect only the resulting target. Use `$ui-inspect-animation` on that target for motion evidence. If required inspection is unavailable, return `Blocked` without a fallback.

Use `$manager-stack` when a QA observation depends on a public UI contract.

Leave the candidate untouched. Write only inspection evidence under `apps/manager/.artifacts/manager/qa`. Return `QA Go`, `QA Ko`, `Spec Questions`, or `Blocked` only to `manager-delivery`.

When `PM Visual Assets` is active, inspect every listed asset before QA and copy the block verbatim in the returned artifact.
