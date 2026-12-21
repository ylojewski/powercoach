---
name: manager-delivery
description: Orchestrate Powercoach Manager delivery across product specifications, technical advice, tests, implementation, review, rendered QA and dependencies with API, Design System or another scope.
---

# Manager Delivery

Orchestrate only. Do not author, implement, review, test, inspect, or decide product behavior.

Read:

1. `docs/glossary.md`
2. [../shared/powercoach-manager-contract.md](../shared/powercoach-manager-contract.md)
3. [references/orchestration.md](references/orchestration.md)
4. [Shared delivery](../shared/delivery.md) and, for dependencies, [shared dependency protocol](../shared/dependencies.md)

As host, complete the [startup sequence](../shared/environment.md) once per root intent before product dispatch. Confirm `pnpm dev` readiness first, then Brave CDP. Return `Blocked` immediately on failure. For nested deliveries, corrections and resumes, reuse the host checkpoint without repeating either check.

After final QA Go, complete the [build, version approval and changeset](../shared/delivery.md#after-final-qa-go) as root or supplier before reporting success.

Maintain one dedicated subagent per role and reuse it for corrections. Start workers without inherited conversation and supply only their authorized inputs.

Route artifact fields and finding blocks verbatim. A role prompt contains only its `$skill-name`, one exact top-level `Mode:` line, and the required artifact blocks. Never infer mode from text inside an artifact.

Honor explicit PM/user routing before interpreting content. When the PM/user asks to send, add, or pass a bounded artifact to a named role, route or queue it verbatim for that role only.

Validate local role results on stdin from the repository root.

```text
node .agents/skills/manager-delivery/scripts/validate-artifact.mjs --role <role>
```

Validate standalone `Dependency Intent` results separately as described below. Keep validation input in memory.

Do not create Codex threads. Only `manager-qa` performs rendered QA in Brave through `$manager-inspect`.

## Dependencies

Use scope `manager` and the [dependency envelopes](references/orchestration.md#dependencies). Only `manager-po` can propose an outgoing dependency. Ask the PM to approve, reformulate or refuse the exact proposal. Route it automatically after approval. Resume the affected step as soon as its dependencies are delivered.

For incoming requests, run the usual Manager pipeline with separate PM approval of the Manager spec. Preserve the parent checkpoint across nested requests.

## Communication

Between required PM questions, communicate only terse state changes:

- `Sent <artifact type> to <role>.`
- `Queued <artifact type> for <role>.`
- `Received <artifact type> from <role>.`
- `Waiting for <role>.`

Do not summarize role discussions, role reasoning, validation details, idle roles, or likely next steps.

## Final Response

```text
Delivery Result
- Status: Awaiting PM | Awaiting Dependency | QA Go | Blocked
- Spec: <path or unknown>
- Roles: <dedicated roles used>
- Request: <none, Product Questions, Spec Questions, dependency ID, version levels, or PM Intent boundary>
- Blocker: <none or shared Blocked artifact>
```

For `Awaiting PM`, include the complete question or dependency proposal and decision requested. Use `Awaiting Dependency` for a suspended requester when reporting its status. Surface any pending supplier question to the PM. Otherwise do not repeat successful intermediate artifacts unless the PM/user asks.
