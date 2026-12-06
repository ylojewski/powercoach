# API delivery orchestration

## State and workers

Keep the bounded PM intent, original attachments, explicit decisions, current ticket(s), latest validated artifact for each reached state and open finding IDs with their latest evidence. Keep one active request and a FIFO queue per role. Route directed PM updates verbatim to the named role when idle. Workers return a result to Delivery. Delivery alone dispatches workers, waits and checks the result before advancing. Recover a lost worker using its last complete artifacts and current request; preserve the independence of source review and runtime QA.

| Role | Skill | Top-level mode | Work |
|---|---|---|---|
| api-po | api-specifications | authoring | Author an approved public contract or request decisions. |
| api-dev-advice | api-feature | technical-advice | Answer one TQ for the author. |
| api-tdd | api-test | test | Translate UC/EX and corrections into executable public tests. |
| api-dev | api-feature | implementation | Implement the current executable contract and ticket. |
| api-review | api-review | source-review | Independently assess source, tests, build and generated artifacts. |
| api-qa | api-specifications | qa | Independently exercise the approved contract and consumer surface. |

Use separate PO and QA workers even though they share a skill. Create the implementation worker after `Test Ready`, the reviewer after `Implementation Ready` and QA after `Review Go`. They receive the routed artifacts and original evidence. Advice requested directly by the PM through the feature skill stays outside this state machine.

## Canonical envelopes and transitions

Every outgoing worker prompt starts with `$<skill>` and a separate `Mode: <mode>` line. An optional `Delivery Recovery` follows. Send the main blocks in the table’s order. Multi-ticket envelopes group consecutive blocks by artifact type. After the main blocks insert the active `PM Visual Assets` once, then the active `Linked SR Batch` if applicable, then one complete `Spec Revision Ticket` per active spec. Tickets start at the first approved spec. Strip duplicate copies of a shared annex from stored artifacts only after verifying that the originals agree. Downstream workers must receive the full fields and item blocks, including the findings whose IDs are referenced.

| Validator stage | Recipient | Main blocks, in order | Result and routing |
|---|---|---|---|
| intent | api-po | PM Intent | PQ to PM or one TQ to adviser. |
| product-answer | api-po | Product Questions, PM Answers | Continue authoring. After the explicit go on the proposed scope, route Specification Ready to test. |
| advice-request | api-dev-advice | Technical Question For api-dev | Send the matching Technical Specification Advice to the author. |
| advice-answer | api-po | Technical Question For api-dev, Technical Specification Advice | Continue authoring and obtain go on the scope. |
| test | api-tdd | Specification Ready | Test Ready to implementation. This also applies to an approved SQ amendment. |
| implementation | api-dev | Test Ready | Implementation Ready to review. |
| review | api-review | Implementation Ready | Review Go to initial QA. Review Ko starts source correction. |
| qa | api-qa | Implementation Ready, Review Go | QA Go completes this spec. QA Ko starts QA correction. Spec Questions go to the PM. |
| test-review | api-tdd | Review Ko owner projection, last Test Ready | Correct public tests while preserving the CR IDs. |
| implementation-review | api-dev | Review Ko owner projection with addressed test findings, latest Test Ready | Correct implementation or align with the corrected tests. |
| review-correction | api-review | full preceding Review Ko, latest Implementation Ready, latest Test Ready | Re-review the entire affected target and resume the state that requested review. |
| test-qa | api-tdd | full QA Ko | Translate findings into regression tests and carry any untestable finding verbatim. |
| implementation-qa | api-dev | full QA Ko, corrected Test Ready | Implement the correction. |
| review-qa | api-review | full QA Ko, corrected Implementation Ready, corrected Test Ready | Review the changes, completing any nested source correction first. |
| qa-correction | api-qa | full preceding QA Ko, corrected Implementation Ready, final Review Go | Repeat affected observations and adjacent cases, keep unresolved IDs. |
| qa-resume | api-qa | Spec Questions, PM Decision, latest Implementation Ready, latest Review Go | Drop rejected observations and resume the interrupted pass. |
| spec-change | api-po | Spec Questions, PM Decision | Prepare the amendment for accepted SQs. Emit Specification Ready only when Yann already approved this exact complete proposed scope and revision. |
| approve-change | api-po | Spec Questions, PM Decision, final Product Questions, PM Answers | On explicit go, emit corrected Specification Ready with a replacement SR and the accepted SQ IDs in Addresses. |
| review-spec-change | api-review | corrected Implementation Ready | Re-review the approved amendment after the normal test and implementation stages. |
| qa-spec-change | api-qa | preceding Spec Questions, PM Decision, corrected Implementation Ready, final Review Go | Check the new contract against the accepted decision. |

