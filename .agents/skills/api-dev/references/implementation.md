# Implementation and green verification

Choose checks from the active ticket and its complete Test Ready. The [shared API contract](../../shared/powercoach-api-contract.md) owns the architecture. The [stack](../../api-stack/SKILL.md) locates framework evidence and the [current contract](../../api-stack/references/current-contract.md) supplies concrete examples.

## Feature files

- Follow the [feature directory layout](../../shared/powercoach-api-contract.md#feature-directory-layout) at every depth. Remove legacy root modules such as `routes.ts`, `service.ts`, `services.ts`, `types.ts` and `utils.ts` from each feature being migrated. Never introduce them or leave forwarding files at the root.
- Split each responsibility into individual modules. Give a route and its matching service the same operation filename. Keep standalone types in `types/` and inferred HTTP types with their TypeBox schemas. Preserve the global `Repository`.
- Update each directory's `index.ts`, the feature's public exports and all affected production imports. Register routes from `./routes` in the intended order. Check for cycles, imports through the feature's own root and stale paths. If a test, mock or spy still targets an old module, send Test Feedback through Delivery. Only TDD can move or edit it.

## Server and database

- Mount a new version explicitly with `registerFeature(app, vN, { repository })` in `app/buildApp.ts`. For a nested resource, add its definition to the immediate parent’s `children`. Declare one local `namespace`, an optional tag description and the routes the feature owns. Follow the [feature schema and plugin rules](../../shared/powercoach-api-contract.md#feature-schemas-and-plugins) for optional `schemas/` and `plugins/` directories, their barrels and the descriptor arrays. Keep shared models in the common ancestor’s `schemas/` and plugin filenames free of `.plugin`. The shared definitions derive prefixes, Fastify names, the feature header and operation tags. Follow the [route and OpenAPI conventions](../../shared/powercoach-api-contract.md#routes-versions-and-openapi).
- When changing feature mounting in `core/definitions`, exercise the same definition under two version scopes. Each mount needs a fresh Fastify wrapper. Check that named TypeBox schemas are available to plugins before `setup`, that children can resolve inherited references and that unrelated siblings and ancestors stay isolated. A leaf request should receive one `x-feature-name` write even on validation failure. Keep the scope symbol and single-caller helpers private.
- Keep route input validation, serialization and public DTO mapping at the HTTP boundary. Give services business arguments and the app-provided `Repository`. Bind Drizzle queries in the existing SQL repository layer.
- For plugin-provided request data, reuse or implement the [typed handler for that context](../../shared/powercoach-api-contract.md#typed-handlers-for-scoped-request-context). Use it at the route declaration so Fastify infers the HTTP inputs. Run the colocated inference checks supplied by TDD, including the invalid field and setter cases. Report missing checks via Test Feedback.
- Preserve database filters, data ownership, ordering, and missing-row semantics used by the contract. Where a ticket changes persisted state, check the operation's failure and retry semantics. Verify public response fields against the serialized HTTP payload, particularly when database rows contain extra columns.
- Reuse the established public error mapping for domain failures. Verify actual status, payload and stated headers on success and documented error paths. A missing seed or database failure has its own semantics. The approved spec governs any authentication changes.

## Reusing generated schemas

Follow the [HTTP projection rules](../../shared/powercoach-api-contract.md#http-projections). Match the simplest form that expresses the approved public fields. These examples assume `const options = { $id, additionalProperties: false }` for each named model.

~~~ts
Type.Object(selectSchemas.muscles.properties, options)
Type.Omit(selectSchemas.coachSettings, ['coachId'], options)
Type.Object({
  ...Type.Omit(selectSchemas.athletes, ['coachId', 'password']).properties,
  email: Type.String({ format: 'email' })
}, options)
~~~

Keep each declaration in its own schema module. Set the applicable ID for each model and use `ref(model)` from `@/core/schemas` for named dependencies. For optional and nullable overrides, keep the same wrappers unless the approved contract changes them. Keep custom query parsing and non-row envelopes explicit.

For a write, start with the correct insert or update model, restrict accepted keys to the caller's authority, then map only those values. An optional insert property may use a DB default. An omitted patch property should preserve the stored value where required. A body alone never identifies the trusted owner. Send a persistence or generation gap to Delivery with the needed outcome and evidence.

## Published contract and client

- Build the authoritative API from its normal workspace entry point. The same mounted routes supply the OpenAPI build without a live database. For contract changes inspect exact path, method, parameter location, required/optional/null semantics, response schema and references. For a Swagger change, exercise mounted routes through the exported document. Verify operation tags and the descriptions collected by Swagger’s private `onRegister` hook. The full versioned path and verb supply the operation ID. A collision must identify both original operations.
- Use the [generation workflow](../../api-stack/references/current-contract.md#contract-generation) for affected contracts. Run `pnpm data:sync` from the root, compare the tracked OpenAPI and RTK diffs, and verify `@powercoach/data-react/rtk` through the compiled package. The package script `react:generate` alone writes only source modules. Fix drift at its owner and regenerate, leaving unchanged tests untouched.
- For generator changes verify a clean output directory, equivalent output on a repeated build, and removal of a stale operation from already-populated outputs. For server-only behavior with a stable contract, run the checks that exercise that behavior.

## Ready gate

Use the repository toolchain. In the affected package run its lint, format, source and test typechecks, tests with configured coverage, and build. Exercise the approved public examples through their normal entry points. Build dependencies first where needed. For API integration tests use the isolated PostgreSQL setup supplied by the package. Keep coverage and generated exclusions at their configured scope.

Review the diff for unexpected test or test-control changes. Stop and report any anomaly to Delivery. Before returning `Implementation Ready`, verify the affected checks are green, including every relevant changed handwritten module and generated export. If an external dependency such as Docker prevents the required integration check, report the actual blocker and verified scope. The next role should be able to reproduce the result with the named spec, complete Test Ready and target. Use the canonical artifact fields.
