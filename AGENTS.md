# Powercoach Agent Instructions

Scope: repository root.

Project capabilities live in `.agents/skills`.

For delivery across Powercoach, Yann is the PM unless he explicitly delegates that role. Read [the common delivery contract](.agents/skills/shared/delivery.md) with the relevant area contract. Follow [the dependency protocol](.agents/skills/shared/dependencies.md) whenever one area needs work from another. The requesting PO proposes the intent. Ask Yann about each proposal, allow reformulation or refusal and route only the approved wording. The supplier spec requires its own approval.

Read [the project glossary](docs/glossary.md) for project, product, role and workflow terminology. Its names and aliases are authoritative. For shared business meaning, consult [the domain glossary](docs/domain-glossary.md). Only use definitions approved by Yann as shared product rules.

For `packages/ui` design-system work, use the relevant root capability:

- Read `.agents/skills/shared/powercoach-ui-contract.md` as the common authority contract for every delivery role.

- `design-system-base-ui` for local Base UI 1.9 docs, API, accessibility, data attributes, animation lifecycle, render overrides, and utilities.
- `design-system-specifications` for spec authoring in `ds-po` and independent implementation QA in `ds-qa`.
- `design-system-test` for `.test.tsx` executable contracts from specs.
- `design-system-component` for implementation, Storybook stories, and component-family work.
- `design-system-review` for independent source review against specs, tests, coding style, package conventions, and the persistent review checklist.
- `design-system-delivery` for orchestration across dedicated subagents, including `design-system-specifications` specification and QA work.

For DB work in `packages/db` and generated TypeBox models in `packages/data/typebox`, use the relevant repository capability:

- Read [.agents/skills/shared/powercoach-db-contract.md](.agents/skills/shared/powercoach-db-contract.md) for persistence and model ownership.
- `db-delivery` coordinates independent roles, dependencies, test integrity and correction loops.
- `db-specifications` handles specification authoring as db-po and independent verification of persistence and consumer contracts as db-qa.
- `db-test` owns DB and Data TypeBox tests as db-tdd, including migration, seed and generation coverage.
- `db-feature` provides advice and implements approved production changes. Route test corrections through Delivery.
- `db-review` reviews sources, test ownership, integrity, migration safety, data preservation and generated contracts.
- `db-stack` locates Drizzle, PostgreSQL and TypeBox evidence and repository commands.

For API work in `apps/api` and its generated React contract in `packages/data/react`, use the relevant repository capability:

- Read `.agents/skills/shared/powercoach-api-contract.md` for the shared architecture and the distinction between current examples and approved changes.
- `api-delivery` coordinates independent roles, tickets, test integrity checks, developer feedback and correction loops.
- `api-specifications` handles feature specification authoring as api-po and independent HTTP and public-client verification as api-qa.
- `api-test` owns all API and Data React test changes as api-tdd. Cover additions, changes and removals across the app and integrations before implementation.
- `api-feature` provides advice and makes tests pass through production changes only. Dev sends Test Feedback through Delivery for any test correction.
- `api-review` enforces test ownership and coverage, arbitrates technical test disputes and reviews sources, SQL, OpenAPI and generated clients.
- `api-stack` locates installed-library evidence and records current operations, repository methods and superseded designs.

For manager delivery work, use the relevant root capability:

- Read `.agents/skills/shared/powercoach-manager-contract.md` as the common authority contract for every manager delivery role.

- `powercoach-ui` for the public consumer contract of `@powercoach/ui`.
- `manager-po` for product specification authoring and dependency intents, including API and Design System needs.
- `manager-tdd` for manager `.test.ts` and `.test.tsx` executable contracts from specs.
- `manager-dev` for PM advice, technical advice, and implementation inside the current manager working directory.
- `manager-review` for independent source review against specs, tests, architecture, coding style, and public UI usage.
- `manager-qa` for independent rendered QA in the running manager.
- `manager-delivery` for orchestration across dedicated manager subagents and handoff to other deliveries.

For Chrome inspection of running Powercoach targets:

- `inspect-manager` always opens a new Chrome tab for `http://localhost:3000` through `@chrome` and `$chrome:control-chrome`, then initializes CDP.
- `inspect-storybook` always opens a new Chrome tab for `http://localhost:6006` through `@chrome` and `$chrome:control-chrome`, then initializes CDP.
- `inspect-animation` captures factual animation timing, timeline, style, screenshot, and layout-shift evidence after preparing the relevant Chrome target.

For local inspection and visual QA, Yann owns the running apps. Storybook is expected on `http://localhost:6006` and the manager app is expected on `http://localhost:3000`; occupied ports are normal. Always enter these targets through `inspect-manager` or `inspect-storybook`; those skills own `@chrome`, `$chrome:control-chrome`, the new Chrome tab, and CDP initialization. Do not use Control In App Browser, call `$chrome:control-chrome` directly outside the inspection skills, start alternate servers, use headless browser mode, inspect DOM as a substitute for looking at the UI, or invent a workaround. If the required inspection skill cannot prepare its target, block and report it.

Package-local instructions are authoritative if a package defines them.
