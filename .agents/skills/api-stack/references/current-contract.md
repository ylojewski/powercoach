# Current contract and decision record

This record describes the local V1 baseline. Recheck the mounted tree, public OpenAPI export, built React declarations and approved target spec when they evolve. The examples below are regression anchors. They do not prescribe a route count, set of verbs, statuses or future data model.

## Published operations

| Canonical HTTP operation | RTK endpoint and operationId | Native query argument |
|---|---|---|
| GET /v1/health/ | v1HealthGet | void |
| GET /v1/references/ | v1ReferencesGet | void |
| GET /v1/exercises/code | v1ExercisesCodeGet | { title: string } |
| GET /v1/coach/roster | v1CoachRosterGet | { organizationId?: string }, use {} for no filter |
| GET /v1/coach/settings | v1CoachSettingsGet | void |

Health and references are also exercised without a final slash. The coach leaves declare `prefixTrailingSlash: 'no-slash'`. Preserve accepted and rejected spellings per operation. The client uses a base URL ending in `/api`; the application mounts `/v1`. A generated `useV1CoachRosterGetQuery({})` subscription and an imperative `dispatch(apiSlice.endpoints.v1CoachRosterGet.initiate({}, { subscribe: false })).unwrap()` use the same store cache. A different organization argument creates its own entry. The current pending wrapper maintains a 500 ms minimum pending state. Treat that timing as client behavior only when the ticket touches it.

- **Health** returns `database`, `live`, `ready` and numeric uptime. The database probe can return false. A rejected SQL call propagates.
- **References** returns ten flat collections: disciplines, disciplineMovements, exerciseMuscles, exerciseRelationships, exerciseRoles, exercises, loadingTypes, muscleRoles, muscles and patterns. Preserve the supported sort keys and empty lists. Dates are serialized on the wire. Inspect the flat collections rather than assuming nested exercise relationships.
- **Exercises /code** requires a title. Normalize it to a code before looking up an exercise. An empty normalized code returns an empty code and a null exercise without a SQL lookup. An unknown code also yields a null exercise. Missing input is tested at the HTTP validation boundary.
- **Coach roster** uses the stored default organization when a filter is absent. Parse a validated positive integer string at the HTTP boundary and restrict athletes to both coach and organization. An explicitly inaccessible organization yields 404. Missing settings or an unusable stored default yields 500 where applicable. The handler projects coach and athlete fields explicitly. Their email addresses are roster data.
- **Coach settings** returns the demo coach's default organization ID. If this coach cannot be found both coach routes yield 500. The corresponding private email is owned by the coach feature. No credentials or client argument chooses an identity. Verify the default coach is read once per eligible request, including that mounting and unrelated public routes perform no lookup.

See the actual [version feature](../../../../apps/api/src/features/v1/feature.ts), [HTTP integrations](../../../../apps/api/test/integrations/v1), [OpenAPI generator](../../../../apps/api/scripts/openapi/generate.ts) and [React entry point](../../../../packages/data-react/src/lib/rtk/index.ts).

## Models and projections

- [Exercise](../../../../apps/api/src/features/v1/schemas/exercise.ts) and the other reference models reuse `selectSchemas.<table>.properties` directly. Reference rows currently reach the route without per-field mapping. Review new columns for exposure. Reference collections and exercise lookup resolve the same named model via `ref(exerciseSchema)`. A missing `$id` fails during construction. See the [ref tests](../../../../apps/api/src/core/schemas/ref.test.ts).
- [Athlete](../../../../apps/api/src/features/v1/features/coach/features/roster/schemas/athlete.ts) excludes `password` and `coachId`. [Coach](../../../../apps/api/src/features/v1/features/coach/features/roster/schemas/coach.ts) excludes `password`. Both refine email to `format: 'email'`. Their route constructs DTOs. [Settings](../../../../apps/api/src/features/v1/features/coach/features/settings/schemas/response.ts) omits `coachId` and returns only `defaultOrganizationId`. Check the mapper and response schema together.
- Exercise `publicationStatus` is draft or published. Muscle `chain` is anterior, posterior or null. The numeric ranges are inclusive, 0 to 1 for nullable `bodyweightCoefficient` and non-null `defaultTransferCoefficient`, 0 to 100 for `weightPercentage`. Inspect the resolved OpenAPI branches, including nullable unions. RTK declarations carry literal types and nullability while bounded numbers remain `number`.
- The current strict [AJV setup](../../../../apps/api/src/app/ajvOptions.ts) disables coercion, additional-field removal and defaults. Rejecting extra input depends on the request schema closing that object. Response serialization has separate behavior. Confirm each boundary with a real request.

## Contract generation

The synchronized workspace uses one current build of each package. Route versions, the OpenAPI dialect, `info.version` (the API package version), package versions managed by Changesets and spec revisions answer different questions. Do not invent a `next` import, version folder or release hook.

