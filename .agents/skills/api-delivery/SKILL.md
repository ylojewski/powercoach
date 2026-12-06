---
name: api-delivery
description: Orchestrate Powercoach API delivery from a PM intent through a versioned or transverse specification, public tests, implementation, independent source review and runtime QA across apps/api and packages/data.
---

# API Delivery

Use this role when Yann requests delivery of an API contract or a correction in a delivery already underway. Read `docs/glossary.md`, the [shared API contract](../shared/powercoach-api-contract.md), the [orchestration rules](references/orchestration.md) and the [artifact formats](references/artifacts.md). The [API stack](../api-stack/SKILL.md) provides project evidence to the workers.

Delivery owns routing, the validated artifacts and the final status. Assign each worker its skill, exact top-level mode and complete input. Keep the spec author, technical adviser, implementer, reviewer and QA in their own contexts. Reuse each worker across corrections. All role-to-role communication runs through Delivery.

Validate the outgoing envelope and the returning exchange using the repository’s Node version. Read from stdin. In a linked batch supply `--tickets` with the active references. The exchange contains the exact envelope, a line `BEGIN ROLE RESULT`, and the complete unmodified result.

~~~sh
node .agents/skills/api-delivery/scripts/artifact/validate.ts --role api-qa --stage qa --envelope
node .agents/skills/api-delivery/scripts/artifact/validate.ts --role api-qa --stage qa --exchange
~~~

Send terse state updates for dispatch, queued work, validated receipts and required PM decisions. Use `Delivery Result` for the final outcome. A PM-directed artifact goes verbatim to its named worker. Delivery does not generate application code, run independent QA on behalf of a worker or publish externally.

