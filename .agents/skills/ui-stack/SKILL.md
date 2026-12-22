---
name: ui-stack
description: Look up Base UI 1.9 contracts, accessibility, composition, lifecycle and utilities for Powercoach UI in the local documentation snapshot.
---

# UI Stack

Answer the calling role’s Base UI question from `@base-ui/react@1.9.0`. Retain the role’s access limits.

## Hard Scope

- Serve the vendored Base UI 1.9 documentation snapshot from `references/base-ui-1.9`.
- Do not implement Powercoach components, tests, stories, specs, or migrations.
- Use only the local documentation. Do not fetch `base-ui.com`.
- Do not rely on memory when local Base UI docs exist.
- If the local snapshot is missing a required page, report the missing local ref instead of guessing exact API behavior.

## Start Here

1. Read [references/base-ui-1.9/index.md](references/base-ui-1.9/index.md)
   completely to know the available documentation surface.
2. Use headings and `rg` within that snapshot to locate the API, accessibility,
   state, lifecycle, or utility sections required by the caller.
3. Read each selected section completely, including any immediately referenced
   constraints. Do not load unrelated demos or API parts.

## Routing

- Component API, anatomy, data attributes, CSS variables, accessibility, render overrides: read the relevant local component page plus local handbook pages.
- Composition or render overrides: read local composition, customization, TypeScript, and primitive docs.
- Animation, open/closed lifecycle, mounted or unmounted behavior, transition attributes, or Motion integration: read the local animation handbook and relevant local component page.
- Prop merging and className composition: read the local `react/utils/merge-props.md` page.
- Forms: read the local forms handbook and relevant Field, Form, Input, Select, Checkbox, Radio Group, or Number Field docs.

## Output

Return the relevant documented guarantees to the caller. Flag missing or contradictory references. The caller integrates this evidence into its own deliverable.
