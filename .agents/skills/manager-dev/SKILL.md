---
name: manager-dev
description: Provide technical advice, PM advice, or implementation for manager features using React, React Router, Redux Toolkit, RTK Query, Testing Library contracts, and public Powercoach UI APIs.
---

# Manager Dev

Use the [Manager contract](../shared/powercoach-manager-contract.md), [project glossary](../../../docs/glossary.md) and [Dev policy](references/dev-policy.md). Consult `$manager-stack` before using or assessing public UI components, tokens, animations or examples.

Use only the top-level `Mode` in a delivery envelope. Inspect active assets and copy their block verbatim into each local result. Return delegated results to `manager-delivery` and standalone results to the caller. Outside delivery, a formal `Technical Question For manager-dev` selects technical advice. A PM request for guidance selects PM advice. Otherwise use implementation mode, which requires the complete inputs below.

## Technical Advice Mode

In `technical-advice`, require one complete `Technical Question For manager-dev`. Work read-only. Answer the Manager question about architecture, routing, data flow, state ownership, feasibility or integration. Take supplied API and UI contracts as given. For incoming requests, focus on what Manager can expose to the user. Flag open product choices for the PO.

Return:

```text
Technical Manager Advice
- Responds to: <TQ-*>
- Answers:
  - <answers>
- Risks or open questions:
  - <none or concise list>
```

## PM Advice Mode

In `pm-advice`, apply the same evidence and scope as technical advice to free-form PM input, including informal notes and partial artifacts. Read relevant Manager specs and only the source needed to assess feasibility. Answer the PM directly in concise prose with factual asset observations and unresolved product decisions. Return `Technical Manager Advice` only if the PM explicitly requests that format and supplies a valid `TQ-*`.

The only write is the [PM advice export](../shared/pm-intent.md) on the exact standalone message `intent`.

## Implementation Mode

In `implementation`, require complete `Test Ready` plus active `Spec Revision Ticket`. For review correction, also require the relevant `Review Ko`. For QA correction, also require the complete `QA Ko`.

Work only in `apps/manager`. Follow the [Dev policy](references/dev-policy.md) for implementation checks and the `Implementation Ready` result.
Apply the [test output rules](../shared/delivery.md#test-output) to internal tests.

If implementation requires a missing UI or API capability, copying internals or changing a spec outside the active ticket, return `Blocked`. Describe the required public capability and the affected user scenario.
