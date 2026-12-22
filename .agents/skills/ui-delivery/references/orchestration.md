# Powercoach UI Delivery Orchestration

## Roles

Keep `ui-po` (authoring), `ui-dev-advice` (`ui-dev` in technical-advice mode) and `ui-tdd` (test) ready after the host handoff. Start implementation `ui-dev` after `Test Ready`, independent `ui-review` after `Implementation Ready` and separate `ui-qa` after `Review Go`. A reviewer's `Pass` never determines QA's pass.

For corrections reuse the same workers. Replace only an unavailable worker or an inspector with stale access after [environment recovery](../../shared/environment.md). Restore its authorized envelope from the latest validated artifacts, active ticket or linked batch, and pending decisions. Retain earlier findings for IDs and comparison. Resolve former `ds-*` roles, owners and technical-question headers to `ui-*` when routing saved work. Preserve its original text. Use current names for new requests and results.

## Role Queues

Keep one FIFO queue per role and at most one active request for that role.
Never interact with a busy role to append, replace, or merge work. Queue the
new complete artifact and send it only after the active result validates.

Dispatch one `Technical Question For ui-dev` at a time. Validate the matching `Technical Specification Advice` with the same single `TQ-*` ID and return it to the PO before dispatching the next question.

## Directed PM Updates

When the PM/user explicitly asks to send, add, or pass a bounded artifact to a
named role:

1. Resolve the name through the glossary and current phase. During authoring,
   route `ui-po` to the authoring role and `ui-qa` to the rendered-QA role.
   Ask through the host only when the destination remains ambiguous.
2. Treat text outside the bounded artifact only as routing instruction.
3. Send the artifact verbatim to that role when idle, or queue it when busy.
4. Do not interpret, restate, merge, action, or forward its content elsewhere.
5. Wait for the destination role's validated result before deciding any next
   route.

Later bounded PM intent augments earlier intent unless the PM/user explicitly
replaces or withdraws it.

## Canonical Envelopes

