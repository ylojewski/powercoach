# API delivery orchestration

## State and workers

Keep the bounded PM intent, original attachments, explicit decisions, current ticket(s), latest validated artifact for each reached state and open finding IDs with their latest evidence. Keep one active request and a FIFO queue per role. Route directed PM updates verbatim to the named role when idle. Workers return a result to Delivery. Delivery alone dispatches workers, waits and checks the result before advancing. Recover a lost worker using its last complete artifacts and current request; preserve the independence of source review and runtime QA.

| Role | Skill | Top-level mode | Work |
|---|---|---|---|
| api-po | api-po | authoring | Author an approved public contract or request decisions. |
| api-dev-advice | api-dev | technical-advice | Answer one TQ for the author. |
| api-tdd | api-tdd | test | Own API and RTK tests, assess impact and decide test feedback. |
| api-dev | api-dev | implementation | Make tests green through production changes or return Test Feedback. |
| api-review | api-review | source-review | Independently assess source, tests, build and generated artifacts. |
| api-qa | api-qa | qa | Independently exercise the approved contract and consumer surface. |

Assign separate workers to `api-po` and `api-qa`. Create the implementation worker after `Test Ready`, the reviewer after `Implementation Ready` (or earlier for technical arbitration only) and QA after `Review Go`. They receive the routed artifacts and original evidence. Advice requested directly by the PM through `api-dev` stays outside this state machine.

## Request and supply

Follow [shared delivery](../../shared/delivery.md) and [dependencies](../../shared/dependencies.md). These steps also apply when API is already delivering a capability requested by another scope.

