# Requests between deliveries

Use [shared delivery](delivery.md) for role boundaries. A dependency is a missing capability owned by another area. The area names are `manager`, `api`, `db` and `design-system`. Each can request or provide work. The root Delivery keeps the journal for a single delivery tree. Local Delivery roles own their workers and validated evidence. The journal coordinates requests, it does not dispatch agents, infer PM intent or replace local validators.

## Ask before routing

1. Confirm the gap from the public contract or through local technical advice. A worker who encounters a gap returns it to Delivery in the area's existing format. Finish any required snapshot verification before suspending that pass. Preserve the interrupted stage, worker request, last accepted artifacts, active assets, open questions, tickets and correction IDs. Keep this recovery material private to that Delivery. Give the requesting PO only the allowed context.
2. The requesting PO writes a self-contained request as the PM would, describing the need, consumer, reason, boundaries and observable outcome. Keep provider design choices with the provider. Return **only** a JSON object in this form when proposing a dependency. This separate artifact interrupts the local exchange. Do not mix it with a local verdict, ticket or blocker. Include any active `PM Visual Assets` block verbatim inside the decoded `intent` string.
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

## Supply, verify and resume

The supplier runs its own PO, specification decision, TDD, Dev, Review and independent QA under its contract. Obtain a **separate PM approval** for the provider specification. Keep each active revision ticket qualified by spec path. Register the whole ticket set again on an approved amendment. A supplier needing another area repeats the same protocol with the original dependency ID as parent. Relay nested questions and exact responses through Delivery. Report an affected requester as `Awaiting Dependency` while its supplier runs. Never leave a PM question hidden behind that status.

After the supplier's local validators and independent Review and QA pass for **all** its active tickets, record `deliver` with references to both verdicts and proof of the promised capability. Give the requester only the appropriate public evidence. Have a permitted requester worker verify the actual acceptance criterion, for example through local technical advice. For API → DB, verify the promised persisted behavior or compiled TypeBox model. For Manager → API, check the operation through the public RTK export. For Manager → Design System, verify the supported component capability through the public UI contract. Follow the area's normal rules for any required browser checks.

On a failed check, record `rework` with reproduction evidence. Route the gap to the same supplier for corrections and fresh verdicts. For changed product scope, return to the PO. Only `resume` with successful consumer evidence closes the edge as delivered. Restore the exact paused step once all its required edges are resolved, beginning with the innermost. Check for superseded tickets, changed inputs or stale findings before continuing. If the affected public behavior changes, get the relevant spec approval before implementation. Continue unrelated work where possible.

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
| `deliver` | `tickets`, `review`, `qa`, `evidence` | Match the current ticket set, `Review Go` and `QA Go`. Start consumer verification. |
| `rework`, `resume` | `evidence` | Return a mismatch to the supplier or record successful consumer verification. |
| `block`, `unblock` | `reason` for block, `evidence` for unblock | Preserve the stage and explain the blocker or its resolution. |
| `withdraw` | `pm` | Close an explicitly withdrawn need. Reassess the requester scope. |

~~~json
{"event":"approve","id":"DEP-001","revision":1,"pm":"turn-17: go"}
~~~

- `status` replays validated events from the ignored `.artifacts/deliveries/<run>/` directory. Keep local recovery material elsewhere. Treat these records as private, avoid secrets and never commit them. After interruption, read status before routing, reconcile dispatch with the actual supplier using the same ID and recover missing local artifacts through their owners. A recorded dispatch alone cannot establish completion. On a write collision, reload before deciding whether a retry is needed.
- Reuse the same provider and stable capability key for equivalent needs. Check for equivalent wording under other keys too. Attach additional consumers to the existing request in their local checkpoints and defer dependent work until each verifies the shared result. Avoid issuing duplicate dispatches. Distinct outcomes require distinct keys.
- A child must come from its parent's active provider. An open child suspends parent progress. On a cycle, stop that branch before dispatch, show the chain and route the smallest unresolved decision to the relevant PO. Look for an existing public capability or an independently deliverable step. Ask the PM about changes in scope. Never invent assent, silently drop a dependency or substitute a local workaround.
- Preserve the local material for authorized recovery. A broken journal or missing required proof calls for recovery from the last validated artifacts. Surface the exact blocker if recovery fails. For cancellation of a whole branch, resolve its active children first with the PM's explicit decision.