1. `@powercoach/db` exports Drizzle tables and value metadata. DB builds `@powercoach/data-typebox` from that package. Its generated models are consumed by the API alongside the DB client. Keep these packages upstream of the API.
2. The API build bundles the server and runs `openapi:generate`. The [generator](../../../../apps/api/scripts/openapi/generate.ts) registers the real route tree against a mock repository and writes the tracked `apps/api/dist/openapi.json`. Read it via `@powercoach/api/openapi.json`.
3. `@powercoach/data-react` builds after the API. Its [RTK generator](../../../../packages/data-react/scripts/rtk/generate.ts) uses `tsx --tsconfig tsconfig.src.json`, resolves that package export and `@/lib/rtk`, writes endpoints then imports them with `tsImport` for pending wrappers. The [Manager store](../../../../apps/manager/src/app/store/store.ts) consumes `@powercoach/data-react/rtk`. Importing that client into the API would introduce a cycle.

Use these root commands with the repository toolchain.

| Task | Actual guarantee |
|---|---|
| `pnpm data:sync` | Turbo builds the React package and its upstream dependencies. Add `--force` for a fresh regeneration. Inspect API, OpenAPI and RTK outputs. Report unexpected upstream drift to its owner. |
| `pnpm dev` | Starts with OpenAPI generation. [Turbo](../../../../turbo.json) watches task inputs, restarts the server after upstream builds and watches the actual OpenAPI file and RTK sources for the client. A private API edit with identical OpenAPI need not regenerate RTK. The standalone API dev script watches the server only. Keep watch behavior in native task configuration. |
| `pnpm pre-commit` | Runs package checks, fixes and builds. Inspect tracked changes and new files before committing. A build does not stage files. |
| `pnpm build --force` | Rebuilds the whole repo. Reproduce the [CI check](../../../../.github/actions/core/ci/action.yml) in a clean candidate checkout with `git status --porcelain --untracked-files=all` after the build. In a dirty workspace compare with a recorded candidate baseline in isolation. |

[CI selection](../../../../.github/actions/core/context/action.yml) uses changes under `apps/api/**` and `apps/manager/**` and event conditions. When selected, lint, format, typecheck and tests are filtered before the unfiltered forced build and cleanliness check. A DB-only or Data-only diff may not trigger CI. Run the affected packages' own checks locally. A clean rebuild cannot establish release, rollout or consumer behavior.

## Feature source paths

