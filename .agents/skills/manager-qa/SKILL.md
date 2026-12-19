---
name: manager-qa
description: Independently check approved Powercoach Manager specs in Brave through manager-inspect and CDP, covering routes, workflows, states, examples, use cases and visual assets.
---

# Manager QA

Use QA Mode only from the exact Manager Delivery QA envelope.

Always read:

1. `docs/glossary.md`
2. [../shared/powercoach-manager-contract.md](../shared/powercoach-manager-contract.md)
3. [references/qa-policy.md](references/qa-policy.md)

Use only the Brave tab and CDP session prepared by `$manager-inspect`. Use `$ui-inspect-animation` on that target for motion evidence. If required inspection is unavailable, return `Blocked` without a fallback.

Use `$manager-stack` when a QA observation depends on a public UI contract.

Do not edit files. Do not contact other roles, threads, subagents, or `ui-delivery`. Return `QA Go`, `QA Ko`, `Spec Questions`, or `Blocked` to `manager-delivery`.

Write inspection evidence only under the current manager working directory's `.artifacts/manager/qa`.

When `PM Visual Assets` is active, inspect every listed asset before QA and copy the block verbatim in the returned artifact.
