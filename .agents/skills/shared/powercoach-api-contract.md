# Powercoach API contract

Read this with the project glossary. It applies to the Fastify application in `apps/api` and the public React data package it generates in `packages/data`. Use the [current contract and decision record](../api-stack/references/current-contract.md) when a ticket touches an existing operation, repository or consumer export.

## What owns a decision

- Yann is the PM unless he delegates. An approved feature spec owns observable behavior, HTTP and consumer contracts, examples, use cases, and the boundaries of its revision. A spec revision is local to its spec. Only PM-approved changes to the public contract advance it.
- This contract owns cross-feature architecture. The installed framework types and runtime own library behavior. An executable contract translates the approved spec. Source code, an attachment, a mock fetch, or a passing test can provide evidence without authorizing additional product behavior.
- Separate a current implementation detail, a regression covered by the ticket, and a product decision requiring approval. Raise a real conflict in its owner's domain. A missing convention is not a reason to block. For delivery envelopes, tickets, findings, attachments and recovery use the [artifact protocol](../api-delivery/references/artifacts.md) and [orchestration rules](../api-delivery/references/orchestration.md).
- Delivery alone routes work. Each worker returns its own artifact to its caller. The author and the black-box QA agent are independent even though they use the same skill. Per-role source-access limits also apply when following technical reference links.
- When Yann supplies local images or videos as evidence, carry the complete `PM Visual Assets` block verbatim. Each receiving role inspects the actual assets before returning its artifact. If an asset cannot be inspected, record the missing evidence using the protocol's blocker. Preserve separately supplied technical reproductions and observations in their original intent or evidence fields.

## Routes, versions and OpenAPI

Declare features and technical plugins with `defineFeature` and `definePlugin` from the `@/core` barrel. `core/definitions/index.ts` exports the feature and plugin APIs. Scope bookkeeping stays internal to that folder. Each definition owns its local `namespace`. A feature declares its own named schemas, scoped plugins and direct children in `feature.ts` through the optional `schemas`, `plugins` and `children` arrays. Its optional `setup` installs local routes. `registerFeature` and `registerPlugin` in `core/definitions` derive the full Fastify name at mount time from `powercoach`, the ancestor namespaces, the local namespace and the `.feature` or `.plugin` suffix. The same definition can be mounted under different versions.

`registerFeature` gives each feature an encapsulated Fastify scope and a prefix derived from its namespace. After installing the scope and inherited hooks, it registers each listed schema through `instance.addSchema`, mounts the technical plugins, runs the feature's `setup` and mounts its children. Each list preserves declaration order. The server and OpenAPI export follow this same sequence. `registerPlugin` runs in the caller's scope. Fastify checks a feature's declared decorator dependencies before entering its setup. In the coach tree, the parent installs the context plugin, then registers the children that require its decorator. Route URLs remain local to the feature that owns them.

Each feature tree installs one pair of inherited Fastify hooks. At registration, `onRoute` sets the route's schema tags to the owning feature's local namespace and preserves its other schema fields. At request time, `onRequest` sets `x-feature-name` once from the matched feature's full name, including for validation failures. These hooks also distinguish a parent's own routes from its children's routes.

The server and the cold OpenAPI export share `createBaseApp`, `registerPlugins` and `registerFeatures`. The export mounts Swagger before the features and passes `createRepository(drizzle.mock())` so registration and generation run without a database connection or a coach lookup. Swagger's private `onRegister` hook reads the mounted definition from `powercoachFeature`. It adds a document tag for each local namespace in the order its first description is encountered, including across versions. A feature without a description still tags its own routes. The Swagger plugin also owns its operation-ID transform and collision detection.

Each public `operationId` is the normalized full versioned path followed by the HTTP method in camelCase. Encode every segment once. Ignore a trailing slash for naming while preserving the published URL for transport. A collision stops generation and identifies both method/path pairs. Cover a parent with its own operation and a child, multiple verbs, or two versions when touching those behaviors. Domain tables and repositories do not acquire HTTP version names.

For a future breaking change to one resource, specify the impacted clients, exact v1 and v2 operations, coexistence and retirement only as far as the PM has approved. A roster-only v2 can coexist with the rest of v1. The route version identifies the wire contract, OpenAPI `info.version` uses the package version, and `SR-###` identifies a spec revision. None implies a rollout date or an application migration. During initial stabilization Yann approved new operation names without legacy aliases.

## Feature schemas and plugins

- A feature at any depth can own `schemas/`, `plugins/` and `features/`. Create only the directories it needs and expose their public members through each directory's `index.ts`. Import those barrels from `feature.ts`. The core handles registration from the descriptor. Keep manual schema and plugin registration out of feature setup.
- Define each HTTP schema with TypeBox in its own file under the owning feature's `schemas/`. Infer its TypeScript type with `Static<typeof schema>`. Keep the HTTP shape independent of Drizzle tables and row types. Reserve `core/schemas/` for generic primitives such as `nullable` and `timestampSchema`.
- Declare named schemas with unique `$id` values in `schemas` (`readonly TSchema[]`), once per owning scope, in dependency order. Use `Type.Ref` for shared models. Attach anonymous inputs such as query strings directly to the route. Fastify resolves references in the feature and its ancestors.
- Put a shared model or plugin at the nearest common ancestor of its consumers. A child can import its ancestor's dedicated `schemas/index.ts` barrel. Avoid sibling or descendant schema imports and imports through an ancestor's entire feature tree. Descendants consume installed plugin capabilities through their scoped decorators or hooks. Siblings outside the owner’s subtree and ancestors receive neither its registrations nor its plugin capabilities.
- Use `definePlugin` in the owner's `plugins/` directory, or `app/plugins/` for global plugins. Use plain filenames such as `context.ts`, `helmet.ts` and `helmet.test.ts`. The `.plugin` suffix belongs to Fastify registration names only. App assembly owns root plugins, with Swagger registered specifically for the OpenAPI export.

