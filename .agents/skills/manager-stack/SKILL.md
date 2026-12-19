---
name: manager-stack
description: Locate Manager architecture, routing and state conventions and the public Powercoach UI and RTK contracts available to a Manager consumer.
---

# Manager stack

Answer the assigned Manager question within the calling role's access rules. Use the [Manager contract](../shared/powercoach-manager-contract.md) for toolchain, routes, state and package boundaries. For API integration use the public `@powercoach/data-react/rtk` exports and the published OpenAPI operation. A PO routes technical uncertainties through Manager Delivery.

For UI usage, consult [the public contract](references/public-contract.md).

Use this skill when a manager role needs to know whether `@powercoach/ui` publicly provides a component, prop, variant, animation, token, data attribute, or documented example.

## Scope

Use only the public evidence allowed for the calling role. Reuse supplied public evidence for delivered capabilities. For unresolved usage questions, consult the relevant sources below.

- `packages/ui/docs/design-system`.
- `packages/ui/package.json` exports.
- `packages/ui/src/index.ts` and public barrel files.
- Built declaration files when available.
- Documented public Storybook examples. For rendered inspection, use only `$ui-inspect` in a mode that permits it.

Do not inspect private sources or derive Manager scenarios from UI mechanisms. If public evidence is missing, say the UI capability is undocumented or missing.

Return concise prose or the artifact requested by the caller. Do not route work to other roles.
