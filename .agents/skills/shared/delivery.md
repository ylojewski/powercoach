# Delivery across Powercoach

Use the [project glossary](../../../docs/glossary.md) for role names and the [domain glossary](../../../docs/domain-glossary.md) for approved business meaning. Each area contract owns local architecture, evidence, workdir, worker modes and artifact syntax. This page owns cross-area boundaries and handoffs.

## Role boundaries

- **Trust the owner.** Start from accepted work and stop investigating when you can make the assigned decision. Revisit an earlier conclusion only when changed inputs, a concrete discrepancy or a missing prerequisite affects that decision. Keep independent Review, QA and integrity checks within their mandate.
- **Separate context from requirements.** The receiving PO, with local advice when needed, identifies what the area must guarantee before asking questions, writing a spec or requesting another capability. A caller's motivation, examples and assets can explain a need without defining the supplier's contract.
- **Use public guarantees.** Specify, build and test what this area controls, including its observable use of dependencies. A dependency's implementation or existing guarantees alone do not justify another requirement, example, test or QA scenario. Route a reproducible supplier defect to its owner.

Write new and revised specifications in **French** across all areas, including free headings, prose, examples and use cases. Keep required structural markers, identifiers, code, signatures and literal product copy intact. Existing documents remain valid until revised.

## Who owns a change

| Area | Owned contract and paths | Delivery | Contract tests |
| --- | --- | --- | --- |
| [DB](powercoach-db-contract.md) | Persisted states, relationships, migrations, seeds and Drizzle in `packages/db`. Select, insert and update models, generator and compiled `@powercoach/data-typebox` in `packages/data-typebox`. | [db-delivery](../db-delivery/SKILL.md) | `db-tdd` |
| [API](powercoach-api-contract.md) | Repository queries, authorization, HTTP and OpenAPI in `apps/api`. RTK generator and compiled `@powercoach/data-react/rtk` in `packages/data-react`. | [api-delivery](../api-delivery/SKILL.md) | `api-tdd` |
| [Manager](powercoach-manager-contract.md) | Product experience, navigation, client state, integration with the public API and UI in `apps/manager`. | [manager-delivery](../manager-delivery/SKILL.md) | `manager-tdd` |
| [Design System](powercoach-ui-contract.md) | Reusable UI contracts, components, animations and Storybook in `packages/ui`. | [ui-delivery](../ui-delivery/SKILL.md) | `ui-tdd` |

Follow the owning contract even when another area discovers the issue. DB guarantees legal persisted states. API decides which fields an authenticated caller may see or supply, including when generated models have more fields. Manager consumes public contracts. A UI capability used only in one flow can still belong to the Design System when it changes the shared component's behavior. Product meaning stays with the PM.

API and DB TDD own all tests and test support inside their respective paths. In Manager and Design System, TDD owns public contracts and Dev retains the internal implementation tests defined in each area's review policy.

The build flows from DB through TypeBox, API/OpenAPI and React/RTK to consumers. A request can travel in either direction. A consumer needing a new capability uses the [dependency protocol](dependencies.md). An existing import, a question about current behavior or regeneration of unchanged outputs is ordinary work. Avoid creating deliveries for those alone. When an upstream change affects another public contract, show the downstream diff to its owner. Route a required change through that area before claiming compatibility. Keep generated files under their generator's ownership.

## One delivery, independent roles

The host Delivery completes the [ordered environment checks](environment.md) once per root intent. Only the isolated Brave check may run between service readiness and the completed checkpoint. On failure return `Blocked` immediately. Wait for the checkpoint before starting any product role, including warm workers.

Start new roles and supplier deliveries without inheriting conversation history (`fork_turns="none"` where available). Pass the exact required artifacts and decisions for their task. Keep the broader history in Delivery for recovery.

