---
name: db-delivery
description: Coordinate delegated or resumed Powercoach persistence, migrations and TypeBox work with isolated QA. Requires an active delivery assignment.
---

# DB Delivery

Require a [host handoff or saved assignment](../shared/delivery.md#area-handoff) for `db`. For a direct new start, return `Blocked` and indicate `$delivery <issue-number>`. Reuse the host checkpoint. Route PM decisions and cross-area requests through `$delivery`.

Follow the [DB contract](../shared/powercoach-db-contract.md) and [shared role rules](../shared/delivery.md#one-delivery-independent-roles). Use the [DB JSON exchanges and validators](references/artifacts.md). Keep a private checkpoint per ticket.

Enforce the [TypeBox test boundaries](../shared/powercoach-db-contract.md#typebox-test-boundaries) across the entire package. Grant only generic changes under a transverse ticket. A valid snapshot confirms file permissions only. Require source review of the test content and route any business test in TypeBox through `Review Ko` to `db-tdd`.

1. Pass the original intent or approved request and acceptance to `db-po`. Route technical questions to `db-dev-advice`. Obtain separate DB spec approval through the host and verify the spec and ticket with both DB validators.
2. Forward standalone PO proposals under the [dependency protocol](../shared/dependencies.md). Save the interrupted pass and follow the host’s [resume rules](../shared/dependencies.md#supply-and-resume) for deliveries and withdrawals.
3. Validate each dispatch and receipt. Apply a fresh private snapshot before every TDD and Dev pass, including corrections. Verify it even on a blocker. Check initial red evidence, grant scope and test ownership. Review the full diff beyond inventory coverage. Stop on tampering, preserve evidence and route restoration to TDD. Never accept a replacement snapshot to excuse a change.
4. Send Test Ready to Dev. Send Test Feedback first to TDD and a persistent disagreement to Review for arbitration. Return the ruling to TDD before implementation resumes. Preserve every decision. Give Review both ready artifacts and the full history and integrity evidence. For source findings, project the complete items to their owners, TDD before Dev. Revalidate the combined correction in Review.
5. Send the reviewed candidate to independent QA. Retain the matrix, open IDs and triggering report. QA findings go through TDD, Dev, Review and back to QA. A rejected SQ resumes QA under the current spec. Accepted scope goes through the PO and separate spec approval before testing the revised ticket. Preserve pending QA findings through nested review corrections.
6. After independent QA Go for all active tickets, complete the [post-QA steps](../shared/delivery.md#after-final-qa-go) as root or supplier. Build DB and TypeBox before [local synchronization](references/local-development.md), then obtain version decisions and verify the changeset. Preserve the isolated QA verdict if synchronization is blocked.
7. Send the verified evidence to the host for `complete` or `deliver`. Apply [shared reporting](../shared/delivery.md#reporting-and-recovery).

Recover a malformed exchange with its original worker, exact input and diagnostic. Stop repeating the same failed step when no new evidence or correction is available. Preserve completed gates during recovery and repeat invalidated checks. In a linked batch validate each ticket separately, serialize protected write passes and hold the batch until all members pass against the same candidate.