Use the [shared envelope and isolation rules](../../shared/delivery.md#manager-and-ui-envelopes). Send every required block in full even to a warm role. Copy main fields and finding blocks verbatim. Remove repeated copies of the same annex or ticket while assembling the prompt. Attach active assets once, then the active ticket or linked batch and ticket set once. When an approved revision supersedes a ticket, preserve the earlier question and its decision but attach only the replacement ticket. Block on conflicting copies of the active ticket or missing required inputs.

Only a recovery prompt may include `Delivery Recovery` after the mode line. Keep it out of results.

### Authoring Envelopes

- Initial authoring to `ui-po`: complete `PM Intent`.
- Product-question answer to `ui-po`: complete previous
  `Product Questions` plus the verbatim PM/user answers.
- Technical advice return to `ui-po`: complete previous
  `Technical Question For ui-dev` plus the matching complete
  `Technical Specification Advice`.
- Accepted `Spec Questions` to `ui-po`: complete `Spec Questions`
  plus the verbatim PM/user decision. The resulting corrected
  `Specification Ready` creates the replacement ticket.

### Technical Advice Envelopes

- Technical question to `ui-dev-advice`: exactly one complete
  `Technical Question For ui-dev`.

### Dependencies

Apply the [shared dependency protocol](../../shared/dependencies.md). Only `ui-po` can propose a standalone request with requester `ui`. Give the PO the original intent and missing public capability, excluding implementation, test and QA internals. Relay the proposal alone through the host. Preserve the explicit PM choice of engine for incoming animation requests.

### Test Envelopes

Send `ui-tdd` the current `Specification Ready` for initial work, its approved replacement for accepted `SQ-*`, or the triggering `QA Ko` for rendered corrections. For a review correction send the `Review Ko` projection owned by `ui-tdd` plus the latest `Test Ready`. Include the matching findings for any earlier `CR-*` still referenced in that test state. Treat closed findings as evidence only.

### Implementation Envelopes

Send `ui-dev` the latest `Test Ready`. For a review correction include the `ui-dev` projection of `Review Ko` and every matching finding referenced by `Test Ready`. For a rendered correction include `QA Ko`. For an accepted `SQ-*` use the corrected `Test Ready` with the accepted IDs in `Addresses`.

### Source Review Envelopes

Send `ui-review` the latest `Implementation Ready`. For each correction include the latest `Test Ready` and the following evidence.

- Review correction — previous `Review Ko` and the matching findings for any `CR-*` referenced by `Test Ready`. Keep unchanged artifacts from roles that did not rerun.
- QA correction — triggering `QA Ko`. During a nested review correction keep that report in Dev and Review inputs alongside the review correction artifacts until `Review Go`.
- Accepted `SQ-*` — corrected `Test Ready` and `Implementation Ready` must both carry the accepted IDs and use the replacement ticket. Send each artifact only once.

### Rendered QA Envelopes

Every QA pass requires both the latest `Implementation Ready` and its `Review Go`. For `QA Ko` include the previous QA report with the corrected candidate. For `Spec Questions` include the questions and verbatim PM decisions. Use the existing candidate for rejection alone or the corrected implementation and replacement ticket after approval of a revision.

### Linked Batch Envelopes

Include the [linked batch](#linked-sr-batch), every active ticket and one complete state artifact per ticket for each required state. Project only relevant corrections while keeping all state artifacts. Preserve membership through corrections except when a new spec revision is approved. A mixed QA batch may contain open `QA Ko` findings on one ticket and `Spec Questions` on another. Resolve the questions through the host, preserve the findings and run all required corrections together before resuming QA.

## Internal Recovery

If Dev identifies a missing public test, return the original test assignment and the precise public gap to TDD. Resume implementation with the resulting `Test Ready`. Keep internal test work with Dev.

A role `Blocked` result is recoverable when its `Resume with` asks for a
complete artifact, finding projection, ticket, linked batch, visual asset block,
or validator correction that exists in Delivery state or can only be produced
by the same role from its own just-finished work. In that case, assemble the
missing envelope and resend it to the same role. Do not return `Awaiting PM`
and do not ask the PM/user.

A malformed or invalid role result is recoverable when the role is alive and
the failure is only protocol shape: wrong artifact type, prose instead of the
required artifact, missing required field, missing ticket, missing batch member,
extra batch member, or unqualified ticket reference. In that case, resend the
same request to the same role with this block:

```text
Delivery Recovery
- Reason: <validator issue or role blocker>
- Required result: <exact artifact type or linked batch expected>
- Constraint: return only the corrected artifact result or Blocked
```

Do not synthesize a role-owned artifact from prose, logs, or observed file
changes. Ask the producing role to re-emit the valid artifact.

Internal recovery is allowed once per same role, same request, and same failure
reason. If the same role returns the same blocker or malformed result after
recovery, then return Delivery `Blocked`.

A blocker is unrecoverable only when it requires a missing PM/user decision,
missing external capability, missing artifact not present in Delivery state,
conflicting contracts, or the repeated failed recovery described above.

## Linked SR Batch

Use a single ticket by default. Work atomically only with explicit PM authorization or when validated evidence shows that separating the work would make tests, typecheck or build impossible without a temporary private contract. File proximity alone is insufficient.

```text
Linked SR Batch
- Reason: <why these tickets must be atomic>
- Tickets: <spec-path>#SR-###, <spec-path>#SR-###
```

Keep one active revision per spec. The reason is routing context. Preserve distinct ticket scopes and numbers. Results contain one complete artifact per active ticket, each with its own matching ticket. Require exact coverage. A single `Blocked` with active assets and no tickets interrupts the entire batch. Never mix a blocker with a verdict.

Use the [local validator](../SKILL.md) with `--tickets <spec-path>#SR-###,<spec-path>#SR-###`. The shorter `--tickets SR-###,SR-###` is valid only if all IDs are unique. Omit the option for a single ticket. A standalone dependency proposal follows the [separate route](#dependencies).

## Allowed Results

- `ui-po` — `Product Questions`, `Technical Question For ui-dev`, `Specification Ready` or standalone `Dependency Intent`.
- `ui-dev-advice` — `Technical Specification Advice`.
- `ui-tdd` — `Test Ready`.
- `ui-dev` — `Implementation Ready`.
- `ui-review` — `Review Go` or `Review Ko`.
- `ui-qa` — `QA Go`, `QA Ko` or `Spec Questions`.
- Any role may return `Blocked` alone.

Use [internal recovery](#internal-recovery) for malformed results. Require the producing skill's fields, stable unique IDs, valid owners and `packages/ui/...` paths for package work. Follow the [UI contract](../../shared/powercoach-ui-contract.md) for plain control text. Keep PM content and answers verbatim.

Verify active assets in every local response, including questions, advice and blockers. Each verdict, `Spec Questions` or ready result must carry exactly one matching, unchanged ticket after any assets. For `Test Ready` and `Implementation Ready`, match `Addresses` to every routed correction ID for that ticket. Reject invented IDs. Track each finding against its ticket.

## State Transitions

Route product and spec questions through the host. Return technical questions through `ui-dev-advice` to the same author. Preserve the checkpoint for a dependency or when waiting on PM decisions, including version levels or unclear intent boundaries.

After `Specification Ready`, follow the [canonical envelopes](#canonical-envelopes) in order. Validate each result before proceeding. Require a reviewed candidate for every active ticket before QA. After all tickets receive `QA Go`, complete [post-QA verification](../../shared/delivery.md#after-final-qa-go).

## Review Correction

For `Review Ko`, project each report separately. Copy the original header and matching finding blocks verbatim. Route test findings to `ui-tdd` first. Use the latest test state for `ui-dev` when it owns findings or a corrected test requires implementation. Include complete context for every `CR-*` in `Test Ready` even when owned by TDD. Never assign public test edits to Dev.

Return to Review after all affected owners respond. Preserve unaffected linked tickets and require each correcting role to return the full batch. On another `Review Ko` repeat within the [progress limits](#progress-and-oscillation). On `Review Go` resume the requesting step.

## QA Correction

For `QA Ko`, route the correction through TDD, Dev and Review, including any nested review correction. Return to the same QA worker with the corrected candidate. Repeat within the progress limits until `QA Go`.

For `Spec Questions` keep every `SQ-*` and return `Awaiting PM` through the host. Record each decision separately. Undecided questions stay pending.

- On rejection, abandon only the rejected observations. If no other corrections are pending, resume the interrupted QA pass without authoring, test, implementation or review.
- For accepted changes, return the questions and verbatim decisions to the same `ui-po`. Require separate approval of the corrected spec and a replacement ticket. In a linked batch retain unaffected tickets and include any explicitly added tickets only after validating their `Specification Ready`.
- Route the updated set through TDD, Dev and Review before returning to the same QA worker. Preserve accepted IDs in `Addresses` on the changed `Specification Ready`, `Test Ready` and `Implementation Ready`. Review checks these IDs on its inputs. Keep its verdict format unchanged. For mixed decisions, resume QA on the approved candidate and discard only rejected observations.

## Progress And Oscillation

Track each finding by qualified ticket, producer role and stable ID. A cycle makes progress only when an ID closes or new evidence changes the factual observation. Rewording a finding or changing the requested correction alone does not count.

Apply the [API and UI correction limits](../../shared/delivery.md#api-and-ui-correction-limits). Return `Blocked` when a limit is reached. Preserve unresolved IDs. Create a new ID only for a newly observed problem allowed by the role's correction policy.
