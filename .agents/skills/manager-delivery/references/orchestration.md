# Manager Delivery Orchestration

## Roles

- `manager-po`: warm `$manager-po`, authoring mode.
- `manager-dev-advice`: warm `$manager-dev`, technical-advice mode.
- `manager-tdd`: warm `$manager-tdd`, test mode.
- `manager-dev`: `$manager-dev`, implementation mode, started after `Test Ready`.
- `manager-review`: independent `$manager-review`, started after `Implementation Ready`.
- `manager-qa`: independent `$manager-qa`, started after `Review Go`.

Reuse each role for corrections. Replace only an unavailable role or an inspection worker with stale access under [environment recovery](../../shared/environment.md). Restore that role's authorized inputs and continue the interrupted pass.

Delivery is artifact-first. The latest validated artifact of each reached state and the active `Spec Revision Ticket` are the recovery source of truth. Do not send obsolete conversation, summaries, or interpreted history.

## Canonical Envelopes

Follow the [shared envelope and isolation rules](../../shared/delivery.md#manager-and-ui-envelopes). Send the listed blocks in order and in full, even to a warm worker. Copy fields, relevant findings and PM replies verbatim. Append any active assets once, then the active `Spec Revision Ticket` once. The ticket is mandatory from Test onward. After an approved amendment, retain the original questions and decision but use only the replacement ticket. Stop if copies of the active ticket disagree.

### Authoring

| Pass | Inputs for `manager-po` |
| --- | --- |
| Initial request | `PM Intent` |
| Product answer | previous `Product Questions` and PM answers |
| Technical advice | previous `Technical Question For manager-dev` and matching `Technical Manager Advice` |
| Accepted change | original `Spec Questions` and PM decision |

### Technical Advice

Send `manager-dev-advice` exactly one `Technical Question For manager-dev`.

### Dependencies

Apply the [shared dependency protocol](../../shared/dependencies.md). Only `manager-po` can propose a standalone request with requester `manager`. Give the PO the original intent and missing public capability, excluding implementation, test and QA internals. Relay the proposal alone through the host.

For an existing `Design System Intent Required` checkpoint, validate the original local artifact as `manager-po`. Retain the full original as evidence. Map it to the shared proposal with provider `ui`, a stable key for the missing UI capability, the verbatim proposed DS intent and any active assets, and the relevant public outcome as acceptance. Leave broader workflow details as context. Ask the same PO to clarify any ambiguity and seek approval for a changed proposal. Reuse an explicit approval only when it clearly covers this exact proposal. An old waiting status carries no approval.

### Test

| Pass | Inputs for `manager-tdd` |
| --- | --- |
| Initial | `Feature Spec Ready` |
| Review correction | `Review Ko` projection for TDD and latest `Test Ready` |
| QA correction | `QA Ko` |
| Approved amendment | corrected `Feature Spec Ready` with accepted `SQ-*` IDs in `Addresses` |

### Implementation

| Pass | Inputs for `manager-dev` |
| --- | --- |
| Initial | `Test Ready` |
| Review correction | `Review Ko` projection for Dev including any finding behind a test exposing an implementation gap, then latest `Test Ready` |
| QA correction | `QA Ko` and new `Test Ready` |
| Approved amendment | corrected `Test Ready` |

### Source Review

| Pass | Inputs for `manager-review` |
| --- | --- |
| Initial | `Implementation Ready` |
| Review correction | full previous `Review Ko`, latest `Implementation Ready` and latest `Test Ready` |
| QA correction | triggering `QA Ko`, new `Implementation Ready` and new `Test Ready` |
| Approved amendment | new `Test Ready` and `Implementation Ready`, both carrying accepted IDs in `Addresses` |

### QA

| Pass | Inputs for `manager-qa` |
| --- | --- |
| Initial | latest `Implementation Ready` and `Review Go` |
| QA correction | previous `QA Ko`, new `Implementation Ready` and final `Review Go` |
| Rejected change (resume) | `Spec Questions`, PM decision, latest `Implementation Ready` and latest `Review Go` |
| Approved amendment | accepted `Spec Questions`, PM decision, new `Implementation Ready` and final `Review Go` |

## Allowed Results

- `manager-po`: `Product Questions`, `Technical Question For manager-dev`, `Feature Spec Ready`, standalone `Dependency Intent`, or `Blocked`. Accept `Design System Intent Required` only for legacy recovery.
- `manager-dev-advice`: `Technical Manager Advice` or `Blocked`.
- `manager-tdd`: `Test Ready` or `Blocked`.
- `manager-dev`: `Implementation Ready` or `Blocked`.
- `manager-review`: `Review Go`, `Review Ko`, or `Blocked`.
- `manager-qa`: `QA Go`, `QA Ko`, `Spec Questions`, or `Blocked`.

## State transitions

Apply [local validation](../SKILL.md) to each result except standalone proposals before progressing. Send `Product Questions` and `Spec Questions` to the host and resume with the verbatim decision. Route each technical question through `manager-dev-advice`. Check `Responds to` against the pending `TQ-*` before returning the advice to the same PO. Handle external needs through [dependencies](#dependencies).

Route the approved `Feature Spec Ready` through Test, Implementation, Source Review and QA in order. Never enter QA without the current implementation and its `Review Go`. Complete [post-QA verification](../../shared/delivery.md#after-final-qa-go) after every active ticket has passed.

## Corrections

Use the [canonical envelopes](#canonical-envelopes) for the corresponding pass. Check `Addresses` against the accepted `SQ-*` IDs on the approved spec and the corrections routed to each owner on test and implementation results. Preserve the active assets, ticket and stable IDs. A nested review correction keeps the triggering `QA Ko` in the Dev and Review inputs until QA resumes.

- For `Review Ko`, route only each owner's findings, TDD first. Use the corrected `Test Ready` for Dev. When only tests changed and the candidate still passes, retain the previous `Implementation Ready`. If a corrected test exposes an implementation gap, send Dev the matching findings as context with the new test state. Return to Review until `Review Go`, then resume the requesting step.
- For `QA Ko`, route the correction through TDD, Dev and Review, including any nested review correction. Resume the same QA worker with the final verdict and corrected implementation.
- For `Spec Questions`, keep undecided items pending. Send accepted changes to the PO for separate approval. Route the replacement ticket through all four stages, preserving accepted IDs in `Addresses`. For rejection alone, resume the same QA pass with the existing candidate.
- For `Blocked`, restore missing authorized inputs from the checkpoint and resume the affected role. Report missing external evidence or unresolved blockers to the host.
