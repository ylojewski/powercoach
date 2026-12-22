# Powercoach UI Contract

This is the shared authority contract for design-system delivery in `packages/ui`.

Use the [shared delivery rules](delivery.md). For dependencies in either direction use the [dependency protocol](dependencies.md) with scope `ui`. Consult the [domain glossary](../../../docs/domain-glossary.md) for shared product terms.

## Authority

Read these sources in order. They own separate contract domains; they are not
override layers:

1. The approved spec owns product purpose, public behavior, copy, states, examples, use cases, and motion.
2. This contract owns cross-component Powercoach UI rules.
3. `$ui-stack` owns documented Base UI semantics, accessibility, keyboard behavior, state attributes, CSS variables, render overrides, and lifecycle behavior when the approved spec declares Base UI alignment.
4. The public `.test.tsx` file is the executable translation of the approved spec. It never overrides the spec or this contract.

A conflict exists only when two sources make incompatible claims inside their
owned domains. Omitted detail is not a conflict. If owned claims conflict,
return `Blocked`; do not choose a winner or weaken either contract.

## Toolchain

Use the [repository toolchain](delivery.md#toolchain) and work in `packages/ui`. The [PM advice export](pm-intent.md) and approved domain glossary entries use their own paths.

## Global Rules

- Use plain text without backticks in generated control messages, including fields, questions, findings and paths. Preserve verbatim PM input within its delimiters.
- During delivery, only `ui-delivery` routes local roles. Return delegated work to that coordinator. Never contact siblings, other subagents or external threads. Use technical and inspection skills within the authorized role.
- Report a missing capability through the current artifact or `Blocked`. Only `ui-po` proposes a standalone `Dependency Intent`. Keep active assets in its decoded intent. The [host](../delivery/SKILL.md) handles approval and supplier dispatch. Incoming requests require their own UI spec decision and independent rendered QA.
- Use only permitted public evidence when consuming another area or UI family. Verify the target's observable composition without repeating supplier checks.
- Public spec frontmatter has only `revision` (positive integer) and `date` (`YYYY-MM-DD`).

## Revision ticket

Each approved spec creation or public-contract change produces one ticket. Copy it verbatim in each downstream result for that ticket. Use `none` → `1` for new specs, then increment by one. The local `SR-###` matches the target revision and never appears in `Addresses`. Follow the [scope and line-reference rules](../ui-po/references/spec-authoring-policy.md#revision-metadata).

~~~text
Spec Revision Ticket
- ID: SR-###
- Spec: packages/ui/docs/design-system/<components-or-animations>/<Name>.md
- From revision: <none or positive integer>
- To revision: <positive integer>
- Reason: <reason>
- Scope:
  - <approved public change>. Spec changes: lines <line-range>.
- Non-scope:
  - <unchanged behavior or none>
~~~

A [linked batch](../ui-delivery/references/orchestration.md#linked-sr-batch) requires explicit PM authorization or a documented technical dependency confirmed by `ui-delivery`. Retain one result per qualified ticket (`<spec-path>#SR-###`), including when local IDs repeat. Never merge, renumber or rewrite tickets. A single [blocker](#shared-blocker) with active assets and no tickets interrupts the entire batch.

## Visual evidence

`ui-delivery` maintains the [active assets annex](delivery.md#manager-and-ui-envelopes). Insert it once after the main fields, before any batch or ticket.

Inspect every image directly. Use sampled or consecutive video frames for motion and timing. Return `Blocked` if inspection fails. Evidence clarifies intent. Only the spec, PM decisions, this contract and imported Base UI semantics authorize behavior.

## Design System rules

- Coss is legacy input, not a compatibility target.
- Powercoach state APIs follow the approved spec. When the approved spec
  requests uncontrolled usage and the wrapped Base UI primitive documents the
  matching uncontrolled API, expose the Base UI controlled and uncontrolled
  pairs using Base UI names and semantics. Do not invent custom uncontrolled
  APIs.
- Powercoach UI uses square geometry. Do not introduce radius tokens or `rounded-*` classes.
- Public component and reusable animation family names and lifecycle files use PascalCase.
- A component with one public part uses the component name directly in its
  public API, examples, tests, stories, and implementation export. Do not
  introduce `.Root` or `<Name>Root` for single-part components. Reserve `Root`
  only for components whose public anatomy has at least two parts.
- Animation engine is a public contract. When a PM intent creates or changes
  animation behavior, the approved spec must name the PM-specified engine:
  `CSS` or `Motion`. Do not infer, substitute, or switch engines.
- Named reusable animation families end with `Animation`, live under `src/animations`, expose their documented `data-motion` contract, and use the engine named by their approved spec.
- Powercoach UI design-system delivery does not target SSR, server rendering,
  hydration, pre-hydration, or server/client mismatch behavior. Do not create
  specs, revision tickets, `UC-*`, `EX-*`, public tests, stories, QA checks, or
  implementation safeguards for those topics. If Base UI documentation mentions
  them, treat that material as out of scope unless the PM/user explicitly
  changes this global rule.
- When the PM intent or approved spec says to use an existing Powercoach UI
  component, consume that component through its public API as an application
  would. Do not recreate it by copying its CSS, tokens, markup, variants,
  behavior, or internals. If the requested composition is impossible or
  conflicts with another contract, return `Blocked` instead of working around it.
- A component that consumes a named reusable animation composes that animation instead of reimplementing it.
- Cross-family coordination must go through documented public APIs, documented
  public `data-*` attributes, documented public CSS variables, or Base UI
  contracts. Do not create private protocols between families through
  undocumented attributes, class names, selectors, DOM shape, CSS variables,
  refs, magic values, or tests. If a family needs a public surface that does not
  exist, return `Blocked` or route the required specification question instead
  of smuggling an internal contract.
- Every documented `EX-*` example has a consumer-facing Storybook story with the controls and visible probes needed to inspect it.
- Do not add user-observable behavior absent from the approved spec or a global rule in this contract.
- The mandatory category rules in [visual-language.md](../ui-dev/references/visual-language.md) are global rules. Apply and QA them only for the categories that file explicitly names.
- Public examples and tests must use an import path that the package actually exposes.

## Shared Blocker

Every delivery role uses this shape:

```text
Blocked
- Role: <delivery role or inspection>
- Target: <component, animation, manager, or storybook>
- Reason: <one precise reason>
- Resume with: <information, correction, or capability needed>
```
