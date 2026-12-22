# Powercoach Manager Contract

Shared authority contract for manager delivery.

Use the [shared delivery rules](delivery.md). For dependencies in either direction use the [dependency protocol](dependencies.md) with scope `manager`. Consult the [domain glossary](../../../docs/domain-glossary.md) for shared product terms.

## Authority

Read these sources in order. They own separate domains:

1. The approved manager spec owns product behavior, copy, routes, states, workflows, examples, and use cases.
2. This contract owns cross-feature manager architecture, scope, tooling, and delivery rules.
3. `$manager-stack` owns the public consumer contract of `@powercoach/ui`.
4. The API owns HTTP and its generated client. Manager consumes `@powercoach/data-react/rtk`.
5. The public manager tests are the executable translation of the approved spec. They never override the spec or this contract.

If owned claims conflict, return `Blocked`. Do not choose a winner or weaken either contract.

## Scope

- The product is `manager`.
- The current working directory is `apps/manager`.
- The manager is a SPA. Do not create specs, tests, implementation safeguards, review findings, or QA checks for SSR, hydration, pre-hydration, or server/client mismatch behavior.

## Toolchain

Use the [repository toolchain](delivery.md#toolchain) for all package commands and validators.

## Folder Roles

- `apps/manager/src/app`: global composition, router, layout, sidebar, panels, bootstrap, and app store.
- `apps/manager/src/core`: reusable infrastructure, RTK Query integration, root reducer, routed drawers, hooks, utils, and shared types.
- `apps/manager/src/features/<domain>`: product vertical slices. Keep domain components, hooks, store, constants, types, and utils inside the feature unless they are genuinely shared.
- `apps/manager/src/styles`: manager-only global styles.
- `apps/manager/src/assets`: manager-only assets.
- `apps/manager/test`: manager test setup and utilities.
- `apps/manager/scripts/vercel`: deployment artifact generation.
- `apps/manager/docs/intents`: exported manager PM intents.
- `apps/manager/docs/specs`: approved manager product specs.
- `apps/manager/.artifacts/manager`: temporary delivery and rendered-QA evidence.

## Architecture

- The URL is the canonical product context for coach/athlete scope, active route, active panels, and drawers.
- Redux and RTK Query own API cache and shared client state, not navigation.
- `app` composes vertical slices from `features` and owns the global shell.
- Drawers are overlay routes using background location.
- Only approved features in the current manager working directory belong to active delivery.
- When evolving toward real pages plus Rails, distinguish business route from presentation: React Router owns the page; Powercoach UI owns only transition and presentation components.

## API consumption

Use the exported hooks, types and `apiSlice` from `@powercoach/data-react/rtk`. Preserve the existing slice in the core reducer and its middleware in `src/app/store`. Avoid a second client, copied wire types, private generated paths or access to DB and TypeBox models. API owns generation in `packages/data-react`. If an export looks stale during integration, use the built client and public OpenAPI operation to distinguish a missing build from a missing API capability.

## UI Consumption

The manager is always a strict consumer of `@powercoach/ui`.

- Use Powercoach UI components through their public API as an app would.
- Do not copy UI CSS, tokens, markup, variants, data attributes, DOM shape, selectors, refs, behavior, or internals.
- Do not create local hacks for missing UI behavior.

## Missing and incoming capabilities

For API and UI dependencies, use only public evidence allowed for your role. Keep specs, tests, Review and QA focused on Manager choices and observable integration. Never infer scenarios from how a supplier implements its contract or repeat its checks.

Report a gap through the current role's artifact or `Blocked` with the missing capability and consumer scenario. Only `manager-po` drafts a `Dependency Intent`. During delivery, send the proposal through `manager-delivery` to the host for PM approval and dispatch. When Manager supplies a capability, the approved request enters normal Manager authoring, spec approval, TDD, implementation, Review and rendered QA.

## Global Delivery Rules

- Use plain text without backticks in generated control fields. Preserve verbatim PM content within its delimiters. A standalone `Dependency Intent` uses the shared JSON format. Preserve the active visual assets block verbatim inside its decoded intent.
- During delivery, return delegated work only to `manager-delivery`. Only that coordinator routes local roles. Workers must never contact other agents or threads.
- Apply the [active asset rules](delivery.md#area-handoff) until completion or explicit withdrawal. Preserve the full block verbatim in every prompt and artifact. Inspect all assets after identifying scope. For motion or timing use consecutive or sampled video frames.
- In each downstream result for an [approved revision ticket](../manager-po/references/spec-authoring-policy.md#revision-ticket), put the main fields first, then any active assets, then the matching ticket verbatim.
- Do not add user-observable behavior absent from the approved spec, a PM answer, this contract, or the public UI contract.
- If implementation would require bypassing a public UI or API contract, violating Manager architecture, or changing a spec outside the current ticket, return `Blocked`.

## Checks

Run manager commands from `apps/manager`.

- `pnpm lint`
- `pnpm format`
- `pnpm typecheck`
- `pnpm test`
- `pnpm build`

TDD may intentionally leave new tests red. Dev and review must distinguish expected red TDD tests from unrelated failures.

## Shared Blocker

Every manager delivery role uses this shape:

```text
Blocked
- Role: <manager role or inspection>
- Target: <feature, route, module, or manager>
- Reason: <one precise reason>
- Resume with: <information, correction, or capability needed>
```
