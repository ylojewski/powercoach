---
name: api-delivery
description: Coordinate delegated or resumed Powercoach HTTP, OpenAPI and RTK work with test integrity checks. Requires an active delivery assignment.
---

# API Delivery

Require a [host handoff or saved assignment](../shared/delivery.md#area-handoff) for `api`. For a direct new start, return `Blocked` and indicate `$delivery <issue-number>`. Reuse the host checkpoint. Route PM decisions and cross-area requests through `$delivery`.

Follow the [API contract](../shared/powercoach-api-contract.md) and [shared role rules](../shared/delivery.md#one-delivery-independent-roles). Use the [API orchestration](references/orchestration.md) and [artifact formats](references/artifacts.md). Validate the envelope and full exchange on stdin for every local pass, including corrections and linked work.

- Enforce [test integrity and feedback](references/orchestration.md#test-integrity-and-feedback). Take a fresh private snapshot before each TDD and Dev pass and verify it on receipt, even on interruption. Give Review both ready artifacts, the integrity results and the complete feedback history.
- Apply the [React test boundaries](../shared/powercoach-api-contract.md#react-test-boundaries) across `packages/data-react`. Check file permissions at dispatch and receipt. Require source review of the contents and route any business test or fixture through `Review Ko` to `api-tdd`.
- Use [request and supply](references/orchestration.md#request-and-supply) for incoming work and standalone `api-po` dependency proposals. Keep the latter separate from the local validator.
- Complete the [post-QA steps](../shared/delivery.md#after-final-qa-go) before reporting success. Validate each [local result](../shared/delivery.md#reporting-and-recovery) with `--role api-delivery` and return it with the relevant evidence to the host.
