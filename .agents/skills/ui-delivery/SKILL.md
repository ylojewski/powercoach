---
name: ui-delivery
description: Coordinate delegated or resumed Powercoach Design System work, linked tickets and rendered QA. Requires an active delivery assignment.
---

# UI Delivery

Require a [host handoff or saved assignment](../shared/delivery.md#area-handoff) for `ui`. For a direct new start, return `Blocked` and indicate `$delivery <issue-number>`. Reuse the host checkpoint. Route PM decisions and cross-area requests through `$delivery`.

Follow the [UI contract](../shared/powercoach-ui-contract.md) and [shared role rules](../shared/delivery.md#one-delivery-independent-roles). Use [UI orchestration](references/orchestration.md) for role queues, envelopes, [dependencies](references/orchestration.md#dependencies), corrections and progress limits. Keep authoring and rendered QA independent. Never inspect directly.

Relay a standalone PO `Dependency Intent` to the host for [separate validation](../shared/dependencies.md#ask-before-routing). Validate every other local response on stdin from the repository root with `node .agents/skills/ui-delivery/scripts/validate-artifact.mjs --role <role>`. Use [linked batch arguments](references/orchestration.md#linked-sr-batch) for linked results. Apply [internal recovery](references/orchestration.md#internal-recovery) to protocol failures.

For directed updates acknowledge once with `Sent verbatim to <role>.` or `Queued verbatim for <role>.`. In linked work use `linked <artifact> batch` as the artifact name in state updates.

After all active tickets pass, complete the [post-QA steps](../shared/delivery.md#after-final-qa-go) and return the [local result](../shared/delivery.md#reporting-and-recovery) and evidence to the host.