1. **Delivery** receives the bounded instruction, honors named routing, saves original evidence and dispatches isolated workers. Workers return artifacts to Delivery. They cannot dispatch each other. Preserve the active area, ticket, validated artifacts, linked membership, questions and checkpoints. Reuse workers for corrections when available. Restore lost roles from their allowed artifacts only.
2. **PO** checks the shared terminology, owns the public spec and asks the PM about observable choices. For uncertainty about the implementation, send a technical question to the area's adviser through Delivery. Confirm a gap before proposing a dependency. A direct advice request neither starts delivery nor changes a spec. Approval of an intent, approval of a glossary entry and approval of a specification are distinct decisions.
3. **Spec approval** covers the actual proposed behavior and revision. Record the approved change in the area's existing format. Keep each revision ticket tied to its spec. Use the qualified identity `<spec-path>#SR-NNN` across deliveries. A linked batch preserves individual revision numbers and findings. An incoming dependency carries its own provider tickets.
4. **TDD** assesses affected additions, removals and retained behavior. Supply a failing contract first where behavior changes, or explain an already satisfied case with evidence. **Dev** implements production changes against it. Return gaps through Delivery to the test owner. For API and DB, validate every TDD and Dev pass with the [shared inventory](scripts/integrity.ts) through the local CLI, including corrections and interruptions. Complete the intake check before suspending a worker for supplier edits. Serialize overlapping protected passes. Start a fresh pass after delivery, preserving the previous result. Never reset a baseline to hide a violation.
5. **Review** independently checks ownership, source, tests, generated diffs, contract scope and regressions. Project findings to their owners with stable IDs. After source approval, a separate **QA** worker probes the approved contract with the area's permitted evidence. Preserve role-specific access limits. QA cannot rely on the author's explanation or a green suite alone.
6. **Corrections** retain the original findings, evidence and ticket. Route test changes to TDD before implementation, then return to Review and the interrupted QA. Ask a spec question when observed behavior needs a product decision. An accepted change follows the local revision path. Rejection preserves the approved behavior. Apply local recovery limits if repeated attempts stop making progress.

Only Delivery routes PM questions. Preserve the exact request, proposed choice, source of each answer and active visual assets. Independent questions can be presented together if each decision remains identifiable. Honor explicit PM delegation within its stated scope. For each DEP, the supplier runs [post-QA steps](dependencies.md#after-each-supplier-qa-go) before handoff, including a fresh local build and one changeset after per-package PM approval. The [DB development sync](../db-delivery/references/local-development.md) follows DB QA, after the supplier build when applicable. Publishing, deploying or committing requires a separate instruction.

### Interrupting an API or DB test pass

Every changed generic suite requires a matching `Test Ready` and grant. Before a blocker, TDD saves its own unfinished generic edits privately and returns just those edits to the exact dispatch state. Preserve any pre-existing work. If the changes cannot be separated from concurrent edits, stop for recovery and retain the original inventory. Delivery verifies the original snapshot even on a blocker. Reconcile the saved patch with the new baseline only on a fresh authorized TDD pass. Dev never restores or reapplies test edits.

## Reporting and recovery

Use the area's normal delivery result. `Awaiting PM` includes the actionable question. `Awaiting Dependency` identifies the suspended work and dependency ID. Surface any pending nested PM question to Yann immediately. `Blocked` includes the exact missing evidence or conflicting decision and the condition for recovery. `QA Go` requires the area's independent verdict for every active ticket and resolution of all required dependencies.

Run skill scripts from the repository root with the Node version in `.nvmrc`. For a dependency, the root Delivery maintains a single [run journal](dependencies.md) across the chain. For ordinary local work, continue using the local artifacts. A validated file proves structure and transition order. Delivery checks actual authorship, PM consent, evidence and the changed worktree.

## Checking the skills

After changing a validator or a handoff, run the contract tests from the repository root.

```sh
node --test .agents/skills/shared/scripts/*.test.ts \
  .agents/skills/api-*/scripts/*/*.test.ts .agents/skills/db-*/scripts/*/*.test.ts \
  .agents/skills/manager-*/scripts/*.test.mjs .agents/skills/ui-*/scripts/*.test.mjs
```
