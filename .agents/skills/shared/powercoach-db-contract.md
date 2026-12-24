# Powercoach DB contract

Use the [project glossary](../../../docs/glossary.md), [domain glossary](../../../docs/domain-glossary.md), [shared delivery rules](delivery.md) and [dependency protocol](dependencies.md). Apply the access limits of the current role to every reference. The [DB stack](../db-stack/SKILL.md) locates current evidence. The [DB handoffs](../db-delivery/references/artifacts.md) define local inputs and outputs.

## Authority and ownership

- Yann owns product intent and specification decisions unless he explicitly delegates. A DB specification describes allowed and rejected states, persistent relationships and what must survive change. A shared definition belongs in the domain glossary with its own approval. Product decisions about ambiguous rows, retention or migration outcomes go to the PM. Feasibility and storage design are technical questions.
- DB owns `packages/db` (Drizzle, PostgreSQL, migrations, seeds and package exports) and `packages/data-typebox` (generation and published DB models). A generated insert/update model describes data shape. API owns authorization, projections, write policies, repository queries, HTTP, OpenAPI and `packages/data-react`. Manager and Design System own their respective consumers and UI contracts. Report downstream impact through `db-delivery`. The host routes approved requests to the owning area.
- `db-tdd` alone owns test changes across both DB packages, including support, fixtures, snapshots, discovery and coverage controls. `db-dev` owns production sources and generated outputs. Preserve other owners’ changes and package boundaries. Shared configuration and fixture libraries can affect multiple owners. Coordinate before changing them.

### TypeBox test boundaries

Keep business invariants, named entities and scenario fixtures in `packages/db` tests. Every test in `packages/data-typebox`, including under `test/`, must check generic generation or structure. This applies to test helpers, fixtures, snapshots and type assertions too. Discover tables, columns and constraints from public Drizzle metadata. Never single out a business table, field, value or use case. The rule applies even with a transverse grant.

Use the generator suite for reproducibility and structural parity, and the published model suite for runtime and inferred types across select, insert and update. A domain ticket cites unchanged generic coverage in `impact`. A gap in generation coverage needs explicit transverse scope and a file-specific TDD grant. The inventory protects the entire package's test paths. Source Review must return `Review Ko` for any business test in the package, regardless of path or passing checks.

## Contract boundaries

Use [approved specifications](../db-po/references/authoring.md) for intent and expected outcomes. Compare the candidate with its real baseline. Pre-existing behavior and migration history are evidence for a question, never implicit approval to redefine an invariant. Preserve the stable identity of an existing row across migrations unless the approved contract says otherwise.

| Surface | Evidence |
|---|---|
| An invariant spans records | Write valid and invalid states to isolated, migrated PostgreSQL. Read back the original and dependent rows after each attempt. A field schema cannot settle a foreign key or uniqueness claim. |
| A migration preserves data | Exercise a fresh install and upgrade a representative populated baseline. Compare identifiers, relationships, values, loss and counts against the approved mapping. |
| A seed establishes a state | Run the actual seed entry point on a disposable migrated database. Verify the resulting rows and links by stable keys. |
| A field is nullable, optional, bounded or enumerated | Compare DB behavior, a real Drizzle read/write or inferred type where relevant, and all affected compiled TypeBox maps. |
| A consumer contract changes | Build DB and TypeBox in dependency order. Verify their compiled public exports and report affected consumers. API owns repository, HTTP, OpenAPI and RTK checks. |

## Database targets

DB publishes `targets` and `DatabaseTarget` from `@powercoach/db`. Each target is the exact suffix of one Drizzle tag after removing its numeric prefix and first underscore. Follow journal order. Preserve existing snake_case suffixes. For new steps choose a unique camelCase name describing the change, such as `coachRegistration` then `coachRegistrationEmailVerification`. Reuse the existing target when DB state is unchanged. Never move a published target or automatically append a version to resolve a collision.

Keep Drizzle's native numbering. Pair `migrations/0001_coachRegistration.sql` with `seeds/0001_coachRegistration.ts` only if the feature contributes demo data. For demo data alone, generate a custom migration with no schema change. Production reference data belongs in SQL. Each seed must work on its original schema and preserve existing identifiers and local edits when adding missing demo rows.

For a disposable test database, `migrateTo` from `@powercoach/db` applies each pending migration followed immediately by its optional matching seed through the target inclusive. Loading or running an existing seed must fail visibly on error. Keep branch names, the current demo and individual scenario fixtures out of this sequence.

## Isolation and verification

Use a disposable PostgreSQL instance and a unique database for all mutable checks. Use the shared harness connection or pass its explicit `DATABASE_URL` to subprocesses. Verify the target before each run. Keep credentials and real personal data out of fixtures and evidence. Close clients and clean up only resources created for the probe. Never run `db:drop`, `db:reset` or `db:down` against an existing development or shared environment. A local command can inherit a live connection string. A missing test database is a concrete blocker for required database evidence.

Only DB Delivery [synchronizes local development](../db-delivery/references/local-development.md) after successful isolated QA. A local database never supplies test or QA evidence.

For each affected DB or TypeBox package run its format, lint, typecheck, test and build scripts with the [repository toolchain](delivery.md#toolchain). Build dependencies first when checking compiled exports. Preserve the 100% measured coverage gates. DB excludes schema and seed directories from measurement, TypeBox excludes generated sources, and the shared config excludes barrels. Exercise contracts directly even when excluded. Keep test modules outside Drizzle Kit’s schema directory. For generated changes, rerun builds from the same candidate and compare the actual versioned outputs, including new files. Review and QA work in disposable copies that include the uncommitted candidate when a check writes files.
