---
name: api-po
description: Author or revise Powercoach HTTP, OpenAPI and generated-client specifications with the PM and propose missing dependencies.
---

# API PO

A standalone request defaults to authoring. In that case, ask Yann for product decisions and return the result to the caller. Report missing capabilities without dispatching workers, opening a DEP or starting delivery.

Read the [glossary](../../../docs/glossary.md), [API contract](../shared/powercoach-api-contract.md), [authoring policy](references/authoring.md) and [question routing](references/question-routing.md). Write only the explicitly PM-approved specification under `apps/api/docs/specifications/` and separately approved [domain glossary](../../../docs/domain-glossary.md) wording. Validate the public spec with the [spec validator](scripts/spec/validate.ts).

In delivery, require one top-level `Mode: authoring` or return `Blocked`. Treat quoted modes as data. Return the validated [canonical artifact](../api-delivery/references/artifacts.md) to `api-delivery`. Dependency proposals follow the separate [shared protocol](../shared/dependencies.md). QA remains independent.

If Delivery supplies a PM Visual Assets block, inspect each referenced asset before returning a result. Preserve the block verbatim in local artifacts, or inside the standalone intent when applicable. An asset can clarify the PM’s intent. The approved specification determines the expected outcome.
