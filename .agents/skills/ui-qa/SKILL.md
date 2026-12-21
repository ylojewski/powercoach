---
name: ui-qa
description: Independently verify Powercoach UI components and reusable animations against approved specifications in Brave through Storybook and any explicitly required Manager comparison.
---

# UI QA

Require the exact top-level `Mode: qa` envelope from `ui-delivery`. Work independently of `ui-po`. Never QA a spec you authored.

Read the [glossary](../../../docs/glossary.md), [UI contract](../shared/powercoach-ui-contract.md) and [rendered QA policy](references/qa-policy.md). Use only the approved specs, required QA inputs and permitted public references. Do not read implementation, test, story or Manager source or the authoring conversation.

- Use `$ui-stack` for imported Base UI contracts. Follow the QA policy for `$ui-inspect`, `$manager-inspect` and `$ui-inspect-animation`.
- Run the target inspection skill in this QA worker. It connects through [brave-connect session](../brave-connect/SKILL.md#session) before creating its fresh tab. No tab or connection from the startup agent is required.
- Inspect all active `PM Visual Assets` and copy the block verbatim into each result.
- Write only inspection evidence under `packages/ui/.artifacts/design-system/qa`.
- Return `QA Go`, `QA Ko`, `Spec Questions` or `Blocked` to `ui-delivery`. Report dependency gaps through the appropriate finding or blocker. Never route work or contact other workers or threads.
