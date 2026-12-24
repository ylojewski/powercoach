# Powercoach API contract

Read the project glossary and the [shared delivery rules](delivery.md). The API owns Fastify and repository queries in `apps/api`, the published OpenAPI document and the RTK client in `packages/data-react`. Use the [current contract and decision record](../api-stack/references/current-contract.md) when a ticket touches an existing operation, repository or consumer export.

## What owns a decision

- Yann is the PM unless he delegates. An approved feature spec owns observable behavior, HTTP and consumer contracts, examples, use cases, and the boundaries of its revision. A spec revision is local to its spec. Only PM-approved changes to the public contract advance it.
- This contract owns cross-feature architecture. The installed framework types and runtime own library behavior. An executable contract translates the approved spec. Source code, an attachment, a mock fetch, or a passing test can provide evidence without authorizing additional product behavior.
- Separate a current implementation detail, a regression covered by the ticket, and a product decision requiring approval. Raise a real conflict in its owner's domain. A missing convention is not a reason to block. For delivery envelopes, tickets, findings, attachments and recovery use the [artifact protocol](../api-delivery/references/artifacts.md) and [orchestration rules](../api-delivery/references/orchestration.md).
- `api-delivery` routes local work and relays PM decisions and dependencies through the host. Each worker returns its own artifact to its caller. The specification author and the black-box QA agent work independently through `api-po` and `api-qa`. Per-role source-access limits also apply when following technical reference links.
- When Yann supplies local images or videos as evidence, carry the complete `PM Visual Assets` block verbatim. Each receiving role inspects the actual assets before returning its artifact. If an asset cannot be inspected, record the missing evidence using the protocol's blocker. Preserve separately supplied technical reproductions and observations in their original intent or evidence fields.

## Cross-scope decisions

Use [dependency intents](dependencies.md) for missing capabilities. The API can supply a public operation or RTK capability to another scope and request a storage invariant, migration, seed or generated schema from DB. The API owns access policy, query filters and HTTP representations. DB owns the tables and the TypeBox generator. Manager owns client integration. A SQL query over available tables stays here. Reference approved terms in the [domain glossary](../../../docs/domain-glossary.md) when specifying who can read or change data.

Use the delivered DB contract and public evidence as inputs. Exercise actual SQL, authorization and HTTP behavior on isolated fixtures within the API ticket. Leave DB migration, seed and TypeBox guarantees to DB. Report an observed discrepancy through Delivery with its dependency ID.

## Test ownership

For additions, revisions and removals, API TDD owns every test in `apps/api` and `packages/data-react`. This includes internal and integration suites, test data, helpers, mocks, snapshots, setup, discovery and coverage controls. Inspect the complete impact and establish the executable contract before Dev writes production code. Keep additions within the ticket. Verify removals with absence assertions and protect retained operations.

DB TDD owns `packages/db` and `packages/data-typebox`, including both generic TypeBox suites. No API ticket grants access to those tests. Carry a gap to API PO through Delivery, even when it first appears in an API build.

Dev implements against API tests, including during corrections. Only TDD can create, edit, move, remove or disable a test or its support. Dev returns `Test Feedback` via Delivery for a test gap or contradiction. Delivery checks generic suites on every TDD pass and all tests on every Dev pass. Review verifies the history, scope and assertions independently. See the [test policy](../api-tdd/references/contract-tests.md) and [routing rules](../api-delivery/references/orchestration.md).

### Business and generic suites

Business changes belong in feature, assembly, service, repository and HTTP integration tests in `apps/api`. Keep feature UC/EX IDs there. For each new, changed or retired operation, run the generic suites unchanged and map the guarantees they cover in `Test Ready`. QA independently verifies the specific operation and compiled client.

The six generic suites cover the OpenAPI and React generators, `apiSlice`, `usePendingQuery`, `endpoints.generated` and `usePendingQuery.generated`. Each suite sits beside its source. Use controlled definitions or derive expectations from the real exported contract. Never hard-code feature UC/EX IDs, business fixtures, names, routes, counts or inventories in these suites, including during transverse work.

Only an explicitly approved transverse contract can authorize TDD edits to the affected generic suites. This includes additions, renames and deletions. A technical finding or linked business ticket grants no additional scope. The two handwritten `*.generated.test.ts` suites are protected tests. The build owns the sibling `*.generated.ts` outputs.

