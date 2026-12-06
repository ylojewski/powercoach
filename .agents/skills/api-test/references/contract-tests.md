# Executable public tests

Choose the test that can distinguish the approved behavior from its relevant regression. The spec defines which cases apply. Preserve the difference between wire compatibility, generated TypeScript compatibility and application behavior.

## HTTP and persistence

- Use the existing `appTest` harness for a public route under `apps/api/test/integrations/<version>/`. Send a request to the actual mount via `app.inject`. Assert method and full URL in the scenario, including public parameter locations, representative encoding and contractual slash handling. Inspect the serialized body, headers and status on success and documented failure.
- Include absent, empty, null, malformed and valid values where the contract distinguishes them. Verify default and explicit filters separately. If a row has private fields, assert the public DTO and their absence from the actual response. Keep business error assertions at the HTTP boundary even when OpenAPI currently documents only success.
- For SQL-dependent results, use the migrated and seeded isolated PostgreSQL harness, shared domain fixtures and IDs from the database. Establish prerequisite rows before the request. Restore local fixture mutations such as removing settings in a `finally` block. An organization owned by a different coach, an unknown ID and a default that is no longer valid can have different specified results.
- Isolated code tests can cover scoped decorator registration, service decisions and repository queries. A spy on route registration or a mocked repository cannot alone prove the mounted HTTP operation and database result. Internal implementation tests stay owned by `api-dev`.

## OpenAPI and RTK

- For a public documentation contract inspect the regenerated `@powercoach/api/openapi.json` through its package boundary. Compare intended method, fully mounted path, operation ID and parameter/response shapes. Resolve actual local schema references. If the operation-ID generator changes, exercise normalization of distinct parent and child operations, verbs, versions and colliding paths as relevant.
- For a public client contract use the exported slice, hooks and types. Use the slice reducer and middleware in a real Redux store. Observe outgoing requests with a fetch probe. When affected, show that a hook and an imperative query share one request for equivalent args, distinct args select independently, and RTK's `unwrap()` propagates the actual failure. A compile-time type assertion and a runtime observation answer different questions.
- For a generation contract, use a small OpenAPI fixture with a new query and mutation. Import the emitted modules. Generate again into the same output directory after removing the last query. Assert removal of its old hook and pending wrapper, retention of the mutation, and an importable empty pending module. A fresh directory for the second build would miss stale files. Keep this work isolated from checked-in outputs.
- Reuse the repository’s designated public integration or generator test for a transverse contract when appropriate. For a narrowly scoped feature, add only tests materially needed for that contract. Run client-level checks when the client surface is affected. Runtime SQL, authentication and proxy routing need their own evidence when part of an approved requirement.