1. Route the exact approved intent through the normal `intent` stage, preserving acceptance criteria and assets. Supply only permitted context. Keep the dependency ID, parent, approval evidence and requester checkpoint in the shared record. Obtain separate PM approval on the API specification. Record the approved API tickets including any amendments. After QA Go, complete the [supplier build and changeset](../../shared/delivery.md#after-final-qa-go). Return the matching independent verdicts, the approved note path and public evidence such as a resolved OpenAPI operation and a compiled RTK call.
2. For an outgoing need, first validate any reporting worker's local result (including `Blocked` and writer integrity where applicable). Preserve the active stage, exact request, latest validated results, IDs, tickets, decisions and relevant baseline. Reuse an equivalent dependency. Ask `api-po` for a [standalone proposal](../../api-po/references/question-routing.md) only for a new gap.
3. Accept the standalone JSON only from the requesting PO. Validate it through `node .agents/skills/shared/scripts/dependencies.ts check` on stdin. Verify `requester` is `api`, provider, intent, acceptance and evidence. Record the proposal and present it to the PM as a question. Keep it separate from the local exchanges below. Ask again on each reformulation. Dispatch the approved intent to the provider's Delivery automatically. Pause the affected work and report its [dependency status](artifacts.md#dependency-status). Never grant a DB test edit via an API ticket.
4. Accept `deliver` with the provider's qualified tickets, Review Go, QA Go and public evidence. Once all required deliveries arrive, restore the checkpoint immediately with open findings and answers. Take fresh writer snapshots only after closing previous exchanges. Skip a separate acceptance probe. If normal API checks expose a supplier discrepancy, send reproduction evidence to root Delivery for `rework` on the same dependency. Route a public scope change through PO approval before implementation.

## Canonical envelopes and transitions

Every local worker envelope starts with `$<skill>` and a separate `Mode: <mode>` line. An optional `Delivery Recovery` follows. Send the main blocks in the table’s order. Multi-ticket envelopes group consecutive blocks by artifact type. After the main blocks insert the active `PM Visual Assets` once, then the active `Linked SR Batch` if applicable, then one complete `Spec Revision Ticket` per active spec. Tickets start at the first approved spec. Strip duplicate copies of a shared annex from stored artifacts only after verifying that the originals agree. Downstream workers must receive the full fields and item blocks, including the findings whose IDs are referenced.

| Validator stage | Recipient | Main blocks, in order | Result and routing |
|---|---|---|---|
| intent | api-po | PM Intent | PQ to PM or one TQ to adviser. |
| product-answer | api-po | Product Questions, PM Answers | Continue authoring. After the explicit go on the proposed scope, route Specification Ready to test. |
| advice-request | api-dev-advice | Technical Question For api-dev | Send the matching Technical Specification Advice to the author. |
| advice-answer | api-po | Technical Question For api-dev, Technical Specification Advice | Continue authoring and obtain go on the scope. |
| test | api-tdd | Specification Ready | Test Ready to implementation. This also applies to an approved SQ amendment. |
| implementation | api-dev | Test Ready | Implementation Ready to review, or Test Feedback to TDD. |
| test-feedback | api-tdd | Test Feedback, optional Feedback Ruling, latest Test Ready | Decide every TF and return the full Test Ready. |
| review-feedback | api-review | Test Feedback, latest Test Ready | Arbitrate a persistent technical dispute after TDD. Return Feedback Ruling. |
| review | api-review | Implementation Ready, Test Ready | Review Go to initial QA. Review Ko starts source correction. |
| qa | api-qa | Implementation Ready, Review Go | QA Go completes this spec’s QA. QA Ko starts QA correction. Spec Questions go to the PM. |
| test-review | api-tdd | Review Ko owner projection, last Test Ready | Correct any affected tests while preserving the CR IDs. |
| implementation-review | api-dev | Review Ko owner projection with addressed test findings, latest Test Ready | Correct implementation or align with the corrected tests. |
| review-correction | api-review | full preceding Review Ko, latest Implementation Ready, latest Test Ready | Recheck the findings and impacted paths, then resume the requesting stage. |
| test-qa | api-tdd | full QA Ko, latest Test Ready | Translate findings into regression tests and carry any untestable finding verbatim. |
| implementation-qa | api-dev | full QA Ko, corrected Test Ready | Implement the correction. |
| review-qa | api-review | full QA Ko, corrected Implementation Ready, corrected Test Ready | Review the changes, completing any nested source correction first. |
| qa-correction | api-qa | full preceding QA Ko, corrected Implementation Ready, final Review Go | Repeat affected observations and adjacent cases, keep unresolved IDs. |
| qa-resume | api-qa | Spec Questions, PM Decision, latest Implementation Ready, latest Review Go | Drop rejected observations and resume the interrupted pass. |
| spec-change | api-po | Spec Questions, PM Decision | Prepare the amendment for accepted SQs. Emit Specification Ready only when Yann already approved this exact complete proposed scope and revision. |
| approve-change | api-po | Spec Questions, PM Decision, final Product Questions, PM Answers | On explicit go, emit corrected Specification Ready with a replacement SR and the accepted SQ IDs in Addresses. |
| review-spec-change | api-review | corrected Implementation Ready, corrected Test Ready | Re-review the approved amendment after the normal test and implementation stages. |
| qa-spec-change | api-qa | preceding Spec Questions, PM Decision, corrected Implementation Ready, final Review Go | Check the new contract against the accepted decision. |

## Test integrity and feedback

Before each TDD pass (`test`, `test-feedback`, `test-review`, `test-qa`, including retries), capture the [generic suites](../../shared/powercoach-api-contract.md#business-and-generic-suites). Verify the same private snapshot at every receipt including a blocker. The [shared inventory](../../shared/scripts/integrity.ts) tracks additions, changes, renames and deletions under the API OpenAPI scripts, RTK scripts and RTK source tree, plus generator and generated-module test names. It also protects all DB and TypeBox suites, support and test commands on API writer passes. Business tickets have no exceptions.

~~~sh
snapshot="$(mktemp -d)/tdd.json"
node .agents/skills/api-delivery/scripts/artifact/validate.ts --role api-tdd --stage test --envelope --snapshot "$snapshot"
node .agents/skills/api-delivery/scripts/artifact/validate.ts --role api-tdd --stage test --exchange --snapshot "$snapshot"
~~~

For explicitly approved transverse work only, check the active ticket and PM decision. At dispatch append one `--allow-generic '<spec>#<SR>=<suite-path>'` per affected suite. For example, `--allow-generic 'apps/api/docs/specifications/transverse/react-generation.md#SR-001=packages/data-react/src/lib/rtk/generated/endpoints.generated.test.ts'`. The CLI binds these paths to the active transverse member in the private snapshot. In a linked correction only members with current findings can receive a grant. Each changed file must appear in that member's returned Test Ready. Never grant a blanket exemption to a linked batch or pass this option at receipt or to Dev. A correction inherits the approved boundary and needs a fresh snapshot.

Reject any unauthorized diff before accepting Test Ready or starting Dev. Preserve evidence and distinguish concurrent work. Route restoration of unauthorized TDD changes to TDD against the original baseline. Recheck that baseline before retrying. Give Review the results and diffs without exposing private snapshots. Never accept a standalone result as a substitute for an exchange.

For a blocker during a granted edit, use the [interrupted test pass](../../shared/delivery.md#interrupting-an-api-or-db-test-pass) procedure before reporting the blocker.

Before each Dev pass, including corrections and retries, check the TDD impact against actual affected layers, fixtures, mounting inventories, integration and client tests. Require relevant red evidence before new behavior, or a specific reason for green. Expect unchanged generic suites on business tickets and require the affected feature and integration coverage. Return an incomplete handoff to TDD. Preserve the test diff including untracked files for review. Avoid overlapping writers.

From the repo root, use a fresh path outside the checkout for each dispatch. Substitute the current implementation stage and linked ticket arguments on both commands. Feed the exact envelope and exchange on stdin.

~~~sh
snapshot="$(mktemp -d)/tests.json"
node .agents/skills/api-delivery/scripts/artifact/validate.ts --role api-dev --stage implementation --envelope --snapshot "$snapshot"
node .agents/skills/api-delivery/scripts/artifact/validate.ts --role api-dev --stage implementation --exchange --snapshot "$snapshot"
~~~

For Dev the CLI records the request and full SHA-256 inventory at dispatch, including untracked suites, test support and runner controls. It checks the same inventory before accepting any return, including feedback or a blocker. Keep the snapshot private to Delivery. Compare the full diff as well, including test configuration, dependency changes and exclusions. A mismatch suspends progression. Identify concurrent edits without overwriting user work. Record any Dev violation, send the evidence to Review and have TDD alone restore the appropriate contract before resuming. Never recapture a changed baseline as a substitute for verification.

1. Dev may interrupt any implementation stage with ticketed Test Feedback. Save the original stage, findings, assets, test state and linked membership. No ready result can accompany the interruption. Validate the exchange. Retain full items by spec, ticket and TF ID, including original evidence on repeats.
2. Use `test-feedback` with the complete TF history and latest Test Ready. TDD decides first. Check each reason, test change and rerun. Resume the interrupted Dev stage with the latest Test Ready and original correction blocks. Preserve active CR, QA and SQ IDs.
3. For a persistent technical disagreement on the same TF, send `review-feedback` to the independent reviewer and return the ruling to TDD at `test-feedback`. Enforce the ruling on resumption. This consultation does not advance the review pass. Route a genuine product ambiguity to the PO for a PM decision through the existing authoring and approval process. Do not silently change the spec.
4. In every subsequent envelope containing Test Ready, insert the complete Test Feedback blocks followed by applicable Feedback Ruling blocks **immediately before the first ready block**, after any QA Ko or Review Ko. Include these blocks once. Preserve all decisions in Test Ready across corrections. Compare against Delivery's saved records to prevent omitted or rewritten history. Supply both ready states and all feedback to every source review. QA stays independent.
5. For linked work, use qualified `--tickets`. Feedback and rulings may cover affected members only. Keep the whole batch suspended, include all latest Test Ready blocks in each request and preserve untouched members exactly in TDD results. Follow the same stable-ID correction limits below. A TF never advances a spec revision.

## Corrections and amendments

For a `Review Ko`, project the complete findings owned by `api-tdd` when they exist. Send a developer projection for implementation findings and the CR items addressed by the latest corrected tests. Reuse unchanged state when a correction does not require that role. Never send only CR identifiers. Return the complete previous report and latest state to review. For a `QA Ko`, preserve that report through test, implementation, review and QA, including through a nested `Review Ko`. A corrected `Review Go` can lead to the first, initial QA pass; each worker owns its pass counter.

For an SQ, compare *each ID* to the verbatim PM decision. Rejected observations do not create an SR. Accepted observations return to PO, advance the spec’s revision by one and run test → implementation → review → QA. With mixed answers carry their original wording, account for every ID and revise only the accepted scope. If an amendment requires a TQ, keep the original SQ, PM decision and prior SR in Delivery state. Dispatch the ordinary `advice-request` and `advice-answer` envelopes with their listed blocks. Restore the complete amendment context at `approve-change`. An undecided question yields `Awaiting PM`.

During nested source corrections, the latest Test Ready retains active QA and accepted SQ IDs. Corrected Test Ready and Implementation Ready add the CR IDs from their projections to those active IDs. Keep the triggering QA Ko in Delivery state and restore it at qa-correction with the corrected Implementation Ready and Review Go. In a linked batch, compare each result outside the projected findings with its retained validated state, including prior Addresses.

For a linked PM decision, send `spec-change` and `approve-change` only the complete original Spec Questions blocks for specs with at least one accepted SQ, together with the complete verbatim decision. A block for one affected spec may contain both accepted and rejected IDs. Delivery checks that Addresses names precisely its accepted IDs. Keep rejection-only specs in the ledger with the same ticket and validated state, then resume their QA with `qa-resume`. When amendment QA is linked, use the same affected-spec projection at `qa-spec-change`.

## Linked work, validation and recovery

Default to one active spec. Link tickets when the PM explicitly requests an atomic delivery or validated technical evidence makes separate delivery impossible without a temporary incompatible contract. Record the reason. The batch groups existing tickets; each result belongs to one spec. When raw SR numbers collide, qualify all ticket references with the spec path. Keep a complete set of latest ready states and relevant finding projections. Aggregate unchanged earlier results with corrected results for every active ticket. One member’s QA Go does not finish the rest. On an accepted amendment, replace only the changed tickets and retain the other validated state. A new ticket outside the batch needs explicit batch membership and a validated Specification Ready.

Run the artifact validator for local dispatches and receipts. Use the current skill names above for every new dispatch. `--exchange` also reads earlier skill names in saved exchanges. Keep their original envelopes intact for snapshot checks. Dependency proposals use the [separate shared checker](#request-and-supply).

~~~sh
node .agents/skills/api-delivery/scripts/artifact/validate.ts --role api-review --stage review --envelope
node .agents/skills/api-delivery/scripts/artifact/validate.ts --role api-review --stage review --exchange
node .agents/skills/api-delivery/scripts/artifact/validate.ts --role api-tdd --tickets 'apps/api/docs/specifications/v1/coach/roster.md#SR-001,apps/api/docs/specifications/transverse/react-generation.md#SR-001'
node .agents/skills/api-delivery/scripts/artifact/validate.ts --role api-delivery
~~~

Supply the original envelope via stdin for `--envelope`. For `--exchange` append a standalone `BEGIN ROLE RESULT` line followed by the exact worker response. A standalone received result can be checked using `--role` alone. Apply `--tickets` to both checks for linked work. Never synthesize a worker’s result from a diff or logs. Delivery checks actual approval, the meaning of verbatim decisions, path/line evidence, preservation of complete owner projections and whether two outputs really close the same finding. Syntax validation alone cannot decide those facts.

Retry a malformed result or recoverable missing artifact once with the same worker, state and a `Delivery Recovery` block. If the role is technically unavailable, recover it from validated artifacts. If it asks for information already present, send that information directly. A repeated identical protocol failure or genuinely unavailable evidence produces `Blocked`. Track objective correction progress by role, stable ID and evidence. Stop for a decision if the same unresolved IDs and evidence persist after two completed corrections, a closed ID reappears twice with the same evidence, or six correction cycles finish without QA Go. After QA Go for every active ticket, complete the [post-QA steps](../../shared/delivery.md#after-final-qa-go) for the API root or DEP before returning a successful result. Keep deployment and external publication outside this flow unless separately authorized.