### React test boundaries

Every test in `packages/data-react` must cover generic generation, structure or reusable client behavior. Use synthetic operations for transport and hooks. Derive expectations for the generated client from OpenAPI and the exported RTK endpoints. Never single out a business operation, field, payload or scenario. Apply this rule to every directory, including `test/`, and to helpers, fixtures, mocks, snapshots and type assertions.

Each test or support file requires its own [transverse grant](../api-delivery/references/orchestration.md#test-integrity-and-feedback) before editing. A grant authorizes only generic work. Source Review must return `Review Ko` for any business test or business-specific test support in the package, regardless of grants or passing checks. Keep operation-specific QA probes outside the package.

## Routes, versions and OpenAPI

Declare features and technical plugins with `defineFeature` and `definePlugin` from the `@/core` barrel. `core/definitions/index.ts` exports the feature and plugin APIs. Scope bookkeeping stays internal to that folder. Each definition owns its local `namespace`. A feature declares its own named schemas, scoped plugins and direct children in `feature.ts` through the optional `schemas`, `plugins` and `children` arrays. Its optional `setup` installs local routes. `registerFeature` and `registerPlugin` in `core/definitions` derive the full Fastify name at mount time from `powercoach`, the ancestor namespaces, the local namespace and the `.feature` or `.plugin` suffix. The same definition can be mounted under different versions.

`registerFeature` gives each feature an encapsulated Fastify scope and a prefix derived from its namespace. After installing the scope and inherited hooks, it registers each listed schema through `instance.addSchema`, mounts the technical plugins, runs the feature's `setup` and mounts its children. Each list preserves declaration order. The server and OpenAPI export follow this same sequence. `registerPlugin` runs in the caller's scope. Fastify checks a feature's declared decorator dependencies before entering its setup. In the coach tree, the parent installs the context plugin, then registers the children that require its decorator. Route URLs remain local to the feature that owns them.

Each feature tree installs one pair of inherited Fastify hooks. At registration, `onRoute` sets the route's schema tags to the owning feature's local namespace and preserves its other schema fields. At request time, `onRequest` sets `x-feature-name` once from the matched feature's full name, including for validation failures. These hooks also distinguish a parent's own routes from its children's routes.

The server and the cold OpenAPI export share `createBaseApp`, `registerPlugins` and `registerFeatures`. The export mounts Swagger before the features and passes `createRepository(drizzle.mock())` so registration and generation run without a database connection or a coach lookup. Swagger's private `onRegister` hook reads the mounted definition from `powercoachFeature`. It adds a document tag for each local namespace in the order its first description is encountered, including across versions. A feature without a description still tags its own routes. The Swagger plugin also owns its operation-ID transform and collision detection.

OpenAPI generation is a transverse property of the definitions and registration machinery. Exercise structural behavior with controlled definitions and the actual generator. Keep the real export check independent of the business inventory. Adding, revising or removing a business feature does not require generator test edits or per-feature OpenAPI tests. Verify feature behavior through assembly and HTTP tests and independent QA of the published document and compiled client.

Each public `operationId` is the normalized full versioned path followed by the HTTP method in camelCase. Encode every segment once. Ignore a trailing slash for naming while preserving the published URL for transport. A collision stops generation and identifies both method/path pairs. Cover a parent with its own operation and a child, multiple verbs, or two versions when touching those behaviors. Domain tables and repositories do not acquire HTTP version names.

For a future breaking change to one resource, specify the impacted clients, exact v1 and v2 operations, coexistence and retirement only as far as the PM has approved. A roster-only v2 can coexist with the rest of v1. The route version identifies the wire contract, OpenAPI `info.version` uses the package version, and `SR-###` identifies a spec revision. None implies a rollout date or an application migration. During initial stabilization Yann approved new operation names without legacy aliases.

## Feature directory layout

Apply this convention at every depth under `apps/api/src/features/`, including version roots. Every new feature must comply from creation. On the next production change to an existing feature, migrate **all files owned by that feature**. TDD moves the colocated tests before Dev moves the production sources.

Evaluate each child as a separate feature. Editing a parent's `features/index.ts` or `feature.ts` to mount a child brings the parent into scope. Untouched children and siblings may keep their historical layout. Test-only and documentation-only changes do not trigger a production migration.

The following `exercises` tree illustrates the convention. The actual operations and dependencies determine which directories exist.

```text
exercises/
├── feature.ts
├── feature.test.ts
├── index.ts
├── routes/
│   ├── index.ts
│   └── getExerciseCode.ts
├── services/
│   ├── index.ts
│   ├── getExerciseCode.ts
│   └── getExerciseCode.test.ts
├── schemas/
│   ├── index.ts
│   ├── codeQuerystring.ts
│   └── codeResponse.ts
├── types/
│   ├── index.ts
│   └── exerciseCodeOptions.ts
├── utils/
│   ├── index.ts
│   ├── getExerciseCodeFromTitle.ts
│   └── getExerciseCodeFromTitle.test.ts
├── plugins/
│   ├── index.ts
│   └── context.ts
└── features/
    ├── index.ts
    └── categories/
        ├── feature.ts
        └── index.ts
```

| File or directory | Responsibility |
|---|---|
| `feature.ts` | Declare and assemble the feature, including route registration in `setup` when needed. |
| `feature.test.ts` | Verify mounting, dependencies and feature behavior. |
| `index.ts` | Expose the module's public exports. |
| `routes/` | Declare endpoints, attach HTTP validation and map inputs and responses. |
| `services/` | Apply business rules and orchestrate calls to the shared repository. |
| `schemas/` | Define TypeBox schemas and their directly inferred HTTP types. |
| `types/` | Define standalone TypeScript types and interfaces owned by the feature. |
| `utils/` | Implement independent utility functions. |
| `plugins/` | Define Fastify plugins scoped to the feature. |
| `features/` | Export direct child features, each following this same layout recursively. |

### Files and imports

- Keep `feature.ts` and `index.ts` at the feature root. The only other file allowed there is `feature.test.ts`. Create each responsibility directory only when needed, even for one module. Every such directory has its own `index.ts`, including `features/`.
- Give each route, service, schema, standalone type or interface, plugin and utility its own descriptively named camelCase file. Keep one primary responsibility per file. Colocate unit tests with their source using the same stem and `.test.ts`. HTTP integrations stay in `apps/api/test/integrations/<version>/`.
- Use the same operation filename for a route and its corresponding service. A simple health check can use `routes/getHealthStatus.ts`, `services/getHealthStatus.ts` and `schemas/response.ts` with their indexes. For multiple operations, keep `getExercise.ts` and `createExercise.ts` separate in both `routes/` and `services/` when each has its own service. Internal filenames do not determine the public `operationId`.
- Cross responsibility boundaries through the target directory's `index.ts`. For example, `feature.ts` imports from `./routes`, a route imports from `../services` and `../schemas`, and the service imports from `../utils`. Use relative imports within a directory. Never import the feature's own root `index.ts` from inside it or create a dependency cycle. Preserve the [schema and plugin scope rules](#feature-schemas-and-plugins) and [repository boundaries](#composition-data-and-typescript).

### Feature types

- Use one camelCase file per standalone type or interface and a PascalCase symbol. For example, define `ExerciseCodeOptions` in `types/exerciseCodeOptions.ts`. Re-export it from `types/index.ts` with `export type { ExerciseCodeOptions } from './exerciseCodeOptions'`. Use `import type` whenever an import is type-only.
- Keep each `Static<typeof schema>` type in its TypeBox schema file and expose it through `schemas/index.ts`. Never duplicate an inferred HTTP type by hand or move it into `types/`.
- Place standalone types shared by several subfeatures in their nearest common ancestor's `types/`. Consumers import through that dedicated barrel. Application-wide types keep their global home, including `Repository` in `apps/api/src/types/repository.ts`.

## Feature schemas and plugins

- Import the relevant `schemas/`, `plugins/` and `features/` barrels from `feature.ts`. The core handles registration from the descriptor. Keep manual schema and plugin registration out of feature setup.
- Define each HTTP schema with TypeBox in its own file under the owning feature's `schemas/`. Infer its TypeScript type with `Static<typeof schema>`. Apply the [HTTP projection rules](#http-projections) when reusing generated fields. Keep generic primitives such as `nullable` and `ref` in `core/schemas/`.
- Declare named schemas with unique `$id` values in `schemas` (`readonly TSchema[]`), once per owning scope, in dependency order. Use `ref(schema)` from `@/core/schemas` for shared models. It requires `$id` and retains the static type through `Type.Ref(schema.$id)`. Avoid the deprecated schema-object overload. Import anonymous input schemas such as query strings from the schema barrel and attach them directly to the route. Fastify resolves references in the feature and its ancestors.
- Put a shared model or plugin at the nearest common ancestor of its consumers. A child can import its ancestor's dedicated `schemas/index.ts` barrel. Avoid sibling or descendant schema imports and imports through an ancestor's entire feature tree. Descendants consume installed plugin capabilities through their scoped decorators or hooks. Siblings outside the owner’s subtree and ancestors receive neither its registrations nor its plugin capabilities.
- Use `definePlugin` in the owner's `plugins/` directory, or `app/plugins/` for global plugins. Use plain filenames such as `context.ts`, `helmet.ts` and `helmet.test.ts`. The `.plugin` suffix belongs to Fastify registration names only. App assembly owns root plugins, with Swagger registered specifically for the OpenAPI export.

## HTTP projections

Use the public `@powercoach/data-typebox` export for generated fields. Its `selectSchemas`, `insertSchemas` and `updateSchemas` follow Drizzle table export keys and include private data. Keep SQL row types in the repository layer. Choose the HTTP surface for each operation from its approved contract.

- For a fully public model, use `Type.Object(selectSchemas.exercises.properties, { $id, additionalProperties: false })` directly. For a model with exclusions, use `Type.Omit` with the excluded keys and the same options. Spread the resulting properties only when composing or overriding fields, e.g. roster email format. Keep custom envelopes, query strings and computed fields in the API.
- Preserve the difference between a missing key and a required nullable value. Reuse generated enum values, numeric limits and date-time formats. A column name cannot establish email syntax. Check that overrides preserve optionality, nullability and all applicable bounds.
- Before a write, define the fields this caller can set. Project the insert or update schema to those fields, close the input and map only authorized values into the repository. Derive ownership, identity and other server-controlled values from trusted context. Check omitted keys, explicit null, defaults, immutable fields and empty patches against the operation. Database defaults and nullable columns alone cannot decide them.
- Audit **every new column** in affected direct models and omissions. Both pick it up automatically. With whole rows a new field may reach the wire. With an explicit DTO the schema may require a key the mapper never supplies. Review the projection, actual payload, OpenAPI and client together. Apply exclusions at the API boundary. Do not edit the DB generator to hide a field for one operation.
- Match the actual DTO to the public schema before serialization. An excluded field can still be present on a full row. A closed schema inside a nullable union can reject that row with a 500 even when another route strips the same field. Exercise each affected response shape with a populated private field and check both the success status and exact payload. Also cover the null branch where applicable.

## Composition, data and TypeScript

- `@/app` orchestrates the application. In `app/buildApp.ts`, construct Fastify, configure request IDs, bind the repository and explicitly mount the root plugins and each API version, such as `v1`. `core` holds shared contracts and primitives (configuration, logger, errors, schema primitives and request context). Features receive their dependencies at registration. Import neighboring implementation files relatively and cross module boundaries through maintained barrels. Avoid cycles, features reaching up into app assembly, and leaf imports of a parent plugin.
- Handlers interpret validated HTTP input and map allowed fields into response DTOs. Apply the [feature schema and plugin rules](#feature-schemas-and-plugins) when attaching request and response schemas to a route. Preserve actual slash behavior, validation, serialization and error handling. An internal row may contain fields such as a password that must never reach the wire.
- Services take explicit business arguments and the common `Repository`. SQL belongs in a named query under `app/repositories`, with its matching colocated test. `createRepository` binds the client once. Preserve ordering, absence, filters and error propagation. Prefer named fields when two numeric filters could be swapped. Reuse the repository across features. A projection of the few fields a service needs from a domain model is legitimate.
- Keep helpers that implement a caller's private details in that module. Tests exercise them through the caller, as Swagger tests exercise operation IDs through the registered document transform. A standalone feature utility belongs in `utils/` even with a single caller.
- Apply renames consistently to assembly functions, exports, tests, scripts, docs and generated outputs in scope. Dev migrates related production barrels. TDD migrates related tests before implementation. Preserve strict TypeScript and `noUncheckedIndexedAccess` for tests as well as sources.

## Typed handlers for scoped request context

When a plugin supplies context to a family of routes, give those routes a `with<Context>` adapter in `apps/api/src/core/handlers/`. Keep its decorator key, typed setter and adapter in the same file, and export them through `@/core`. Routes that only use HTTP inputs keep their ordinary Fastify handlers.

The owning plugin registers the key in its Fastify scope and writes the resolved value through the setter. Each dependent feature requires that key in its plugin metadata so a missing provider fails at startup. The adapter reads the decorator and calls the handler with the typed value and the HTTP inputs it needs. Infer those inputs from the route declaration, including `query`, `params` or `body` as applicable. Keep the raw request and free-form decorator access inside the adapter. Services continue to take explicit business arguments.

For example, the coach plugin resolves the coach once per validated coach request in its `preHandler`. Both roster and settings use [`withCoach`](../../../apps/api/src/core/handlers/withCoach.ts). Roster consumes `({ coach, query })`, while settings consumes only `({ coach })`.

## Public data package

Follow the [generation and verification workflow](../api-stack/references/current-contract.md#contract-generation) from DB through TypeBox, API and RTK. The API publishes `apps/api/dist/openapi.json` as `@powercoach/api/openapi.json`. The official RTK OpenAPI generator owns endpoint keys, args, responses and eager, lazy and mutation hooks. Consumers import the enriched slice and hooks from `@powercoach/data-react/rtk`. Native hooks and `dispatch(apiSlice.endpoints.<id>.initiate(...))` share store state, query argument serialization and errors.

In `packages/data-react`, `react:generate` runs `scripts/rtk/generate.ts`. Resolve the RTK directory from `@/lib/rtk`, create `src/lib/rtk/generated/`, emit `endpoints.generated.ts`, load that module directly, then emit `usePendingQuery.generated.ts` using the actual eager query hooks. Rebuild the pending module even when the last query is removed. Keep `api/apiSlice.ts` and `hooks/usePendingQuery.ts` as authored sources. The static RTK barrel exports both generated modules. Let the generator and build own generated sources, declarations, maps and dist. Verify the *compiled package export* when changing this pipeline.

## Evidence and validation

Use the [repository toolchain](delivery.md#toolchain). Run commands through each package's scripts.

For real PostgreSQL tests, select one public `DatabaseTarget` from `@powercoach/db` per file using `appTest.at(target)` from `@/test/utils`. DB applies migrations and paired seeds through that target. The test owns its scenario data. Keep migration numbers, seed lists and Git branches out of API tests. A target fixes the database state while the API and generated models evolve. Advance the target when the feature needs a newer schema.

| Claim | Evidence that answers it |
|---|---|
| A rule selects the right organization or handles an empty normalized code | Call the service with explicit inputs and a typed repository. Assert outputs and relevant reads. |
| A SQL read respects scope, ordering and missing rows | Exercise the repository on the isolated target using the `db` fixture. Reuse `@powercoach/util-fixture` where helpful and use the IDs PostgreSQL assigned. |
| A route accepts a request and serializes the intended response or error | Exercise the mounted Fastify app with `inject` using PostgreSQL Testcontainers. Observe status, headers and the JSON actually sent. Restore deliberately missing or inconsistent fixture state. |
| OpenAPI describes the mounted tree | Inspect the **regenerated** exported document, method/path pairs, operation IDs, version and resolvable local references. Keep business error assertions in HTTP tests. |
| React constructs and caches an operation | Use a real Redux store with API reducer/middleware and observed fetch calls. Compare identical and distinct arguments and hook/imperative access. Fetch interception proves client behavior. SQL and server behavior require the HTTP/DB check above. |
| Generation is reproducible | In an isolated copy remove only the two RTK `*.generated.ts` outputs, preserving `*.generated.test.ts`. Run `pnpm data:sync --force` twice and compare the results with each other and the versioned artifacts. Exercise GET + POST, remove GET in the same output directory, import the resulting modules and validate the public declarations. |

For each affected API or Data React package run format, lint, source and test typecheck, test and build. The existing coverage gates are 100% on statements, branches, functions and lines in the measured scope. `@powercoach/data-react` measures its RTK generator and excludes the generated TypeScript sources. Exercise those outputs through their public surface. For wire or generator changes, check the regenerated OpenAPI and built RTK export for drift. Report environmental blockers and the exact missing evidence. Browser, proxy, live production, Manager migration and deployment checks need their own scope.
