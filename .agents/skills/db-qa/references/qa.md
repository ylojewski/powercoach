# Independent DB QA

Include any active QA findings or PM decisions with the [required inputs](../SKILL.md). Derive a matrix before running probes. Capture each affected EX, UC, preservation guarantee and adjacent unchanged case with preconditions, action, expected result and evidence. Use the actual candidate, including new files, in a disposable copy. Keep probe files and sanitized logs outside the delivered change. Use package entry points, commands and observable SQL, without reading implementation code or test assertions to infer expected results.

## Persistence

Use the [DB isolation rules](../../shared/powercoach-db-contract.md#isolation-and-verification). Build the candidate package first. Use a fresh PostgreSQL database for a clean install. For preservation claims, use another database for the upgrade. In that case run the package migration command in the baseline checkout against the second database, populate representative historical data through the baseline contract, then run the candidate migrations against that same database. Record identifiers, links and values before and after. Compare both states to the approved expectations. A clean install alone cannot demonstrate preservation.

Probe both accepted and rejected operations as applicable. Include boundary values, nulls, defaults, duplicates, valid IDs in invalid combinations, link removal and updates. After an expected error use a separate transaction or roll back to a savepoint before verifying the surviving rows. Capture PostgreSQL error codes and constraint names when relevant. For a [targeted seed](../../shared/powercoach-db-contract.md#database-targets), use `migrateTo` from `@powercoach/db` on a fresh disposable connection. Verify the data at the relevant target and after the full sequence. Independently check the production migration path without demo seeds. Never rely on a guessed serial value.

## Generated models

Keep any domain-specific consumer probe in the disposable QA workspace outside `packages/data-typebox`. Follow the [TypeBox test boundaries](../../shared/powercoach-db-contract.md#typebox-test-boundaries) when reporting missing coverage.

Load `@powercoach/db` and `@powercoach/data-typebox` from a consuming workspace with those dependencies. Compare the exported Drizzle table keys with `selectSchemas`, `insertSchemas` and `updateSchemas` separately, including removals and renamed keys. Validate representative values against the compiled models using TypeBox and the expected format registrations. Distinguish a missing property, an explicit null, an invalid value and a defaulted value. Compile a small consumer using the actual declarations and `Static` for any promised static behavior. Exercise a clean regeneration and a second build in the same copy when relevant. A generator test alone cannot demonstrate a working public import.

## Decision

Return `QA Go` only with the observed matrix and evidence locations for all in-scope claims. A mismatch is `QA Ko` with stable `QA-*`, expected/observed data, reproducible evidence and correction. A genuinely undecided product outcome is a `Spec Questions` result with `SQ-*`. If a necessary probe cannot run, return `Blocked` naming the missing capability and point of resumption. Retest corrections, related rows and unchanged adjacent cases. Never substitute Review, CI or TDD logs for QA observations.
