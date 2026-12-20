# Requests between deliveries

Use [shared delivery](delivery.md) for role boundaries. A dependency is a missing capability owned by another area. The area names are `manager`, `api`, `db` and `ui`. Each can request or provide work. The root Delivery keeps the journal for a single delivery tree. Local Delivery roles own their workers and validated evidence. The journal coordinates requests, it does not dispatch agents, infer PM intent or replace local validators.

## Ask before routing

1. Confirm the gap from the public contract or through local technical advice. A worker who encounters a gap returns it to Delivery in the area's existing format. Finish any required snapshot verification before suspending that pass. Preserve the interrupted stage, worker request, last accepted artifacts, active assets, open questions, tickets and correction IDs. Keep this recovery material private to that Delivery. Give the requesting PO only the allowed context.
2. The requesting PO describes the needed public capability, boundaries and observable acceptance. Include as much usage context as helps the supplier. Keep provider design choices with the provider. Return **only** a JSON object in this form when proposing a dependency. This separate artifact interrupts the local exchange. Do not mix it with a local verdict, ticket or blocker. Include any active `PM Visual Assets` block verbatim inside the decoded `intent` string.
3. Delivery checks the originating PO, provider, active evidence, current scope and existing requests. Validate the JSON on stdin with `check`, then record `propose`. Show Yann the ID and revision, requester → provider, exact intent and acceptance. Ask one question with approval, feedback and refusal available. Use the user's language. For example, “Valides-tu cette intention pour l’API, veux-tu la reformuler ou préfères-tu la refuser ?” Keep the dependent step paused. An uncertain reply means `Awaiting PM`.
4. Record the answer for this exact revision. For feedback, send the original proposal and the verbatim reply back to the same PO. Record `revise` and ask again each time the meaning or wording changes. On refusal, route nothing to the provider. Have the PO reassess the need with the PM. Only a genuinely changed proposal can return for approval. A PM withdrawal returns to scope assessment and cannot stand for a delivered capability.
5. On explicit approval, route automatically to the provider's Delivery. Record a unique supplier delivery reference once. Supply the approved wording and acceptance verbatim, keeping the requester checkpoint outside the provider spec. A prior approval of the exact proposal remains valid on recovery. Silence, earlier general authorization and an approved parent intent cannot approve a child.

For the handoff, keep the full approved JSON in the journal. An active `PM Visual Assets` block is a trailing annex separated from the request by a blank line. Verify it against the original before extracting it. Pass the untouched request body and acceptance to the supplier. Put the annex exactly once in the local envelope's asset position, or use the same ordered paths in the DB `assets` field. Never duplicate the annex inside a delimited PM body. A discrepancy goes back to the PO before dispatch.

Example of a **proposal**, with no assumed approval or product commitment.

~~~json
{
  "kind": "Dependency Intent",
  "requester": "manager",
  "provider": "api",
  "capability": "example.optional-value",
  "intent": "The example screen needs to distinguish an absent value from zero. Preserve existing behavior for other screens.",
  "acceptance": "A consumer can distinguish the two cases through the compiled client."
}
~~~

## Supply and resume

Every supplier inherits the host's [environment checkpoint](environment.md), including on nested dispatch, rework and resume. Relay readiness between Deliveries separately from the approved request. Never repeat startup checks or pass browser bindings. Report observed outages to the host.

