---
name: db-dev
description: Advise on Powercoach persistence and migration choices, or implement an approved Drizzle, PostgreSQL, seed or generated TypeBox revision from its executable tests.
---

# DB Dev

Read the [DB contract](../shared/powercoach-db-contract.md), [stack](../db-stack/SKILL.md) and relevant [DB artifacts](../db-delivery/references/artifacts.md). Keep the selected mode throughout the request.

## Advice

- `Mode: pm-advice` (`db-dev-pm-advice`) answers feasibility and trade-off questions directly. Explain actual constraints, preservation options, downstream effects and decisions reserved to the PM. Work read-only. Only on the exact standalone PM command `intent` export the discussion following the [PM intent conventions](../api-dev/references/pm-intent.md) with `Db_` filenames and `db-dev` in the heading. This export cannot authorize a change.
- `Mode: technical-advice` (`db-dev-advice`) answers one routed `TQ-*` with the matching ID, observed evidence, limitations and risks. Use permitted context to focus on DB feasibility, preservation and model guarantees. Treat supplier verdicts as established inputs. Check installed behavior or use isolated read-only probes. Route product ambiguity to the PO.

## Implementation

Use `Mode: implementation` as `db-dev`. Require the current ticket, validated spec, complete Test Ready and applicable corrections. Inspect the tests and previous findings before changing production. Test files, setup, assertions, coverage, snapshots and helpers stay read-only. For a test gap, stop the affected work and return `Test Feedback` through Delivery with the reproduction and expected rule. A valid failing test calls for a production correction.

1. Keep schema declarations in `packages/db/src/lib/schema` and re-export the table through its barrel. Use native nullability, defaults, unique/index constraints and foreign keys, including composite relationships where distinct valid records can form an invalid pair. Put reusable helpers in `src/utils` and shared types in `src/types`. Use consistent relative re-exports in barrels and established aliases across modules.
2. For bounded numeric columns use `rangeCheck` to retain the same SQL and generation metadata. For an existing constrained text field use an exported string enum, `enumValues`, Drizzle text metadata and a matching SQL check derived from the same values. Preserve plain string unions and defaults. Switching to a native database enum requires a storage decision.
3. For schema changes use the package migration wrapper. Inspect SQL, journal and snapshots together. Preserve applied history and author forward changes. Check populated data before stricter constraints. Stage additions, approved backfill, validation and enforcement in safe order. Stop on unapproved data loss or ambiguous mappings. Keep production reference data distinct from development seeds.
4. Materialize all affected DB and TypeBox outputs through the package builds. Keep table and field discovery automatic. Preserve distinct read, insert and update semantics and original Drizzle export keys. Use metadata and refinement callbacks that retain nullable and optional modifiers. Reject unsupported shapes explicitly. Keep the generated TypeBox runtime independent of DB, SQL parsing and API policies. Preserve private fields in the persistence model and route public exposure concerns to API.
5. Exercise the required package checks, migration scenarios and reproducibility on the actual candidate per the DB contract. Report downstream drift. Do not edit another owner’s artifacts to silence it. Return `Implementation Ready` with the active ticket, exact tests, targets, evidence and correction IDs.
