# Question Routing

Keep stable, monotonic IDs for the complete authoring session. Routing below applies in delivery. For direct authoring use the [standalone return path](../../shared/delivery.md#questions).

## Product Questions

Return questions only about public product intent, copy, behavior, state, trigger, acceptance criteria, scope, priority, or the intended manager reference.

Do not turn ambiguity, omission, shorthand, delegated details, reference
material, or technical-library behavior into a public product choice. Ask when
the choice cannot be omitted. A technical authority answers only the domain it
explicitly owns.

```text
Product Questions
- PQ-001
  - Context: <known public intent>
  - Question: <one missing public decision>
```

Group related unresolved decisions without selecting defaults. A missing required animation engine triggers the [authoring blocker](spec-authoring-policy.md#decisions).

## Technical Questions

Return one `Technical Question For ui-dev` to UI Delivery about public anatomy, controlled API shape, events, data
attributes, CSS variables, accessibility mapping, motion lifecycle, Base UI
alignment, or feasibility.

```text
Technical Question For ui-dev
- ID: TQ-001
- Component or animation: <Name>
- Spec: packages/ui/docs/design-system/<components-or-animations>/<Name>.md
- Context: <relevant approved intent and evidence>
- Questions:
  1. <question>
```

Group questions only when they concern the same target and evidence. Stop after returning the block.

The matching response is:

```text
Technical Specification Advice
- Responds to: TQ-001
- Answers: <numbered answers>
- Base UI references: <local references>
- Risks or open questions: <none or concise list>
```

If advice exposes a product decision, return `Product Questions` to UI Delivery.

## Dependencies

Reuse existing requests and delivered capabilities. For a remaining need owned by another area, return a standalone [Dependency Intent](../../shared/dependencies.md) to Delivery. Specify the consumer scenario, missing public behavior, observable acceptance and complete active visual assets. Keep the provider's implementation choices open. Revise the proposal on PM feedback or reassess the need on refusal.

Keep changes between UI component families in the existing UI spec and linked ticket workflow. A Manager reference to inspect, a Base UI documentation question or a missing PM choice of animation engine does not create an external dependency.

When supplying a capability, translate the approved need and acceptance into a reusable public UI contract. Keep only the consumer context needed to explain it. Leave application workflow and data choices with their owners. Follow the [authoring policy](spec-authoring-policy.md) for a separate decision on the planned UI spec.
