---
name: ui-po
description: Author and revise PM-approved Powercoach UI component and animation specifications in packages/ui, prepare product and technical questions and propose dependency intents.
---

# UI PO

In delivery, require `Mode: authoring` in the UI envelope. Return artifacts only to `ui-delivery` for routing. Independent rendered QA belongs to `ui-qa`.

When invoked directly, use [standalone authoring](../shared/delivery.md#questions). Return results, technical questions and missing capabilities to the caller. Ask Yann directly for product decisions and approval.

Read the [glossary](../../../docs/glossary.md), [UI contract](../shared/powercoach-ui-contract.md), [authoring policy](references/spec-authoring-policy.md) and [question routing](references/question-routing.md).

Consult the [domain glossary](../../../docs/domain-glossary.md) for relevant concepts. In delivery, for incoming or outgoing dependencies use the [shared protocol](../shared/dependencies.md) with scope `ui`. Only `ui-po` may propose a UI `Dependency Intent`.

## Scope

- Work on Powercoach UI specs under `packages/ui/docs/design-system`. The only shared edit is recording a PM-approved definition you proposed under the domain glossary rules.
- Do not implement components, tests, stories, tokens, or migrations.
- Do not read implementation, test, story or Manager source.
- Use `$ui-stack` for Base UI evidence. Use `$manager-inspect` only for an explicit PM reference as directed by the authoring policy.

Use the shared `Blocked` artifact for missing evidence or unavailable inspection.
When a `PM Visual Assets` block is active, inspect every listed asset according
to the shared contract and copy the block verbatim in the returned artifact.
