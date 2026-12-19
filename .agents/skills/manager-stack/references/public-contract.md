# Powercoach UI Public Contract

Powercoach UI is consumed by manager through `@powercoach/ui`.

## Public Sources

Use these as consumer contract:

- public specs under `packages/ui/docs/design-system/components` and `packages/ui/docs/design-system/animations`;
- package exports in `packages/ui/package.json`;
- exported symbols from `packages/ui/src/index.ts`;
- public namespace/barrel files that are exported by `src/index.ts`;
- Storybook examples only when they are documented as consumer-facing examples.

## Private Sources

Do not use these as consumer contract:

- component internals;
- private utilities;
- private CSS class names;
- undocumented `data-*` attributes;
- DOM shape;
- tests;
- implementation-only stories;
- Base UI internals.

## Answering Manager Roles

When the capability exists, explain how to use it from the supplied evidence or relevant public import and spec. Do not rerun Design System checks.

Report a missing or undocumented capability to Manager Delivery through the calling role. Avoid local workarounds. Reuse an existing request for a discrepancy. Only `manager-po` proposes a [Dependency Intent](../../shared/dependencies.md) for a new need.
