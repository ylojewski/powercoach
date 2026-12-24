# Author a persistence contract

Start from the verbatim intent, applicable approved specs, [domain glossary](../../../../docs/domain-glossary.md) and public package or persisted observations. Distinguish current behavior from a PM decision. Leave implementation, tests, migration files and index design to technical roles. Reference approved meanings instead of defining a coach, organization or other shared concept inside a DB spec. When meaning changes allowed states, request a PM decision using the glossary process.

For an incoming dependency, use permitted context to identify the persisted states, relationships, preservation or TypeBox guarantees needed. Keep settled decisions and delivered guarantees. Leave HTTP policy and consumer workflows to their owners.

Use `PQ-*` for outcomes such as the fate of existing assignments with no valid destination. During delivery request feasibility evidence from `db-dev-advice` through a routed `TQ-*`. An implementation gap within DB belongs to this delivery.

## File and scope

A domain spec can describe the public shape of a field. Keep changes to generic generation guarantees in transverse scope and respect the [TypeBox test boundaries](../../shared/powercoach-db-contract.md#typebox-test-boundaries).

Use `packages/db/docs/specifications/<domain>.md` with lowercase kebab-case segments, optionally nested by domain. Use `transverse/<topic>.md` for cross-cutting consumer guarantees such as TypeBox generation. Keep one coherent contract per file. Use a single H1 after the opening metadata, with only `revision: 1` and `date: YYYY-MM-DD` between `---` delimiters. Use the actual approval date and advance an existing revision by one for an approved contract change. Editorial corrections retain their revision. A schema migration number, API version and package version each have a separate purpose.

Follow the [French specification rules](../../shared/delivery.md#specification-language). Use these sections once, in order.

1. `## Overview` names the consumers, outcome and scope. Link relevant approved definitions.
2. `## Public Contract` describes durable outcomes. Start separate lines with the labels below and put a concrete guarantee on each line. Expand beneath them only where needed.
   - `Allowed states:` identify records, stable identity, relation direction and cardinality at both ends, scope of uniqueness, optional links, defaults, ranges and units when relevant.
   - `Rejected states:` distinguish absence, nulls, invalid values and combinations of valid records that are forbidden. Describe updates, removals and any agreed effects on related records.
   - `Preservation:` specify what happens to previously valid data, ambiguous records and existing links during upgrades. State unchanged scope or lack of historical data when applicable.
   - For a transverse contract use `Consumers:` and `Guarantees:` instead. Name the public package, exported operations, key correspondence, behavior on addition and removal, nullable or optional fields and compatibility where relevant.
3. `## Examples` uses `### EX-001 - Conserver une affectation existante`. Include `Context:`, an action or upgrade, `Expected behavior:` and one `Covers: UC-001, UC-002` line. Use synthetic values and inspectable before/after states.
4. `## Use Cases` uses `### UC-001 - Préserver les liens existants`. Start separate lines with `Given`, `When` and `Then` in order. Cover each UC from an example. Retain stable IDs and append new IDs in increasing order.

For example, distinguish “each assignment requires an existing coach and organization” from “the assigned organization must belong to that coach’s memberships”. An attempt to pair two existing records across different memberships distinguishes the guarantees. A separate preservation example can show what happens when the original coach has multiple eligible organizations. Have the PM decide the required outcome before describing the migration.

## Decision and handoff

Request explicit PM approval of the behavior, examples, preservation and revision. In delivery include the proposed ticket in `Product Questions`. Prepare the content privately so the line references in `proposal` will match the final file. Preserve that approved object exactly as `ticket`. Keep unresolved proposals outside the approved spec. A prior decision applies only to its precise scope. On an accepted `SQ-*` revise only the accepted scope and retain the original decision. Keep SR, delivery artifacts, test details and implementation paths outside the spec.

After approval write the bounded document and validate it from the root using the [repository toolchain](../../shared/delivery.md#toolchain).

~~~sh
node .agents/skills/db-po/scripts/spec/validate.ts packages/db/docs/specifications/<domain>.md
~~~

Replace the path with the approved file. Check the substance separately. In delivery, return `Specification Ready` with the scoped ticket as described in [DB artifacts](../../db-delivery/references/artifacts.md).
