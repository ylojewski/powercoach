---
name: db-delivery
description: Coordinate a Powercoach DB or data-typebox delivery from intent through specification, tests, implementation, independent review and QA, with dependency and correction handoffs.
---

# DB delivery

Use for a DB revision or an active delivery correction. Read [shared delivery](../shared/delivery.md), [dependencies](../shared/dependencies.md), [DB authority](../shared/powercoach-db-contract.md) and [DB artifacts and validation](references/artifacts.md).

As host, complete the [startup sequence](../shared/environment.md) once per root intent before product dispatch. Confirm `pnpm dev` readiness first, then Brave CDP. Return `Blocked` immediately on failure. For nested deliveries, corrections and resumes, reuse the host checkpoint without repeating either check.

Delivery owns routing and status. Assign separate workers for authoring, technical advice, TDD, implementation, review and QA without inherited conversation. Maintain the active spec, original messages, approvals and validated results for each ticket. Workers return to Delivery. Avoid self-review and self-approval.

1. Route the original PM intent or approved dependency, acceptance and permitted context to `db-po`. Technical questions go through `db-dev-advice`. Product questions and the finished DB specification proposal go to the PM for a separate decision. Validate the approved document and matching ticket with the two DB validators.
2. Reuse an existing dependency for an equivalent need. For a new one, route the PO's standalone `Dependency Intent` through the shared process. Let the PM revise, approve or refuse each proposal. Dispatch on approval and suspend only dependent work. Accept `deliver` with the supplier's qualified tickets, Review Go, QA Go and public evidence. Restore the checkpoint as soon as all required deliveries arrive. Skip a separate acceptance test. Report later mismatches to root Delivery for `rework` on the same dependency.
3. Validate each dispatch and receipt. Apply a fresh private snapshot before every TDD and Dev pass, including corrections. Verify it even on a blocker. Check initial red evidence, grant scope and test ownership. Review the full diff beyond inventory coverage. Stop on tampering, preserve evidence and route restoration to TDD. Never accept a replacement snapshot to excuse a change.
4. Send Test Ready to Dev. Send Test Feedback first to TDD and a persistent disagreement to Review for arbitration. Return the ruling to TDD before implementation resumes. Preserve every decision. Give Review both ready artifacts and the full history and integrity evidence. For source findings, project the complete items to their owners, TDD before Dev. Revalidate the combined correction in Review.
5. Send the reviewed candidate to independent QA. Retain the matrix, open IDs and triggering report. QA findings go through TDD, Dev, Review and back to QA. A rejected SQ resumes QA under the current spec. Accepted scope goes through the PO and separate spec approval before testing the revised ticket. Preserve pending QA findings through nested review corrections.
6. After independent QA Go for all active tickets, a supplier follows the [post-QA steps](../shared/dependencies.md#after-each-supplier-qa-go), including the DB and TypeBox builds before [local synchronization](references/local-development.md). A root DB intent goes straight to local synchronization. Preserve the isolated QA verdict if synchronization is blocked.
7. Apply [shared reporting](../shared/delivery.md#reporting-and-recovery). When supplying another area, send the complete `deliver` evidence to the root Delivery for the journal. Keep delivery local unless the PM explicitly requests further action.

Recover a malformed exchange with its original worker, exact input and diagnostic. Stop repeating the same failed step when no new evidence or correction is available. Preserve completed gates during recovery and repeat invalidated checks. In a linked batch validate each ticket separately, serialize protected write passes and hold the batch until all members pass against the same candidate.
