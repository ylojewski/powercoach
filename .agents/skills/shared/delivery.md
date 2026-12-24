# Delivery across Powercoach

Use the [project glossary](../../../docs/glossary.md) for role names and the [domain glossary](../../../docs/domain-glossary.md) for approved business meaning. Each area contract owns local architecture, evidence, workdir, worker modes and artifact syntax. This page owns cross-area boundaries and handoffs.

## Role boundaries

- **Trust the owner.** Start from accepted work and stop investigating when you can make the assigned decision. Revisit an earlier conclusion only when changed inputs, a concrete discrepancy or a missing prerequisite affects that decision. Keep independent Review, QA and integrity checks within their mandate.
- **Separate context from requirements.** The receiving PO, with local advice when needed, identifies what the area must guarantee before asking questions, writing a spec or requesting another capability. A caller's motivation, examples and assets can explain a need without defining the supplier's contract.
- **Use public guarantees.** Specify, build and test what this area controls, including its observable use of dependencies. A dependency's implementation or existing guarantees alone do not justify another requirement, example, test or QA scenario. Route a reproducible supplier defect to its owner.

### Specification language

Write new and revised specifications in **French**, including titles, free headings, prose, examples and use cases. Keep required structural markers (metadata, exact validator headings, labels and step keywords), identifiers, code, signatures, literal contract values and approved product copy intact. Existing documents remain valid until revised.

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

## Toolchain

Use the local Mac toolchain specified by [`.nvmrc`](../../../.nvmrc) and [`packageManager`](../../../package.json). Prepend `$HOME/.nvm/versions/node/v$(cat .nvmrc)/bin` to `PATH` from the repository root before changing directory. Verify both versions with `node --version` and `pnpm --version`. If unavailable, return `Blocked`. Never switch to a bundled or cached runtime. Run skill validators from the root and package checks in the owning workdir.

## Test output

Apply this rule to public and internal tests, their helpers and root scripts. Inspect both stdout and stderr from a fresh run of the affected tests with the usual reporter. A passing run should contain only normal runner, timing and coverage output. Keep parameterized test names readable on one line.

- Fix warnings at their source, including unfinished React updates, unhandled promises and missing cleanup. Remove debug output. Keep real failures, stack traces and subprocess exit codes visible.
- For an intentional failure, assert the expected outcome. Capture only the specific diagnostic in that scenario, restore spies even on failure and forward or fail on unexpected output. Never silence the suite, discard stderr, or filter entire classes of warnings. Verify the fix with the affected tests and the normal package run.
- Preserve the expected red result during TDD. Fix unrelated test noise within your ownership and route other causes through Delivery. Source Review returns `Review Ko` for in-scope noise, unresolved warnings or suppression that could hide failures, even with passing tests and full coverage. Cite the reproducing test, the diagnostic or suppression and the required correction in a `CR-*` for the responsible owner. Recheck the output on correction.

## Area handoff

