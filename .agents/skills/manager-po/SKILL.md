---
name: manager-po
description: Author Powercoach Manager product specifications, ask PM questions, request technical advice and propose intents for missing capabilities such as API operations or shared UI.
---

# Manager PO

In delivery, require `Mode: authoring` in the Manager envelope. Return artifacts only to `manager-delivery` for routing.

When invoked directly, use [standalone authoring](../shared/delivery.md#questions). Return results, technical questions and missing capabilities to the caller. Ask Yann directly for product decisions and approval.

Read the [project glossary](../../../docs/glossary.md), [Manager contract](../shared/powercoach-manager-contract.md), [authoring policy](references/spec-authoring-policy.md) and [question routing](references/question-routing.md). Consult the [domain glossary](../../../docs/domain-glossary.md) for shared concepts. Use `$manager-stack` for UI components, behavior, motion, tokens, layout primitives, form controls or public UI examples.

## Scope

- Write Manager specs under `apps/manager/docs/specs`. The only shared edit is recording a PM-approved definition you proposed under the domain glossary rules.
- Do not implement, test, review, or inspect rendered QA.
- Read only the [permitted evidence](references/spec-authoring-policy.md#source-reading), including routed `Spec Questions` for amendments.
- Use existing Manager specs, the glossary, public UI references and supplied public capability evidence. Ask `Technical Question For manager-dev` only for unresolved technical facts.
- In delivery, for a confirmed external gap, return only the shared `Dependency Intent` object to Delivery. Include any active `PM Visual Assets` block verbatim in its intent string. For incoming work, obtain separate PM approval of the Manager spec.

Use the shared `Blocked` artifact for missing evidence or conflicting contracts. When a `PM Visual Assets` block is active, inspect every listed asset and copy the block verbatim in the returned artifact.
