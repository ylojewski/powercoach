---
name: api-stack
description: Look up installed Fastify, TypeBox, Drizzle and RTK Query behavior and the current Powercoach HTTP to React contract when an API decision, review or QA probe depends on it.
---

# Powercoach API technical reference

Use this as a reference within the role already assigned. It produces technical evidence and has no delivery queue or verdict. Read the [shared API contract](../shared/powercoach-api-contract.md) for architectural decisions and the [current contract and decision record](references/current-contract.md) for concrete operations and past alternatives.

## Find the right evidence

Run lookups from the repository root. Read only the rows relevant to the question. Use the actual installed package version or lockfile for version-specific statements. Package manifest ranges describe accepted versions. An installed declaration answers what TypeScript accepts; a runtime probe answers what Fastify or RTK actually does.

| Question | First-party evidence available locally |
|---|---|
| How are features and technical plugins mounted? Which scope supplies a route's name and decorators? | The installed Fastify and fastify-plugin types and hook documentation describe the library behavior. For Powercoach, exercise the [feature registration tests](../../../apps/api/src/core/definitions/feature.test.ts) and [technical plugin tests](../../../apps/api/src/core/definitions/plugin.test.ts). |
| What does a route validate, serialize or expose in OpenAPI? | Follow the [schema and plugin ownership rules](../shared/powercoach-api-contract.md#feature-schemas-and-plugins). Read the route, its local or inherited `schemas/` exports, the owning `feature.ts`, `apps/api/src/app/ajvOptions.ts` and the installed `@fastify/swagger` README/types. Inspect the exported document and the HTTP response separately. The [V1 tag evidence](references/current-contract.md#v1-mounting-and-generated-tags) identifies the generation and plugin tests. |
| Which columns, joins and order does a repository promise? | `@powercoach/db` exported Drizzle schema, `apps/api/src/types/repository.ts`, matching query and repository test. Check database-assigned IDs and the typed return shape. |
| Which React hook, args and cache entry does the client expose? | `packages/data/scripts/react/generate.ts`, installed `@rtk-query/codegen-openapi` options/implementation, generated endpoint declarations, `packages/data/src/lib/react/api.test.tsx` and the package's compiled `./react` export. Check eager and lazy hook identities against the enriched endpoint. |
| Is a feature ready to work with the real database? | `apps/api/test/globalSetup.ts`, `test/setup.ts`, `test/utils/app.ts` and the server's real registration path. Unit test mocks do not execute SQL. |

For versioned upstream material, prefer that library's own documentation or source at the installed release. Include the relevant version, file/section or observed result when returning technical advice. Product meaning and the decision to change a public contract come from the approved spec and PM. The PO and QA apply their role-specific source-access boundaries when using this reference.

## Two useful distinctions

- `getDecorator<T>(name: string | symbol)` permits the caller to choose an unrelated value type and name. The API's `withCoach` handler deliberately presents only `coach` and the route's inferred `query`. Evaluate this at a real `app.route` call under the package tsconfig.
- A Fastify route registered as local `/` and an operation exposed under an application proxy may have different displayed URLs. Read the actual server path (including slash), the generated operation URL and the RTK base URL before diagnosing an integration failure.
