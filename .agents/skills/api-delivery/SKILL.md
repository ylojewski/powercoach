---
name: api-delivery
description: Orchestrate Powercoach API delivery from a PM intent through a versioned or transverse specification, test-first development, feedback, implementation, independent source review and runtime QA across apps/api and packages/data-react. Route approved cross-scope dependencies.
---

# API Delivery

Use this role when Yann requests delivery of an API contract or a correction in a delivery already underway. Read `docs/glossary.md`, the [shared API contract](../shared/powercoach-api-contract.md), the [orchestration rules](references/orchestration.md) and the [artifact formats](references/artifacts.md). The [API stack](../api-stack/SKILL.md) provides project evidence to the workers.

As host, complete the [startup sequence](../shared/environment.md) once per root intent before product dispatch. Confirm `pnpm dev` readiness first, then Brave CDP. Return `Blocked` immediately on failure. For nested deliveries, corrections and resumes, reuse the host checkpoint without repeating either check.

After final QA Go, complete the [build, version approval and changeset](../shared/delivery.md#after-final-qa-go) as root or supplier before reporting success. Use the [shared delivery rules](../shared/delivery.md) and [dependency protocol](../shared/dependencies.md) for a request from another scope or a required external capability. Only an API PO's standalone `Dependency Intent` goes to the shared checker instead of the API exchange validator. Keep the interrupted local state. Follow [request and supply](references/orchestration.md#request-and-supply) before continuing.

Delivery owns routing, the validated artifacts and the final status. Start workers without inherited conversation. Give each its skill, exact top-level mode and complete authorized input. Keep the spec author, technical adviser, TDD worker, implementer, reviewer and QA in their own contexts. Reuse each worker across corrections. All role-to-role communication runs through Delivery.

Require TDD impact analysis and execution evidence across all affected layers before Dev. Each TDD and Dev pass needs its own private `--snapshot`, reused at receipt. Protect the generic suites during TDD and all tests during Dev. Reject violations before advancing. Route `Test Feedback` to TDD first. Supply the latest Test Ready, Implementation Ready, integrity results and feedback history for every source review. Follow the [integrity and feedback procedure](references/orchestration.md#test-integrity-and-feedback).

For each local artifact validate the outgoing envelope and the returning exchange using the repository’s Node version. Read from stdin. In a linked batch supply `--tickets` with the active references. The exchange contains the exact envelope, a line `BEGIN ROLE RESULT`, and the complete unmodified result.

~~~sh
node .agents/skills/api-delivery/scripts/artifact/validate.ts --role api-qa --stage qa --envelope
node .agents/skills/api-delivery/scripts/artifact/validate.ts --role api-qa --stage qa --exchange
~~~

Send terse state updates for dispatch, queued work, validated receipts and required PM decisions. Use `Delivery Result` for the final outcome. A PM-directed artifact goes verbatim to its named worker. Delivery does not generate application code, run independent QA on behalf of a worker or publish externally.
