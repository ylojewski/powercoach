# Manager Spec Authoring Policy

## Source Reading

Read in this order:

1. PM Intent and active PM answers verbatim.
2. `docs/glossary.md` and approved definitions in `docs/domain-glossary.md`.
3. Existing manager specs under the current manager working directory's `docs/specs`.
4. `$manager-stack` when UI behavior or components are involved.

Do not read manager implementation, tests, or QA artifacts. Tests are downstream executable contracts. Source and rendered evidence confirm implementation facts, but `manager-po` does not gather them directly.

For unresolved questions about current Manager routes, module boundaries, public data, existing behavior or folder ownership, emit `Technical Question For manager-dev` and stop. Use the public evidence already supplied for delivered capabilities.

## Spec Files

Before writing a new or revised public spec, present the intended behavior, revision and ticket scope in `Product Questions` and obtain an explicit PM go. Approval of a dependency intent authorizes routing only. Keep the dependency ledger, role artifacts and approval history outside the public spec.

Write specs under:

```text
<manager-workdir>/docs/specs/<Feature>.md
```

Start every spec with frontmatter containing only:

```yaml
---
revision: <positive integer>
date: YYYY-MM-DD
---
```

Write new and revised specs in French, including headings, example descriptions and use cases. Preserve PascalCase feature names, identifiers, required technical markers and approved UI copy. Describe the Manager experience and the public inputs and outcomes it uses.

Recommended sections:

- Vue d’ensemble
- Points d’entrée
- Comportement
- États
- Données et API
- Accessibilité
- Exemples
- Cas d’utilisation
- Hors périmètre

Use `EX-###` for examples and `UC-###` for use cases. Keep examples consumer/user oriented. Do not add SSR, hydration, pre-hydration, or server/client mismatch scenarios.

## Revision Ticket

Every new spec or approved public-contract change returns one `Spec Revision Ticket`.

```text
Spec Revision Ticket
- ID: SR-###
- Spec: <manager-workdir>/docs/specs/<Feature>.md
- From revision: <number or none>
- To revision: <number>
- Reason: <why this revision exists>
- Scope:
  - <user-visible behavior change>
- Non-scope:
  - <explicitly unchanged behavior or none>
```

The `SR-###` number matches `To revision`. Scope items describe the product change, not the authoring task.

## Authoring Results

Return one of these artifacts.

```text
Product Questions
- PQ-001
  - Context: <why the answer is needed>
  - Question: <numbered PM question>
```

```text
Technical Question For manager-dev
- ID: TQ-001
- Spec: <manager-workdir>/docs/specs/<Feature>.md
- Context: <technical uncertainty>
- Questions:
  - <question>
```

```text
Feature Spec Ready
- Spec: <manager-workdir>/docs/specs/<Feature>.md
- Approval: explicit PM/user go
- Addresses: <none or SQ-* IDs>

Spec Revision Ticket
...
```

For a confirmed external dependency, follow [question routing](question-routing.md#dependencies) and return a standalone [Dependency Intent](../../shared/dependencies.md). Keep the active ticket in Delivery state. Resume the affected spec on delivery or PM reassessment.

Do not include backticks in local delivery artifacts.