## Composition, data and TypeScript

- `@/app` orchestrates the application. In `app/buildApp.ts`, construct Fastify, configure request IDs, bind the repository and explicitly mount the root plugins and each API version, such as `v1`. `core` holds shared contracts and primitives (configuration, logger, errors, schema primitives and request context). Features receive their dependencies at registration. Import neighboring implementation files relatively and cross module boundaries through maintained barrels. Avoid cycles, features reaching up into app assembly, and leaf imports of a parent plugin.
- Handlers interpret validated HTTP input and map allowed fields into response DTOs. Apply the [feature schema and plugin rules](#feature-schemas-and-plugins) when attaching request and response schemas to a route. Preserve actual slash behavior, validation, serialization and error handling. An internal row may contain fields such as a password that must never reach the wire.
- Services take explicit business arguments and the common `Repository`. SQL belongs in a named query under `app/repositories`, with its matching colocated test. `createRepository` binds the client once. Preserve ordering, absence, filters and error propagation. Prefer named fields when two numeric filters could be swapped. Reuse the repository across features. A projection of the few fields a service needs from a domain model is legitimate.
- Apply renames consistently to assembly functions, exports, tests, scripts, docs and generated outputs in scope. Use filenames that describe their contents. When a helper has one production caller, keep it private in that caller's module. Tests exercise it through the caller, as Swagger tests exercise operation IDs through the registered document transform. Migrate related barrels and tests with files. Preserve strict TypeScript and `noUncheckedIndexedAccess` for tests as well as sources.

## Typed handlers for scoped request context

When a plugin supplies context to a family of routes, give those routes a `with<Context>` adapter in `apps/api/src/core/handlers/`. Keep its decorator key, typed setter and adapter in the same file, and export them through `@/core`. Routes that only use HTTP inputs keep their ordinary Fastify handlers.

The owning plugin registers the key in its Fastify scope and writes the resolved value through the setter. Each dependent feature requires that key in its plugin metadata so a missing provider fails at startup. The adapter reads the decorator and calls the handler with the typed value and the HTTP inputs it needs. Infer those inputs from the route declaration, including `query`, `params` or `body` as applicable. Keep the raw request and free-form decorator access inside the adapter. Services continue to take explicit business arguments.

For example, the coach plugin resolves the coach once per validated coach request in its `preHandler`. Both roster and settings use [`withCoach`](../../../apps/api/src/core/handlers/withCoach.ts). Roster consumes `({ coach, query })`, while settings consumes only `({ coach })`.

## Public data package

Build the API before generating data from the package export `@powercoach/api/openapi.json`. The official RTK OpenAPI generator owns endpoint keys, args, responses and eager, lazy and mutation hooks. Consumers import the enriched slice and hooks from `@powercoach/data/react`. Native hooks and `dispatch(apiSlice.endpoints.<id>.initiate(...))` share store state, query argument serialization and errors.

`react:generate` runs `scripts/react/generate.ts`. Create `src/lib/react/generated/`, emit `endpoints.generated.ts`, load that module directly, then emit `usePendingQuery.generated.ts` using the actual eager query hooks. Rebuild the pending module even when the last query is removed. Keep `api/apiSlice.ts` and `hooks/usePendingQuery.ts` as authored sources. The static React barrel exports both generated modules. Let the generator and build own generated sources, declarations, maps and dist. Verify the *compiled package export* when changing this pipeline.

## Evidence and validation

Use the repository's Node and pnpm versions (.nvmrc and root packageManager). At this revision they are Node 26.13.1 and pnpm 10.20.0. On Yann's machine the matching Node bin directory is under `~/.nvm/versions/node/v26.13.1/bin`. Run commands through each package's scripts.

| Claim | Evidence that answers it |
|---|---|
| A rule selects the right organization or handles an empty normalized code | Call the service with explicit inputs and a typed repository. Assert outputs and relevant reads. |
| A SQL read respects scope, ordering and missing rows | Execute the query against an isolated migrated and seeded PostgreSQL instance. Reuse `@powercoach/util-fixture` and use the IDs PostgreSQL assigned. |
| A route accepts a request and serializes the intended response or error | Exercise the mounted Fastify app with `inject` using PostgreSQL Testcontainers. Observe status, headers and the JSON actually sent. Restore deliberately missing or inconsistent fixture state. |
| OpenAPI describes the mounted tree | Inspect the **regenerated** exported document, method/path pairs, operation IDs, version and resolvable local references. Keep business error assertions in HTTP tests. |
| React constructs and caches an operation | Use a real Redux store with API reducer/middleware and observed fetch calls. Compare identical and distinct arguments and hook/imperative access. Fetch interception proves client behavior. SQL and server behavior require the HTTP/DB check above. |
| Generation is reproducible | Start without generated files in an isolated copy, generate twice and compare bytes. Exercise GET + POST, remove GET in the same output directory, import the resulting modules and validate the public declarations. |

For each affected package run format, lint, source and test typecheck, test and build. The existing coverage gates are 100% on statements, branches, functions and lines in the measured scope. Data measures its React generator and excludes the generated TypeScript sources. Exercise those outputs through their public surface. For changes to the wire or generation, build API then data and check a second generation. Report environmental blockers and the exact missing evidence. Browser, proxy, live production, Manager migration and deployment checks need their own scope.
