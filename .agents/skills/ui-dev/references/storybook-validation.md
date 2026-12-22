# Storybook Stories

## Storybook

Give every new public visual component and reusable animation a PascalCase story file alongside its [family assembly](component-conventions.md#family-structure), using `src/components/<Name>/<Name>.stories.tsx` or `src/animations/<Name>/<Name>.stories.tsx` respectively.

For an existing public visual component, update the story when implementation changes affect visuals, states, interaction, accessibility states, or responsive behavior.

When a component or reusable animation spec contains public examples with `EX-*` IDs, implement one Storybook story per example. Preserve the example ID in the story name or story parameters so review can trace docs to Storybook.

Example stories should use the documented consumer-facing API, not private leaf imports or internal helpers. If an example cannot be represented in Storybook, return the shared `Blocked` artifact.

Stories should cover the meaningful public states from the spec and handoff, including ready, disabled/unavailable, loading/progress, selected/pressed/open/invalid states when applicable.

Stories must expose useful Storybook controls for public props whenever controls make the documented behavior easier to inspect. Avoid stories that hard-code every relevant prop with no way to exercise the example.

When an example demonstrates callbacks, event details, state changes, completion, or other outcomes that are not directly visible, render visible probes in the story DOM. Prefer event logs, status text, counters, current-state readouts, or last-event summaries. Do not use `console.log` as the only observable result.

Do not perform visual QA in this skill. Do not open Storybook or the manager for QA. The independent `ui-qa` subagent owns QA through `$ui-inspect`, `$manager-inspect`, and `$ui-inspect-animation` after implementation. This skill owns making the stories inspectable.

## Required Package Checks

Before finishing component work, run from `packages/ui`:

```text
pnpm lint
pnpm format
pnpm typecheck:src
pnpm typecheck:test
pnpm test
pnpm build
```

`ui-tdd` owns public behavior tests from specs. This component skill still owns internal unit tests for changed utils/constants/hooks/variants when they are needed to keep package coverage green.

Do not lower, skip, or bypass coverage thresholds. Every source file created or modified in the target family must report 100% branches, functions, lines, and statements. Add focused internal tests when public tests do not cover implementation internals.

Require passing target tests and build, complete stories, and clean lint, format and typechecks for every target and changed barrel. Apply the same gate to all members of a linked batch together. Ignore unrelated failures only when they leave the target result verifiable. Keep unrelated files untouched.
