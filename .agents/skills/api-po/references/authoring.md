# Public contract authoring

## Establish the decision

Identify the affected feature, version, consumers and requested observable change. Use [approved domain terms](../../../../docs/domain-glossary.md) for relationships or actor permissions. Route an unresolved meaning to the PM before treating it as shared. When an entry is in scope, record only the exact separately approved wording using the glossary’s format. Keep the glossary decision separate from the specification ticket. For a provider request preserve the requesting scope’s approved need and acceptance evidence. Read the current approved spec when revising one and any public specs it references. Compare the relevant published operations, response examples and generated package exports. Use public artifacts, rather than reading server implementation, tests, generated implementation or manager source to infer what the spec should say. The approved contract and the PM's explicit decision own behavior. The published artifacts describe the baseline and expose discrepancies for clarification. An implementation detail, existing test or imagined use case cannot supply a missing product decision.

For an incoming dependency, translate the approved need into API decisions about callers, operations, data visibility, errors and client behavior. Use permitted context to understand the consumer. Leave screen behavior and persistence design to their owners. Reuse settled decisions and delivered guarantees. Ask only about remaining API choices through [question routing](question-routing.md). Preserve unrelated approved behavior. Keep the HTTP path version, the API package version published as OpenAPI `info.version` and the editorial specification revision distinct.

## Write for a consumer

A versioned feature belongs under `apps/api/docs/specifications/vN/<feature-path>.md`, for example `v1/coach/roster.md`. A genuinely cross-cutting consumer contract belongs under `transverse/<topic>.md`, for example `transverse/react-generation.md`. These paths illustrate future specs. For a versioned feature, the path through the filename stem identifies its public URL subtree. Its Public Contract must identify at least one operation there and may also describe other operations during coexistence. For example, a spec named `v1/exercises.md` can cover `GET /v1/exercises/code`. Pick one bounded contract per file. Use lowercase kebab-case path segments and a plain-language H1.

The file begins with exactly two metadata fields:

```yaml
---
revision: 1
date: 2026-07-02
---
```

Follow the [French specification rules](../../shared/delivery.md#specification-language). Use these four sections in order.

1. `## Overview` identifies who consumes the capability, what outcome they need and where its scope ends.
2. `## Public Contract` defines the operation or exported surface. For HTTP, name its method and exact versioned path, including a significant trailing slash. Describe relevant parameters and wire types, required and optional inputs, omission versus null, success status and payload, and agreed errors. State ordering, scope, effects, idempotency, privacy or dependency on existing records when those affect the outcome. Include the OpenAPI path/operation ID or public client import, generated signature and consumer action when the change affects those surfaces. For a transverse specification, describe the artifact/package, inputs, outputs and consumer-observable guarantees directly.
3. `## Examples` contains headings such as `### EX-001 - Lire l’organisation par défaut`. Each example has `Context:`, a concrete consumer action or request, `Expected behavior:` and one `Covers: UC-001, UC-002` line. Use reproducible requests, wire payloads, or public package calls appropriate to the target. For a status-only response, give its status and the expected empty body. With a generated consumer, show observable results of the public import or dispatch. Keep credentials and production data out of examples.
4. `## Use Cases` contains headings such as `### UC-001 - Identifier l’organisation par défaut`. Each case states `Given` the starting condition, `When` the consumer acts and `Then` the observable outcome, on separate lines. Each UC has at least one covering example. Retain the identities of existing examples and cases across revisions. Append new IDs in increasing order.

Use `@powercoach/data-react/rtk` for the current client and `@powercoach/api/openapi.json` for the document. Historical imports in experimental examples are not evidence of present exports. Keep those examples unchanged outside an approved revision.

A feature spec may describe its public client operation. Keep generic client guarantees in transverse scope. The [React test boundaries](../../shared/powercoach-api-contract.md#react-test-boundaries) apply to both kinds of ticket.

For a proposed breaking change, identify the affected request/response behavior and released consumers. Ask for the intended coexistence, migration or retirement outcome where it matters. Cover the previous and proposed contracts during any approved overlap. Avoid inventing a second path, release policy, traffic switch or sunset date. When a resource moves between features, compare the response header `x-feature-name` and the published OpenAPI tag as well as the URL, payload and operation ID. A folder rename that preserves these surfaces is an internal change.

If an operation accepts writes, specify who can change which fields, server-owned values, unknown keys, omission, null, defaults, and observable failure and persistence semantics when applicable. Recheck new model fields for consumer visibility and scope. Define public formats, bounds and enumerated values from approved behavior. An upstream schema alone cannot confer read or write rights.

For an operation that uses a shared versioned model, describe its local response envelope and the shared model's public fields, nullability and formats. Keep collection behavior with the operation that returns the collection. Document feature ownership through observable headers and OpenAPI tags when relevant. Source filenames, TypeBox registration and plugin placement belong to the architecture contract.

Use fixtures and realistic public shapes; business email fields can be public data. Keep SQL, Fastify internals, source imports, test instructions, delivery tickets and review findings outside consumer documentation. Describing an internal migration does not justify a spec revision unless consumers can observe a change.

## Approval and revision

For a new spec propose revision 1. For a changed approved contract propose current revision plus one. Use the ISO calendar date of the PM's approval. If an existing document lacks reliable baseline metadata, report that specific blocker. Avoid resetting or guessing its revision. On a correction, read the complete accepted Spec Questions and their verbatim PM decisions.

Ask for explicit approval of the full bounded behavior and revision. In delivery, include both and the planned ticket scope in a final Product Questions item. An explicit go for that exact content authorizes the write. A prior approval for the same scope remains valid. Once approved, write the file and run the validator from the repository root using the [repository toolchain](../../shared/delivery.md#toolchain).

```sh
node .agents/skills/api-po/scripts/spec/validate.ts apps/api/docs/specifications/v1/coach/roster.md
```

Use the actual approved path. If validation fails, fix the spec's structure and rerun it. The validator checks frontmatter, path, contract structure and traceability. The author still verifies the substance against the PM's decisions.

In delivery, return Specification Ready with the matching Spec Revision Ticket defined in the [artifact reference](../../api-delivery/references/artifacts.md). Keep the ticket outside the spec. Its scope states the exact approved public behavior and cites the final lines for each point. Preserve accepted SQ IDs in Addresses. A new approved revision gets a new ticket. For [linked work](../../api-delivery/references/orchestration.md#linked-work-validation-and-recovery), obtain approval for each initial spec separately and preserve any existing batch on amendment.
