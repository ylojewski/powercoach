# Manager Spec Authoring Policy

## Source Reading

Read in this order:

1. The supplied PM Intent and answers verbatim. Keep Markdown inside PM input, separate from control fields.
2. `docs/glossary.md` and approved definitions in `docs/domain-glossary.md`.
3. Existing manager specs under the current manager working directory's `docs/specs`.
4. `$manager-stack` when UI behavior or components are involved.

Keep Manager source, tests and QA reports outside authoring. For an accepted `SQ-*`, use only the routed `Spec Questions` and verbatim PM decision.

For unresolved questions about current Manager routes, module boundaries, public data, existing behavior or folder ownership, emit `Technical Question For manager-dev` and stop. Use the public evidence already supplied for delivered capabilities.

## Spec Files

Before writing a new or revised public spec, return the intended behavior, revision and ticket scope in `Product Questions` and obtain an explicit PM go. In delivery this goes through the coordinator. Approval of a dependency intent authorizes routing only. Keep the dependency ledger, role artifacts and approval history outside the public spec.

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

Follow the [French specification rules](../../shared/delivery.md#specification-language). Preserve PascalCase feature names. Describe the Manager experience and the public inputs and outcomes it uses.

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

For a new spec use `From revision: none`, `To revision: 1` and `SR-001`. Each approved public change advances the current revision `n` to `n + 1`. The number in `SR-###` always matches `To revision`. Each scope item describes the approved product change.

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
```

Append the complete [revision ticket](#revision-ticket) to `Feature Spec Ready` after any active assets.

In delivery, for a confirmed external dependency follow [question routing](question-routing.md#dependencies) and return a standalone [Dependency Intent](../../shared/dependencies.md). Keep the active ticket in Delivery state. Resume the affected spec on delivery or PM reassessment.

Follow the [Manager artifact rules](../../shared/powercoach-manager-contract.md#global-delivery-rules) for control fields and active assets.
