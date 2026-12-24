# Powercoach Agent Instructions

Scope: repository root.

Project capabilities live in `.agents/skills`.

All Powercoach skills follow [the shared role boundaries](.agents/skills/shared/delivery.md#role-boundaries) and their own area contract. Use the evidence needed for your assigned decision. Treat other owners' validated work as a public dependency.

For delivery across Powercoach, Yann is the PM unless he explicitly delegates that role. Follow [the dependency protocol](.agents/skills/shared/dependencies.md) whenever one area needs work from another. The requesting PO proposes the intent. The host asks Yann about each proposal, allows reformulation or refusal and routes only the approved wording. The supplier spec requires its own approval.

Read [the project glossary](docs/glossary.md) for project, product, role and workflow terminology. Its names and aliases are authoritative. For shared business meaning, consult [the domain glossary](docs/domain-glossary.md). Only use definitions approved by Yann as shared product rules.

## Project skills

Start a new delivery only through [`$delivery <issue-number>`](.agents/skills/delivery/SKILL.md). The host uses the area returned by `issue:intent --delivery`. Area Delivery skills accept delegated work and resumes only. Direct advice and skill maintenance stay outside this flow.

| Area | Delivery | PO | TDD | Dev | Review | QA | Stack |
| --- | --- | --- | --- | --- | --- | --- | --- |
| [Manager](.agents/skills/shared/powercoach-manager-contract.md) | `manager-delivery` | `manager-po` | `manager-tdd` | `manager-dev` | `manager-review` | `manager-qa` | `manager-stack` |
| [API](.agents/skills/shared/powercoach-api-contract.md) | `api-delivery` | `api-po` | `api-tdd` | `api-dev` | `api-review` | `api-qa` | `api-stack` |
| [DB](.agents/skills/shared/powercoach-db-contract.md) | `db-delivery` | `db-po` | `db-tdd` | `db-dev` | `db-review` | `db-qa` | `db-stack` |
| [UI](.agents/skills/shared/powercoach-ui-contract.md) | `ui-delivery` | `ui-po` | `ui-tdd` | `ui-dev` | `ui-review` | `ui-qa` | `ui-stack` |

Read the area contract for each assignment. Delivery coordinates independent roles. PO owns specifications, TDD the executable contract, Dev technical advice and implementation, Review source quality and QA independent verification. Stack provides local technical references. Keep test ownership and correction routing as defined in the area contracts.

- Manager owns `apps/manager` and uses the public UI and API contracts through `manager-stack`.
- API owns `apps/api` and `packages/data-react`, including OpenAPI and RTK.
- DB owns `packages/db` and `packages/data-typebox`, including migrations, seeds and generated models.
- UI owns the Design System in `packages/ui`. Use `ui-stack` for the local Base UI reference.

## Delivery

Only `$delivery` runs the [ordered environment checks](.agents/skills/shared/environment.md) once for the whole chain. Use the supplied issue number, asking only if missing or unclear. Stop on failure. The [area handoff](.agents/skills/shared/delivery.md#area-handoff) requires the completed host checkpoint before any product work. Only the host may repeat a failed check.

The host relays PM decisions and keeps one journal. Each area runs its own [post-QA build and changeset verification](.agents/skills/shared/delivery.md#after-final-qa-go) for the root or a DEP. DB Delivery owns [local migration and demo data](.agents/skills/db-delivery/references/local-development.md) after isolated QA.

Only the host [commits, pushes and verifies one PR](.agents/skills/delivery/SKILL.md#host-pull-request). Use the existing `issue:*` scripts for issue input, main verification, branch creation, commit and PR body. Never replace those commands with manual alternatives, push to `main` or merge the PR.

## Inspection

**All agents are strictly forbidden to navigate outside `http://localhost:3000` and `http://localhost:6006` or to access or manipulate personal tabs.** Use only fresh controlled tabs in **Brave** on the Mac, including for requests from an iPad. Follow the [navigation rules](.agents/skills/shared/chrome-target-preparation.md#navigation) throughout each pass.

Use [`brave-connect`](.agents/skills/brave-connect/SKILL.md#connect-in-this-session) for every Brave extension connection. In both `startup` and `session` modes, `brave-connect` uses `$chrome:control-chrome` to initialize the runtime and select Brave with `agent.browsers.get("brave")`.

- Each authorized inspection worker starts with [`brave-connect` in session mode](.agents/skills/brave-connect/SKILL.md#session) before opening any tab. The startup worker can be a different agent.
- `manager-inspect` prepares a new controlled tab at `http://localhost:3000`.
- `ui-inspect` prepares a new controlled tab at `http://localhost:6006`.
- `ui-inspect-animation` captures animation evidence using the prepared tab and CDP session.

Use the [shared browser procedure](.agents/skills/shared/chrome-target-preparation.md) for the temporary startup target and each inspection target. If preparation fails, recover through Delivery. Never substitute another browser surface, headless automation, a different port or DOM-only evidence for rendered QA.

Package-local instructions are authoritative if a package defines them.