[`$delivery`](../delivery/SKILL.md) is the host. An area Delivery coordinates one root assignment or supplier request. Require a host delegation or an existing checkpoint for that assignment. Reject any direct new start with `Blocked` and indicate `$delivery <issue-number>`. Area coordinators never repeat startup, manage the issue branch, write the run journal, ask Yann directly or dispatch another area. Report outages immediately to the host for [targeted recovery](environment.md#failure-and-recovery).

The host dispatches a coordinator without conversation history (`fork_turns="none"`). Send the run reference, `root` or approved DEP ID, owning area, branch, base and confirmed readiness separately from the authorized input. Keep browser bindings and private evidence local. The coordinator retains its own checkpoint and routes the first complete intent to its PO.

- For `root`, use the issue body unchanged. The issue title and environment evidence stay outside the intent. The journal's `root.area` is the selected area. No dependency proposal is required.
- For a supplier, send only the [approved request and acceptance](dependencies.md#ask-before-routing) with its active assets. Route questions, proposal changes, spec approvals, blockers, rework and [post-QA evidence](#after-final-qa-go) back through the host.
- Keep delimited PM text verbatim, including code. Local formatting restrictions apply to generated control fields. Use one bounded `PM Intent` for Manager, UI and API or DB's JSON `PM Intent.text`. Keep the active visual assets annex exactly once in its local position. Each receiving role inspects every listed asset before returning and preserves it in the required format. Inaccessible evidence is a blocker.

## Manager and UI envelopes

Send the skill name and one top-level mode (`authoring`, `technical-advice`, `test`, `implementation`, `source-review` or `qa`), then the required blocks, even when reusing a worker. For initial authoring use the following envelope, substituting the area name. Report ambiguous boundaries to the host as `Awaiting PM`.

~~~text
$<area>-po
Mode: authoring

PM Intent
BEGIN PM INTENT
<verbatim issue description or approved request with acceptance>
END PM INTENT
~~~

Only the top-level line sets the mode. If an intent or directed update supplies local image or video paths, maintain this annex verbatim in every prompt and result until withdrawn or complete.

~~~text
PM Visual Assets
- /absolute/or/verbatim/path/to/asset
~~~

If a worker contacts another role or thread, discard the subsequent artifacts. Retry once with the same original envelope. A repeated violation is `Blocked`.

## Questions

Yann is the PM unless he explicitly delegates a decision. During delivery, only the host addresses him. Relay questions and replies verbatim through the owning coordinator. Preserve stable IDs, originating role, exact proposal, answer reference and active assets. Group independent decisions only when each answer remains identifiable.

- The PO sends observable choices and spec approval to the PM as Product Questions (PQ). Approval of an intent, glossary entry, spec revision and version level are separate decisions.
- The coordinator routes each Technical Question (TQ) to its own adviser and returns the matching advice to the PO. Only a PO proposes a [dependency](dependencies.md) after confirming a gap.
- QA raises Spec Questions (SQ) for a possible contract change. Resume QA on rejection. Return accepted scope to the PO for separate revision approval. A demonstrated defect in approved behavior is a QA finding. Missing necessary evidence is `Blocked`.

Outside delivery, a standalone PO returns to the caller and asks Yann directly for product decisions. It may write only explicitly approved specifications and glossary entries within its area. It cannot dispatch a worker or supplier, start a delivery or record journal events.

## One delivery, independent roles

1. **Area Delivery** orchestrates only. Start isolated workers without history, send only authorized artifacts, preserve named PM messages verbatim and queue them when busy. Validate results before advancing. Preserve the active area, ticket, validated artifacts, linked membership, questions and checkpoints. Reuse workers for corrections when available. Restore lost roles from their allowed artifacts only. Workers return to their coordinator and cannot dispatch each other or create threads.
2. **PO** checks terminology and owns the public spec. Follow [question routing](#questions). Direct advice outside delivery does not start a delivery or change a spec.
3. **Spec approval** covers the actual proposed behavior and revision. Record the approved change in the area's existing format. Before seeking approval, check that the proposed revision fits `SR-001` through `SR-999`. If the range is exhausted, return `Blocked` before writing. Never reset a revision. Qualify tickets as `<spec-path>#SR-NNN` across deliveries. A linked batch has one active revision per spec and preserves individual findings. A single `Blocked` interrupts the whole batch without granting any verdict. An incoming dependency carries its own provider tickets.
4. **TDD** assesses affected additions, removals and retained behavior. Supply a failing contract first where behavior changes, or explain an already satisfied case with evidence. **Dev** implements production changes against it. Return gaps through Delivery to the test owner. For API and DB, validate every TDD and Dev pass with the [shared inventory](scripts/integrity.ts) through the local CLI, including corrections and interruptions. Complete the intake check before suspending a worker for supplier edits. Serialize overlapping protected passes. Start a fresh pass after delivery, preserving the previous result. Never reset a baseline to hide a violation.
5. **Review** independently checks ownership, source, tests, generated diffs, contract scope and regressions. Project findings to their owners with stable IDs. After source approval, a separate **QA** worker probes the approved contract with the area's permitted evidence. Preserve role-specific access limits. QA cannot rely on the author's explanation or a green suite alone.
6. **Corrections** retain the original findings, evidence and ticket. Route test changes to TDD before implementation, then return to Review and the interrupted QA. Ask a spec question when observed behavior needs a product decision. An accepted change follows the local revision path. Rejection preserves the approved behavior. Apply local recovery limits if repeated attempts stop making progress.

### API and UI correction limits

Only API and UI apply these thresholds. Stop and seek a PM decision through the host if any of the following occurs.

- The same unresolved IDs return with unchanged evidence after two completed correction cycles.
- A closed ID reappears twice with the same evidence.
- Six correction cycles finish without `QA Go`.

## After final QA Go

Each area coordinator follows these steps once all its active tickets have independent `Review Go` and `QA Go` on the same candidate and its dependencies are resolved. The root area owns **one changeset for the root intent**, even without a DEP. Each supplier owns **one separate changeset per DEP**, including nested requests. A linked batch shares one note. Hold the final result or supplier handoff until verification succeeds.

1. **Build locally.** After final QA Go, run `pnpm --filter <package> run build` from the workspace root for every package in the row, in order. Wait for overlapping compilation to finish. A prior build, cache hit or watcher cannot replace this fresh build. Save a unique log reference with commands and exits. Check public outputs against the reviewed candidate. On failure or drift, return `Blocked` with the failing step. Reuse valid verdicts on recovery. Route changed behavior back through Review and QA.

   | Area | Build order |
   | --- | --- |
   | Manager | `@powercoach/manager` |
   | UI | `@powercoach/ui` |
   | API | `@powercoach/api` then `@powercoach/data-react` |
   | DB | `@powercoach/db` then `@powercoach/data-typebox`, then [sync development](../db-delivery/references/local-development.md) |

2. **Request a decision through the host.** Send the host the area, `root` or DEP ID, all qualified active tickets, independent Review and QA verdicts, public evidence and fresh build reference alongside the proposals, outside the local status artifact. Propose `patch`, `minor` or `major` with a reason for each package changed by this delivery. Include generated packages only when their delivered content changed. Exclude unrelated work and unchanged rebuilds. Even if Changesets already suggests an indirect bump through a supplier, ask for the root feature’s own level. Group questions if useful. Require an explicit level or approval of the proposal for each package. Spec approval and QA verdicts grant no version decision. Stay `Awaiting PM` with `Request: version levels` while a choice is pending.
3. **Record approval before writing.** The host records [`approve-versions` in the run journal](dependencies.md#journal-and-recovery) with the build reference, distinct PM decisions and an unused `.changeset/<lowercase-hyphenated-name>.md` path. Use `id: root` for the root area and the actual DEP ID for a supplier. The host confirms `versions-approved` and sends the recorded path and choices to the area.
4. **Write and verify.** After the host confirms approval, the owning area writes the approved note with one double-quoted package name and level per line between `---` delimiters and a short French summary of its own changes. Keep PM replies, run details and requester context private. Confirm with `pnpm changeset status --verbose`. Report indirect bumps separately and keep them out of the note. Resolve any failed check. Return the verified note path and status evidence to the host for the same candidate. The host records `complete` for the root or `deliver` for a DEP. Both validate the note against the decisions. The host proceeds to the [pull request](../delivery/SKILL.md#host-pull-request) after the root note passes.

On recovery from `versions-approved`, resume with the recorded path and choices. For a correction, repeat the build after final QA and record `approve-versions` again for the same note. Consider the cumulative change. Retain unchanged decisions and confirm added, changed or removed levels before editing. For a reverted package, record `type: null` with Yann’s explicit removal decision and omit that entry from the note. If no package remains, pause before recording, ask Yann to reassess the scope and preserve the existing note until resolved. Never invent a version or create an empty changeset. Leave an unchanged note untouched. Never backfill completed historical deliveries or recreate a note consumed by versioning just to replay a run.

### Interrupting an API or DB test pass

Every changed generic suite requires a matching `Test Ready` and grant. Before a blocker, TDD saves its own unfinished generic edits privately and returns just those edits to the exact dispatch state. Preserve any pre-existing work. If the changes cannot be separated from concurrent edits, stop for recovery and retain the original inventory. Delivery verifies the original snapshot even on a blocker. Reconcile the saved patch with the new baseline only on a fresh authorized TDD pass. Dev never restores or reapplies test edits.

## Reporting and recovery

Send a short state change only when dispatching, queuing, receiving a validated artifact or waiting for a role. Use `Sent <artifact> to <role>.`, `Queued <artifact> for <role>.`, `Received <artifact> from <role>.` or `Waiting for <role>.`. Keep internal routing details and reasoning private.

~~~text
Delivery Result
- Status: Awaiting PM | Awaiting Dependency | QA Go | Blocked
- Spec: <path, comma-separated paths, or unknown>
- Roles: <actual roles or none>
- Request: <none, Product Questions, Spec Questions, DEP ID, version levels, PM Intent boundary, or host-only issue ID>
- Blocker: <none or local blocker reference>
~~~

Use local artifact and validation rules. Surface the full actionable question, including pending supplier questions, before reporting a wait. `Awaiting Dependency` identifies the paused work and DEP ID. `Blocked` gives the step, target, reason and recovery condition. A local `QA Go` requires independent verdicts for every active ticket and [post-QA verification](#after-final-qa-go). Only the host reports final success after [verifying the PR](../delivery/SKILL.md#host-pull-request), with SHA and clickable link outside the validated artifact. Validators check structure and transitions. Verify actual authorship, PM consent, evidence and worktree separately.