The [feature directory layout](../../shared/powercoach-api-contract.md#feature-directory-layout) governs every new feature and the full migration of each existing feature on its next production change. Untouched siblings and descendants may retain their historical layout.

For example, the V1 [exercises routes](../../../../apps/api/src/features/v1/features/exercises/routes.ts) and [exercise service](../../../../apps/api/src/features/v1/features/exercises/service.ts) currently sit beside [schemas](../../../../apps/api/src/features/v1/features/exercises/schemas/index.ts). Use those paths to trace existing behavior. On migration, the corresponding modules belong in `routes/getExerciseCode.ts` and `services/getExerciseCode.ts` with exports through each directory's `index.ts`. Keep source links valid until the files move, then update them to the new locations.

## V1 mounting and generated tags

The app registers the root plugins `helmet`, `sensible` and `error`, then explicitly mounts `v1`. Its definitions form the tree `exercises`, `references`, `coach` (with `roster` and `settings`) and `health`. The local `/code` route belongs to `exercises`. [App assembly](../../../../apps/api/src/app/buildApp.ts) · [V1 definition](../../../../apps/api/src/features/v1/feature.ts)

The version declares the shared [Exercise schema](../../../../apps/api/src/features/v1/schemas/exercise.ts) once. The [exercise lookup response](../../../../apps/api/src/features/v1/features/exercises/schemas/codeResponse.ts) and the [reference collections](../../../../apps/api/src/features/v1/features/references/schemas/response.ts) reference it through the version’s schema barrel. [Health](../../../../apps/api/src/features/v1/features/health/feature.ts) declares its own report schema.

For `GET /v1/coach/roster`, the response header is `x-feature-name: powercoach.v1.coach.roster.feature` and the operation tag is `roster`. The technical plugin `powercoach.v1.coach.context.plugin` provides the coach to both children. Roster requires `REQUEST_COACH` at registration and uses `withCoach` to receive the coach and its inferred query. [Coach definition](../../../../apps/api/src/features/v1/features/coach/feature.ts) · [Context plugin](../../../../apps/api/src/features/v1/features/coach/plugins/context.ts) · [Roster route](../../../../apps/api/src/features/v1/features/coach/features/roster/routes.ts) · [Context tests](../../../../apps/api/src/features/v1/feature.test.ts)

The exported V1 document lists the descriptions for `exercises`, `references`, `roster`, `settings` and `health`, in that order. This historical inventory belongs to the mounted app. The generator test uses controlled definitions for structural guarantees and checks the actual exported JSON generically. Business feature changes leave it unchanged. The Swagger plugin test mounts two example versions to check that the first description survives a duplicate and that an initially undescribed namespace can acquire a description later. [Exported document test](../../../../apps/api/scripts/openapi/generate.test.ts) · [Swagger plugin tests](../../../../apps/api/src/app/plugins/swagger.test.ts)

## Repository surface

The local method name, SQL scope and absence behavior matter more than a domain label. Each method belongs to one flat `Repository` and has a query file and matching test in [app/repositories](../../../../apps/api/src/app/repositories).

| Method | Contract to preserve |
|---|---|
| findCoachByEmail(email) | One coach row or null. |
| findCoachSettingsByCoachId(coachId) | One settings row or null. Both roster and settings use this read. |
| listOrganizationsByCoachId(coachId) | Only linked organizations, ascending ID, empty list when there are none. |
| listAthletesByCoachIdAndOrganizationId({ coachId, organizationId }) | Both numeric filters, ascending ID, empty list for an empty selection. |
| findExerciseByCode(code) | One matching row or null. |
| loadAllReferences() | All ten collections. Most are ordered by ID; movements use disciplineId, sortOrder, id; exercise-muscle pairs use exerciseId, muscleId. |
| isDatabaseOk() | Read the database probe result. Missing rows or a value below one yield false; let SQL errors propagate. |

Use the reusable fixtures for business values and identities, then use IDs actually returned by PostgreSQL for joins or filters. A test that removes or modifies the seeded coach/settings must restore the row even if its assertion fails.

## Review decisions that superseded earlier proposals

| Earlier proposal or red flag | Decision for subsequent work |
|---|---|
| A shared `apiFeatures` root registry or full `*_FEATURE_NAME` strings and header hooks copied into leaves | Mount versions explicitly in `buildApp.ts`. Give each feature its local namespace and let the shared hooks report the owning feature. |
| Exporting `collectFeatureTags` from core for Swagger or testing it directly | Keep tag collection private to Swagger. Exercise it by mounting features and observing the tags in the published document. |
| Flattened hand-authored verbs such as getCurrentRoster, old /me paths, aliases or a versionless operationId | Public names derive from the HTTP path and method. Remove legacy Current naming when it denotes the retired identity endpoint. Keep legitimate business method names; an internal getHealthStatus service and a generated public endpoint serve different callers. |
| get.coach.roster(), api.v1.coach.roster.get(), nested RTK endpoint keys, Kiota, createDataClient | Use flat, versioned RTK keys and public React hooks. No parallel transport, second tree, SDK façade, or maintained compatibility aliases. |
| x-coach-email, coachEmail, header-derived 401s, mock identity fixtures and cache-per-email | Removed end to end. Authentication and selection of a connected coach are a later product decision. The demo coach belongs in its scoped plugin. |
| Drilling resolveCoach through options, importing a parent plugin, calling `getDecorator<Coach>('pouet')` | Share the typed core contract. Require REQUEST_COACH at mount; the handler sees inferred coach and query. The test for a missing decorator exercises Fastify startup. |
| ApiRepository, createApiDb, per-feature Repository types or a nested db.coach.roster namespace | Use Repository and createRepository, with explicit flat method names. Services may still narrow a domain argument such as `Pick<Coach, 'id' \| 'email'>`. |
| Importing getCoachSettings from the sibling feature to read persistent settings | Read the shared repository method directly. Each service owns its own business decisions. |
| registerAppPlugins, separate request-ID constants/createApiDb in app, a global schemas.plugin, an operation-ID helper filed as a plugin | registerPlugins and registerFeatures share app assembly with createBaseApp, createRepository and request-ID constants. The Swagger transform belongs with Swagger and its tests. Register shared schemas at the common ancestor. |
| Dedicated API rules in packages/config, moving core files to appease a boundary rule | Configuration stays neutral. The proposed standard monorepo boundary enforcement and its forced moves were withdrawn. Review actual dependencies without adding an API-specific lint profile or restructuring core. |
| data/src/core, store:generate, openapi.config.mjs, generateReactApi.mts in runtime source, a separate renderPendingQueries helper | Within packages/data-react the RTK feature lives in src/lib/rtk. The executable is scripts/rtk/generate.ts, launched by react:generate. Keep rendering private to the script. Group scripts by theme and use .ts for these scripts. |
| One pending wrapper per endpoint maintained by hand or discovered by regex over generated TypeScript | Derive wrappers from actual eager RTK hooks and emit both modules in generated/. Re-export the enriched API. A mutation-only schema leaves an importable empty pending module. |
| Treating the OpenAPI generation test as the place for HTTP auth/business-status checks | Test structure and references with controlled definitions, and normalization and collisions in Swagger tests. Keep business-specific document checks in independent QA. Observe status codes and serialized fields in server integrations. |

Real auth, deployment of a new version and client cohort switching require their own decisions. Legacy examples in experimental specs do not establish active package exports. Use the consumer package's current export map for verification and scope any spec edit separately.