Preserve the approved message in full. At **each** handoff, apply [role boundaries](delivery.md#role-boundaries). The receiving PO and adviser extract the obligations the provider owns. Keep the requester's use case in its original scope unless it changes a public guarantee. Clarify a consequential ambiguity through Delivery. Preserve explicit PM decisions.

The supplier runs its own PO, specification decision, TDD, Dev, Review and independent QA under its contract. Obtain a **separate PM approval** for the provider specification. Keep each active revision ticket qualified by spec path. Register the whole ticket set again on an approved amendment. A supplier needing another area repeats the same protocol with the original dependency ID as parent. Relay nested questions and exact responses through Delivery. Report an affected requester as `Awaiting Dependency` while its supplier runs. Never leave a PM question hidden behind that status.

After the local validators, independent Review and QA pass for **all** active tickets, the supplier completes [the post-QA steps](#after-each-supplier-qa-go). The root Delivery records `deliver` with the qualified tickets, public contract, verdicts and supplier evidence. This immediately releases the dependency. Restore the exact paused step once all required deliveries have arrived.

Integration belongs to ordinary requester work. Skip a separate consumer verification pass. If that work reveals a concrete supplier defect, record `rework` with reproduction evidence. Reuse the same supplier, ticket and approval for a correction within scope. When several completed deliveries are affected, return the defect to the direct supplier first and let that supplier route a deeper issue if needed. A scope change still needs PO and PM review.

On `rework`, reopen supplier QA with the approved inputs and the reported reproduction. A confirmed failure follows the normal `QA Ko` correction loop. If the contract holds, return the targeted observation for the requester to resolve its integration. Repeat the post-QA steps before recording `deliver` again.

## After each supplier QA Go

The **supplier Delivery** owns these steps for each DEP, including nested work and corrections. Keep the requester paused. The root relays PM questions and records the result once. An ordinary root intent has no automatic changeset.

1. **Build immediately.** After every final `QA Go` for this DEP, run `pnpm --filter <package> run build` from the workspace root once per package below, in order. Wait for any overlapping compilation to finish first. A prior build, a cache hit or a running watcher cannot replace this fresh build. Capture a distinct log reference for this pass with the commands and successful exits. Check that the public outputs match the reviewed candidate. On error or unexpected drift, return `Blocked` with the failing step. Reuse valid verdicts on recovery. Route changed behavior back through Review and QA.

   | Supplier | Build order |
   | --- | --- |
   | UI | `@powercoach/ui` |
   | Manager | `@powercoach/manager` |
   | API | `@powercoach/api` then `@powercoach/data-react` |
   | DB | `@powercoach/db` then `@powercoach/data-typebox`, then [sync development](../db-delivery/references/local-development.md) |

2. **Ask Yann before writing.** Identify only the supplier packages changed by this DEP, including a generated package if its delivered content changed. Exclude unrelated work and unchanged rebuilds. Propose `patch`, `minor` or `major` for **each** affected package, with a short reason. Batch the questions if useful. Keep each answer separately attributable. Wait for explicit approval or a corrected choice for every level. Silence, the approved spec and QA verdicts cannot authorize a level. Stay `Awaiting PM` while a choice is unresolved.
3. **Write one note.** With all decisions in hand, have the root record `approve-versions` with the build reference, the package decisions and an unused path `.changeset/<lowercase-hyphenated-name>.md`. Wait for `versions-approved`, then have the supplier create the note there. Use the standard Changesets front matter with a double-quoted package name and level per line between `---` delimiters, followed by a short French summary of this supplier's changes. Keep PM replies, run details and requester context private. Confirm the note with `pnpm changeset status --verbose`. Report any indirect bumps calculated by Changesets separately. Keep them out of the supplier's note. Resolve a failed check before handoff. Leave versioning, commits and publication to separate instructions.

On recovery from `versions-approved`, resume with the recorded path and choices. On `rework`, rebuild and record `approve-versions` again for the same note. Consider the cumulative changes of this DEP. Keep existing approvals for unchanged choices, and confirm any added, changed or removed level before editing. For a reverted package, record `type: null` with Yann's explicit removal decision and omit that entry from the note. Leave the file untouched when nothing changed. Never backfill completed historical deliveries or recreate a note already consumed by versioning just to replay a run.

## Journal and recovery

Use the repository's Node version from the root. `check` and `record` each read **one JSON object on stdin**. Use one stable run name (letters, digits, underscores or hyphens) for the entire tree. The example uses `example-run`.

~~~sh
node .agents/skills/shared/scripts/dependencies.ts check
node .agents/skills/shared/scripts/dependencies.ts record example-run
node .agents/skills/shared/scripts/dependencies.ts status example-run
~~~

For `propose` supply `event`, a fresh `id` such as `DEP-001`, `parent` (null at the root, otherwise the active supplier's DEP ID), `checkpoint` (interrupted stage and a stable reference to the saved local artifacts) and `request` (the entire checked object). Its revision starts at 1. Other events require `event`, `id`, the **current** numeric `revision` and exactly the additional fields below.

Use a unique reference for every decision in the run, followed by a colon, space and the verbatim answer in `pm`. For distinct questions answered together, qualify the message reference with the relevant question, such as `turn-17/PQ-002`. Two replies of “go” have distinct references. Delivery verifies the actual reply, its meaning and its association to that decision.

| Event | Additional fields | Effect |
| --- | --- | --- |
| `approve`, `feedback`, `reject` | `pm` | Decide the displayed revision. Only approval permits dispatch. |
| `revise` | `request` | Replace the proposal after feedback or reassessment. Keep its identity, increment its revision and ask again. |
| `dispatch` | `delivery` | Record the unique reference for the provider loop. Run its local approval process. |
| `spec` | `pm`, `tickets` | Record separate spec approval and the ordered array of qualified tickets, e.g. `["apps/api/docs/specifications/v1/example.md#SR-001"]`. |
| `approve-versions` | `build`, `changeset`, `versions` | Record a fresh post-QA build log reference, note path and per-package PM decisions before writing. The requester remains paused. |
| `deliver` | `tickets`, `review`, `qa`, `evidence`, `changeset` | Match the tickets, `Review Go`, `QA Go` and approved note. Supply the public contract and release the requester. |
| `rework` | `evidence` | Reopen a delivered request for a demonstrated defect. |
| `block`, `unblock` | `reason` for block, `evidence` for unblock | Preserve the stage and explain the blocker or its resolution. |
| `withdraw` | `pm` | Close an explicitly withdrawn need. Reassess the requester scope. |

~~~json
{"event":"approve","id":"DEP-001","revision":1,"pm":"turn-17: go"}
~~~

Use a distinct PM decision reference for each package. The journal checks the note on `deliver`. Historical deliveries need no file or new decision. Here is a sample event after both levels are approved.

~~~json
{
  "event": "approve-versions",
  "id": "DEP-001",
  "revision": 1,
  "build": "DEP-001/pass-1/api-and-rtk.log",
  "changeset": ".changeset/public-query.md",
  "versions": {
    "@powercoach/api": { "type": "minor", "pm": "turn-30/api: minor" },
    "@powercoach/data-react": { "type": "patch", "pm": "turn-30/react: patch" }
  }
}
~~~

- Historical `resume` events remain readable. A recorded `deliver` already releases the requester, including in an interrupted journal. Never append a separate `resume`.
- `status` replays validated events from the ignored `.artifacts/deliveries/<run>/` directory. Keep local recovery material elsewhere. Treat these records as private, avoid secrets and never commit them. After interruption, read status before routing, reconcile dispatch with the actual supplier using the same ID and recover missing local artifacts through their owners. A recorded dispatch alone cannot establish completion. On a write collision, reload before deciding whether a retry is needed.
- Reuse the same provider and stable capability key for equivalent needs. Check for equivalent wording under other keys too. Attach additional consumers to the existing request in their local checkpoints and share the delivered public contract with each requester. Avoid issuing duplicate dispatches. Distinct outcomes require distinct keys.
- A child must come from its parent's active provider. An open child suspends parent progress. On a cycle, stop that branch before dispatch, show the chain and route the smallest unresolved decision to the relevant PO. Look for an existing public capability or an independently deliverable step. Ask the PM about changes in scope. Never invent assent, silently drop a dependency or substitute a local workaround.
- Preserve the local material for authorized recovery. A broken journal or missing required proof calls for recovery from the last validated artifacts. Surface the exact blocker if recovery fails. For cancellation of a whole branch, resolve its active children first with the PM's explicit decision.
