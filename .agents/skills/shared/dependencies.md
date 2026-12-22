# Delivery journal and requests between deliveries

Use [shared delivery](delivery.md) for role boundaries. A dependency is a missing capability owned by another area. The area names are `manager`, `api`, `db` and `ui`. Each can request or provide work. Only [`$delivery`](../delivery/SKILL.md) writes the journal, relays PM decisions and dispatches suppliers. Each [area coordinator](delivery.md#area-handoff) owns its workers, validated evidence and local checkpoint.

## Ask before routing

1. Confirm the gap from the public contract or through local technical advice. A worker who encounters a gap returns it to Delivery in the area's existing format. Finish any required snapshot verification before suspending that pass. Preserve the interrupted stage, worker request, last accepted artifacts, active assets, open questions, tickets and correction IDs. Keep this recovery material private to that Delivery. Give the requesting PO only the allowed context.
2. The requesting PO describes the needed public capability, boundaries and observable acceptance. Include as much usage context as helps the supplier. Keep provider design choices with the provider. Return **only** a JSON object in this form when proposing a dependency. This separate artifact interrupts the local exchange. Do not mix it with a local verdict, ticket or blocker. Include any active `PM Visual Assets` block verbatim inside the decoded `intent` string.
3. The coordinator checks the originating PO, area, scope and evidence. Forward the standalone JSON and checkpoint reference to the host. The host checks for equivalent requests, validates the JSON on stdin with `check`, then records `propose`. Show Yann the ID and revision, requester → provider, exact intent and acceptance. Ask one question with approval, feedback and refusal available. Use the user's language. For example, “Valides-tu cette intention pour l’API, veux-tu la reformuler ou préfères-tu la refuser ?” Keep the dependent step paused. An uncertain reply means `Awaiting PM`.
4. Record the answer for this exact revision. For feedback, send the original proposal and the verbatim reply back to the same PO. Record `revise` and ask again each time the meaning or wording changes. On refusal, route nothing to the provider. Have the PO reassess the need with the PM. A rejected request stays open. Use `revise` on the same ID for a genuinely changed proposal or `withdraw` on the current revision for an explicit withdrawal of the need. A withdrawal releases the wait without delivering a capability. Keep distinct PM decision references.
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

The supplier runs its own PO, specification decision, TDD, Dev, Review and independent QA under its contract. Obtain a **separate PM approval** for each provider spec. For each decision, record `spec` with the qualified tickets approved so far, replacing only amended revisions. Keep the individual approvals in the checkpoint. Each new ticket must use the [owning area’s spec path](scripts/spec.ts). A supplier needing another area repeats the same protocol with the original dependency ID as parent. Relay nested questions and exact responses through Delivery. Report an affected requester as `Awaiting Dependency` while its supplier runs. Never leave a PM question hidden behind that status.

After the local validators, independent Review and QA pass for **all** active tickets, the supplier completes [the post-QA steps](delivery.md#after-final-qa-go). The host records `deliver` with the qualified tickets, public contract, verdicts and supplier evidence. Clear only that dependency in each consumer checkpoint. Resume a paused step only once its scope is settled and every required dependency is delivered or explicitly withdrawn by the PM. A withdrawal requires PM confirmation of the revised scope.

If a confirmed candidate change invalidates a supplier's approved build before `deliver`, record `rework` with evidence and keep the requester paused. A note formatting error alone needs only a corrected note.

Integration belongs to ordinary requester work. Skip a separate consumer verification pass. If that work reveals a concrete supplier defect, record `rework` with reproduction evidence. Reuse the same supplier, ticket and approval for a correction within scope. When several completed deliveries are affected, return the defect to the direct supplier first and let that supplier report a deeper issue through the host if needed. A scope change still needs PO and PM review.

For an already delivered capability still in use after the original parent was withdrawn, verify the remaining consumer's checkpoint and reproduction. On the first `rework` for this correction, include `consumer` set to `root` or that consumer's active DEP ID. If needed, reopen that consumer first. Preserve the withdrawn parent, original approval and note. The journal holds the active consumer until the correction is delivered. Check the current consumer chain for cycles on every proposal and reopening. Never revive a withdrawn request or open another supplier for the same capability.

On `rework`, reopen supplier QA with the approved inputs and the reported reproduction. A confirmed failure follows the normal `QA Ko` correction loop. If the contract holds, return the targeted observation for the requester to resolve its integration. Repeat the post-QA steps before recording `deliver` again.

## Journal and recovery

Use the repository's Node version from the root. `check` and `record` each read **one JSON object on stdin**. Use one stable run name (letters, digits, underscores or hyphens) for the entire tree. The example uses `example-run`.

~~~sh
node .agents/skills/shared/scripts/dependencies.ts check
node .agents/skills/shared/scripts/dependencies.ts record example-run
node .agents/skills/shared/scripts/dependencies.ts status example-run
~~~

Use a unique reference for every decision in the run, followed by a colon, space and the verbatim answer in `pm`. For distinct questions answered together, qualify the message reference with the relevant question, such as `turn-17/PQ-002`. Two replies of “go” have distinct references. Delivery verifies the actual reply, its meaning and its association to that decision.

### Root delivery

Use the same run as the suppliers. Without dependencies the first record is the root version approval. Follow the [shared post-QA procedure](delivery.md#after-final-qa-go) and keep local spec approvals in the host checkpoint. Use `id: root` with the issue’s validated area, without a DEP proposal, dispatch or revision. Record the full set of qualified root tickets and the verdicts only after all have passed. The following example uses two separate inputs to `record`. Its version level is illustrative.

~~~json
{
  "event": "approve-versions",
  "id": "root",
  "area": "manager",
  "tickets": ["apps/manager/docs/specs/Example.md#SR-001"],
  "review": "Review Go",
  "qa": "QA Go",
  "build": "manager/build-1.log",
  "changeset": ".changeset/example-feature.md",
  "versions": {
    "@powercoach/manager": { "type": "minor", "pm": "turn-42/manager: minor" }
  }
}
~~~

After writing the note and confirming Changesets status, record the matching completion.

~~~json
{"event":"complete","id":"root","changeset":".changeset/example-feature.md"}
~~~

`completed` confirms the root changeset. The host must still [commit, push and verify the PR](../delivery/SKILL.md#host-pull-request) before reporting success. Until the first root approval the CLI returns the dependency list. Then it returns `dependencies` and `root` together. New dependency work reopens the root and requires a fresh post-QA pass.

### Dependency events

For `propose` supply `event`, a fresh `id` such as `DEP-001`, `parent` (null at the root, otherwise the active supplier's DEP ID), `checkpoint` (interrupted stage and a stable reference to the saved local artifacts) and `request` (the entire checked object). Its revision starts at 1. Other events require `event`, `id`, the **current** numeric `revision` and exactly the additional fields below.

| Event | Additional fields | Effect |
| --- | --- | --- |
| `approve`, `feedback`, `reject` | `pm` | Decide the displayed revision. Only approval permits dispatch. |
| `revise` | `request` | Replace the proposal after feedback or reassessment. Keep its identity, increment its revision and ask again. |
| `dispatch` | `delivery` | Record the unique reference for the provider loop. Run its local approval process. |
| `spec` | `pm`, `tickets` | Record separate spec approval and the ordered array of qualified tickets, e.g. `["apps/api/docs/specifications/v1/example.md#SR-001"]`. |
| `approve-versions` | `build`, `changeset`, `versions` | Record a fresh post-QA build log reference, note path and per-package PM decisions before writing. The requester remains paused. |
| `deliver` | `tickets`, `review`, `qa`, `evidence`, `changeset` | Match the tickets, `Review Go`, `QA Go` and approved note. Supply the public contract and release the requester. |
| `rework` | `evidence`, plus `consumer` only for the first rework after a parent's withdrawal as described [above](#supply-and-resume) | Reopen a delivered request for a demonstrated defect or invalidate an approved build after candidate drift. |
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

- Historical `resume` events remain readable. A recorded `deliver` already resolves that single dependency, including in an interrupted journal. Never append a separate `resume`.
- `status` replays validated events from the ignored `.artifacts/deliveries/<run>/` directory. Keep local recovery material elsewhere. Treat these records as private, avoid secrets and never commit them. Before the first event, recover from the private checkpoint alone (`status` reports `Unknown delivery` for an empty journal). After interruption of a recorded run, read status before routing, reconcile dispatch with the actual supplier using the same ID and recover missing local artifacts through their owners. A recorded dispatch alone cannot establish completion. On a write collision, reload before deciding whether a retry is needed.
- Reuse the same provider and stable capability key for equivalent needs. Check for equivalent wording under other keys too. Attach additional consumers to the existing request in their local checkpoints and share the delivered public contract with each requester. Avoid issuing duplicate dispatches. Distinct outcomes require distinct keys.
- A child must come from its parent's active provider. An open child suspends parent progress. On a cycle, stop that branch before dispatch, show the chain and route the smallest unresolved decision to the relevant PO. Look for an existing public capability or an independently deliverable step. Ask the PM about changes in scope. Never invent assent, silently drop a dependency or substitute a local workaround.
- Preserve the local material for authorized recovery. A broken journal or missing required proof calls for recovery from the last validated artifacts. Surface the exact blocker if recovery fails. For cancellation of a whole branch, resolve its active children first with the PM's explicit decision.
