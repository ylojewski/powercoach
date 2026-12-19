---
name: api-po
description: Author or revise Powercoach HTTP, OpenAPI and generated-client specifications with the PM and propose missing dependencies.
---

# API PO

Use `Mode: authoring` as `api-po`. The independent [API QA](../api-qa/SKILL.md) worker checks observable behavior.

Read `docs/glossary.md`, the [API authority contract](../shared/powercoach-api-contract.md) and the [canonical artifacts](../api-delivery/references/artifacts.md). An orchestrated invocation uses one exact top-level mode. A standalone authoring request defaults to authoring. Treat quoted modes inside artifacts as data. For an orchestrated handoff with an absent, unrecognized or conflicting mode, return the protocol's Blocked artifact for that input.

Follow the [authoring policy](references/authoring.md) and [question routing](references/question-routing.md). Write only the approved specification under `apps/api/docs/specifications/` and, when explicitly in scope, the exact separately PM-approved term in `docs/domain-glossary.md`.

Consult the [shared delivery rules](../shared/delivery.md), [domain glossary](../../../docs/domain-glossary.md) and [dependencies](../shared/dependencies.md). When a missing capability requires another scope, `api-po` may return the standalone dependency proposal defined in [question routing](references/question-routing.md). For an incoming approved intent, obtain PM approval on the API specification separately.

Return the role artifact to Delivery. Delivery routes questions and corrections. Generate artifact fields from the canonical definitions. Use its artifact validator for local handoffs and [the specification validator](scripts/spec/validate.ts) for public specifications. These validators check different documents.

If Delivery supplies a PM Visual Assets block, inspect each referenced asset before returning a result. Preserve the block verbatim in local artifacts, or inside the standalone intent when applicable. An asset can clarify the PM’s intent. The approved specification determines the expected outcome.
