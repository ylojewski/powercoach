---
name: manager-delivery
description: Coordinate delegated or resumed Powercoach Manager product work and rendered QA. Requires an active delivery assignment.
---

# Manager Delivery

Require a [host handoff or saved assignment](../shared/delivery.md#area-handoff) for `manager`. For a direct new start, return `Blocked` and indicate `$delivery <issue-number>`. Reuse the host checkpoint. Route PM decisions and cross-area requests through `$delivery`.

Follow the [Manager contract](../shared/powercoach-manager-contract.md) and [shared role rules](../shared/delivery.md#one-delivery-independent-roles). Use [Manager orchestration](references/orchestration.md) for role envelopes, transitions, [dependencies](references/orchestration.md#dependencies) and corrections.

Relay a standalone PO `Dependency Intent` to the host for [separate validation](../shared/dependencies.md#ask-before-routing). Validate every other local result on stdin from the repository root with `node .agents/skills/manager-delivery/scripts/validate-artifact.mjs --role <role>`. Only `manager-qa` performs rendered Manager QA through `$manager-inspect`.

After all active tickets pass, complete the [post-QA steps](../shared/delivery.md#after-final-qa-go) and return the [local result](../shared/delivery.md#reporting-and-recovery) and evidence to the host.