For a `Review Ko`, project the complete findings owned by `api-tdd` when they exist. Send a developer projection for implementation findings and the CR items addressed by the latest corrected tests. Reuse unchanged state when a correction does not require that role. Never send only CR identifiers. Return the complete previous report and latest state to review. For a `QA Ko`, preserve that report through test, implementation, review and QA, including through a nested `Review Ko`. A corrected `Review Go` can lead to the first, initial QA pass; each worker owns its pass counter.

For an SQ, compare *each ID* to the verbatim PM decision. Rejected observations do not create an SR. Accepted observations return to PO, advance the spec’s revision by one and run test → implementation → review → QA. With mixed answers carry their original wording, account for every ID and revise only the accepted scope. If an amendment requires a TQ, keep the original SQ, PM decision and prior SR in Delivery state. Dispatch the ordinary `advice-request` and `advice-answer` envelopes with their listed blocks. Restore the complete amendment context at `approve-change`. An undecided question yields `Awaiting PM`.

During nested source corrections, the latest Test Ready retains active QA and accepted SQ IDs. Corrected Test Ready and Implementation Ready add the CR IDs from their projections to those active IDs. Keep the triggering QA Ko in Delivery state and restore it at qa-correction with the corrected Implementation Ready and Review Go. In a linked batch, compare each result outside the projected findings with its retained validated state, including prior Addresses.

For a linked PM decision, send `spec-change` and `approve-change` only the complete original Spec Questions blocks for specs with at least one accepted SQ, together with the complete verbatim decision. A block for one affected spec may contain both accepted and rejected IDs. Delivery checks that Addresses names precisely its accepted IDs. Keep rejection-only specs in the ledger with the same ticket and validated state, then resume their QA with `qa-resume`. When amendment QA is linked, use the same affected-spec projection at `qa-spec-change`.

## Linked work, validation and recovery

Default to one active spec. Link tickets when the PM explicitly requests an atomic delivery or validated technical evidence makes separate delivery impossible without a temporary incompatible contract. Record the reason. The batch groups existing tickets; each result belongs to one spec. When raw SR numbers collide, qualify all ticket references with the spec path. Keep a complete set of latest ready states and relevant finding projections. Aggregate unchanged earlier results with corrected results for every active ticket. One member’s QA Go does not finish the rest. On an accepted amendment, replace only the changed tickets and retain the other validated state. A new ticket outside the batch needs explicit batch membership and a validated Specification Ready.

Run the artifact validator at each dispatch and receipt:

~~~sh
node .agents/skills/api-delivery/scripts/artifact/validate.ts --role api-review --stage review --envelope
node .agents/skills/api-delivery/scripts/artifact/validate.ts --role api-review --stage review --exchange
node .agents/skills/api-delivery/scripts/artifact/validate.ts --role api-tdd --tickets 'apps/api/docs/specifications/v1/coach/roster.md#SR-001,apps/api/docs/specifications/transverse/react-generation.md#SR-001'
node .agents/skills/api-delivery/scripts/artifact/validate.ts --role api-delivery
~~~

Supply the original envelope via stdin for `--envelope`. For `--exchange` append a standalone `BEGIN ROLE RESULT` line followed by the exact worker response. A standalone received result can be checked using `--role` alone. Apply `--tickets` to both checks for linked work. Never synthesize a worker’s result from a diff or logs. Delivery checks actual approval, the meaning of verbatim decisions, path/line evidence, preservation of complete owner projections and whether two outputs really close the same finding. Syntax validation alone cannot decide those facts.

Retry a malformed result or recoverable missing artifact once with the same worker, state and a `Delivery Recovery` block. If the role is technically unavailable, recover it from validated artifacts. If it asks for information already present, send that information directly. A repeated identical protocol failure or genuinely unavailable evidence produces `Blocked`. Track objective correction progress by role, stable ID and evidence. Stop for a decision if the same unresolved IDs and evidence persist after two completed corrections, a closed ID reappears twice with the same evidence, or six correction cycles finish without QA Go. The final result is `QA Go` only after successful QA for every active ticket. Keep deployment and external publication outside this flow unless separately authorized.

