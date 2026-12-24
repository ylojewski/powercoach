---
name: api-stack
description: Look up installed Fastify, TypeBox, Drizzle and RTK Query behavior and the current Powercoach HTTP to React contract when an API decision, review or QA probe depends on it.
---

# Powercoach API technical reference

Stay within the calling role’s evidence limits. PO and QA use permitted public surfaces only. Use the [API contract](../shared/powercoach-api-contract.md) for architecture. The [V1 examples and decision record](references/current-contract.md) describe a baseline for technical roles. Recheck only the relevant surface on the candidate. Keep routing and verdicts with the caller.

## Find the right evidence

Run lookups from the repository root. Read only the rows relevant to the question. Use the actual installed package version or lockfile for version-specific statements. Package manifest ranges describe accepted versions. An installed declaration answers what TypeScript accepts; a runtime probe answers what Fastify or RTK actually does.

| Question | First-party evidence available locally |
|---|---|
| Where do feature modules and tests belong? | Follow the [feature directory layout](../shared/powercoach-api-contract.md#feature-directory-layout) for new features and the next production change to each existing feature. The [historical V1 paths](references/current-contract.md#feature-source-paths) locate existing behavior until those files move. |
| How are features and technical plugins mounted? Which scope supplies a route's name and decorators? | The installed Fastify and fastify-plugin types and hook documentation describe the library behavior. For Powercoach, exercise the [feature registration tests](../../../apps/api/src/core/definitions/feature.test.ts) and [technical plugin tests](../../../apps/api/src/core/definitions/plugin.test.ts). |
| What does a route validate, serialize or expose in OpenAPI? | Follow the [schema and plugin ownership rules](../shared/powercoach-api-contract.md#feature-schemas-and-plugins). Read the route, its local or inherited `schemas/` exports, the owning `feature.ts`, `apps/api/src/app/ajvOptions.ts` and the installed `@fastify/swagger` README/types. Inspect the exported document and the HTTP response separately. The [V1 tag evidence](references/current-contract.md#v1-mounting-and-generated-tags) identifies the generation and plugin tests. |
| Which columns, joins and order does a repository promise? | `@powercoach/db` exported Drizzle schema, `apps/api/src/types/repository.ts`, matching query and repository test. Check database-assigned IDs and the typed return shape. |
| Which fields can be reused safely? | Compare `@powercoach/data-typebox` with the [API projections](../shared/powercoach-api-contract.md#http-projections), [current examples](references/current-contract.md#models-and-projections), caller permissions, DTO mapping and AJV options. Inspect installed TypeBox `Omit`, `Optional` and `Ref` declarations when modifying composition. Route a missing generator capability to DB via Delivery. |
| Which command updates a contract? | Use the [generation workflow](references/current-contract.md#contract-generation) and inspect the relevant package exports, dependency graph, watch inputs and CI gates. |
| Does generation reflect the public API? | `apps/api/scripts/openapi/generate.test.ts` and `packages/data-react/scripts/rtk/generate.test.ts` exercise the two generators. In `packages/data-react/src/lib/rtk/generated/`, `endpoints.generated.test.ts` matches the real OpenAPI operations to native hooks and `usePendingQuery.generated.test.ts` checks the wrapper for each eager hook. |
| Which React hook, args and cache entry does the client expose? | Use the compiled `@powercoach/data-react/rtk` export, declarations and a real store for consumer QA. Under `packages/data-react/src/lib/rtk/`, `api/apiSlice.test.ts` covers base transport with a synthetic endpoint and `hooks/usePendingQuery.test.tsx` covers pending behavior with a fake hook. Apply the [React test boundaries](../shared/powercoach-api-contract.md#react-test-boundaries) to all tests and support in the package. |
| Is a feature ready to work with the real database? | `apps/api/test/utils/appTest.ts` injects the real app and DB migration runner into `createAppTest` from `@powercoach/util-test/postgres`. Vitest uses `globalSetup: 'postgres'` and `setup: 'postgres'` from the [shared harness](../../../packages/util-test/src/lib/postgres). Unit test mocks do not execute SQL. |

For versioned upstream material, prefer that library's own documentation or source at the installed release. Include the relevant version, file/section or observed result when returning technical advice. Locate impacted suites under [API test ownership](../shared/powercoach-api-contract.md#test-ownership) before implementation. Leave product decisions to the PM.

## Two useful distinctions

- `getDecorator<T>(name: string | symbol)` permits the caller to choose an unrelated value type and name. The API's `withCoach` handler deliberately presents only `coach` and the route's inferred `query`. Evaluate this at a real `app.route` call under the package tsconfig.
- A Fastify route registered as local `/` and an operation exposed under an application proxy may have different displayed URLs. Read the actual server path (including slash), the generated operation URL and the RTK base URL before diagnosing an integration failure.
