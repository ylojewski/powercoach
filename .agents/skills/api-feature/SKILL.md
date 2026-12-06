---
name: api-feature
description: Provide technical or PM advice on Powercoach API contracts, or implement an approved HTTP, OpenAPI, repository, or generated RTK client change from its executable tests.
---

# API Feature

Read the repository glossary, the [API delivery contract](../shared/powercoach-api-contract.md), and the [API stack](../api-stack/SKILL.md). Use the [current contract](../api-stack/references/current-contract.md) when a question depends on shipped behavior. Read the relevant [artifact model](../api-delivery/references/artifacts.md) before returning a delivery artifact.

Inspect every listed item in an active `PM Visual Assets` block before giving advice, implementing or reporting a blocker. In a delivery artifact, including `Blocked`, copy that block verbatim before the ticket when present.

Honor the top-level mode. `technical-advice` runs as `api-dev-advice`, `pm-advice` as `api-dev-pm-advice`, and `implementation` as `api-dev`. Outside delivery, a formal technical question selects technical advice. A PM asking for feasibility, alternatives, or an explanation selects PM advice. Implementation requires the implementation inputs below. Return results to the caller. Delivery owns routing and independent review and QA.

## Technical advice

Require exactly one complete `Technical Question For api-dev` with one `TQ-*`. Return `Blocked` for several questions with different IDs or an incomplete question. A numbered list inside one valid question can have multiple answers.

Work read-only. Answer the public feasibility question using the spec, the actual route or emitted OpenAPI, published client surface, and relevant stack references. For example, identify which changes affect a caller's URL, argument type, cache entry, or migration window. Explain alternatives with their observed consequences. Leave product defaults, rollout decisions, and ambiguous behavior to the PM. Return `Technical Specification Advice` with the original ID in `Responds to`.

## PM advice

Answer free-form PM questions directly in concise prose. A technical-question envelope is optional here. Describe the present contract, feasible choices, and remaining product decisions. Identify what was observed in code, tests, or built artifacts. If production state matters, identify the evidence for that environment. Limit asset commentary to relevant factual observations.

Advice is read-only except for the exact `intent` export command. For that command, follow the [PM intent export](references/pm-intent.md). Delivery artifacts and tickets belong to their designated stages.

## Implementation

Require `Test Ready` and its complete `Spec Revision Ticket`. For a review correction, also require the complete matching `Review Ko` projection for every received `CR-*`. For a QA correction, require the complete triggering `QA Ko` and correction test state. An accepted spec correction travels through updated approved spec, ticket and test state. Retain the applicable `CR-*`, `QA-*` and accepted `SQ-*` IDs.

Read and validate the approved spec, then read the public tests named in the artifact and each received finding. Use the repository spec validator at `.agents/skills/api-specifications/scripts/spec/validate.ts`. A path such as `apps/api/docs/specifications/v1/coach/roster.md` identifies an HTTP feature. A path such as `apps/api/docs/specifications/transverse/react-generation.md` can authorize a cross-cutting change. The spec defines behavior and the ticket defines the edit boundary. Follow the [implementation checks](references/implementation.md) for the surfaces affected.

Implement source, required exports, generated outputs and focused internal tests in scope. Public acceptance assertions belong to `api-tdd`. If making them green requires a public-test correction, product decision, or change outside the active ticket, return `Blocked` with the concrete conflict. Route consumer migrations through their own authorized work. Preserve unrelated work in the same checkout.

For an explicitly authorized `Linked SR Batch`, apply and verify the combined work atomically. Return one `Implementation Ready` per spec path and matching ticket after the full batch passes. Carry the original ticket verbatim and the active asset block in the canonical position. Keep the revision ID outside `Addresses`.
