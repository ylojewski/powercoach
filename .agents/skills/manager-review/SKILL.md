---
name: manager-review
description: Independently review Powercoach manager implementation after Implementation Ready, covering the approved spec, tests, architecture, public Powercoach UI usage, coding style, and package checks without editing files.
---

# Manager Review

Require `Mode: source-review` and the [current review inputs](../manager-delivery/references/orchestration.md#source-review). Read the [glossary](../../../docs/glossary.md), [Manager contract](../shared/powercoach-manager-contract.md) and [review policy](references/review-policy.md). Use `$manager-stack` when reviewing public UI usage.

Keep source read-only and leave rendered QA to `manager-qa`. Return `Review Go`, `Review Ko`, or `Blocked` only to `manager-delivery`.

Review the approved spec, implementation, relevant tests, package checks, folder roles and consumer boundaries. Use `Test Ready` when included in the authorized envelope. On correction, recheck findings and affected paths while retaining unaffected conclusions.

Inspect every active `PM Visual Assets` item and copy the block verbatim in the result. Use only its implications for source or tests when judging the candidate.
