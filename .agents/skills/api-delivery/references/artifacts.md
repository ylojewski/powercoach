# API delivery artifacts

Use these exact plain-text headers, fields and stable IDs. The angle-bracketed text below describes the value to supply. For local exchanges each worker returns its main result, the active `PM Visual Assets` if supplied, and the required ticket. Blank lines separate blocks. Put one item per finding or question. Source locations, paths and IDs in control fields are plain text. Preserve verbatim PM input including code or formatting inside its delimiters. An attachment or transcript provides evidence; the PM owns scope.

## Dependency status

A requesting `api-po` can interrupt authoring with one [standalone dependency proposal](../../shared/dependencies.md). Keep this JSON and its decisions in the shared record. Do not mix it into an API artifact or specification.

At an interruption use the `Delivery Result` format below with `Request: DEP-001` (the active dependency ID), `Blocker: none` and no appended blocks. Use `Status: Awaiting PM` while the PM reviews the proposal and `Status: Awaiting Dependency` while waiting for the supplier. Set `Spec: unknown` if no API spec is active. The local validator checks the status and ID shape. Match the ID, state, approval and evidence against the shared record separately.

## PM input and routing

~~~text
PM Intent
BEGIN PM INTENT
<verbatim root issue description or approved dependency intent>
END PM INTENT
~~~

Supply the previous complete `Product Questions` when routing answers, or the complete `Spec Questions` when routing a decision. Preserve the wording, ID mapping and concrete acceptance or rejection. Ask the PM to clarify a genuinely undecided SQ.

~~~text
PM Answers
BEGIN PM ANSWERS
<verbatim answers>
END PM ANSWERS
~~~

~~~text
PM Decision
BEGIN PM DECISION
<verbatim decision covering each affected SQ>
END PM DECISION
~~~

When the PM supplies a local image or video, carry every original path in order. Workers inspect these assets before reporting what they establish. A captured request does not substitute for the live evidence required by a QA claim. Other technical evidence stays in the original intent or evidence fields.

~~~text
PM Visual Assets
- /exact/path/to/capture
~~~

## Authoring and technical advice

~~~text
Product Questions
- PQ-001
  - Context: <known intent and unresolved consumer decision>
  - Question: <one PM decision>
~~~

The final approval question describes the proposed contract, revision and ticket scope before asking for go/no-go.

~~~text
Technical Question For api-dev
- ID: TQ-001
- Target: <feature, HTTP operation or data surface>
- Spec: <spec path>
- Context: <relevant intent and technical evidence>
- Questions:
  1. <specific feasibility question>
~~~

~~~text
Technical Specification Advice
- Responds to: TQ-001
- Answers:
  1. <answer to the corresponding question>
- References: <installed code, contract, documentation or package source>
- Risks or open questions: <concise uncertainty or none>
~~~

~~~text
Specification Ready
- Spec: <spec path>
- Approval: explicit PM/user go
- Addresses: <none or accepted SQ IDs separated by commas>
~~~

A spec path is `apps/api/docs/specifications/v1/coach/roster.md`, the equivalent for its own HTTP version and feature path, or `apps/api/docs/specifications/transverse/react-generation.md` for a transverse contract. Use lowercase path segments with hyphens where needed. Each ready, review or QA result and each `Spec Questions` result ends with a complete revision ticket. Define the ticket after the approved edit, outside the public markdown specification.

~~~text
Spec Revision Ticket
- ID: SR-002
- Spec: apps/api/docs/specifications/v1/coach/roster.md
- From revision: 1
- To revision: 2
- Reason: Consumers need a filter by organization.
- Scope:
  - Restrict the roster to the requested organization. Spec changes: lines 16-21, 48-52.
- Non-scope:
  - The response shape for an unfiltered request.
~~~

Use `none` for the initial source revision, target revision 1 and `SR-001`. Each subsequent revision advances by one. Every scope item names the resulting public behavior and its changed spec lines. `SR-*` stays local to the spec. `Addresses` contains correction IDs. Multiple values use commas. A linked batch carries this control block before its active tickets.

~~~text
Linked SR Batch
- Reason: <technical interdependence or explicit PM direction>
- Tickets: <spec-path>#SR-001, <another-spec-path>#SR-001
~~~

## Tests and implementation

~~~text
Test Ready
- Spec: <spec path>
- Test: <comma-separated test and test support paths>
- Impact: <change, affected layers and inventories, retained coverage and reasons for unaffected layers>
- Evidence: Red: <command, test or type assertion, expected failure and observed result>
- Contracts: <UC/EX IDs separated by commas>
- Feedback: none
- Addresses: <none or CR/QA/accepted SQ IDs>
- Untestable findings: <none or complete copied findings>
~~~

List at least one executable suite. Include affected internal, assembly, HTTP, client and test support files under `apps/api` and `packages/data-react`. Cite relevant public supplier evidence in Impact. Use repo-relative paths, including removed tests, and distinguish replacements, removals and retained suites in Impact.

Business tickets cite unchanged generic coverage in Impact. Report every authorized generic edit under Test for its owning transverse ticket. When only a fixture or other test support changes in `packages/data-react`, list both the changed file and its consuming suite. Follow the [TDD snapshot procedure](orchestration.md#test-integrity-and-feedback) before accepting the result.

Use `Green: <command, result and reason>` in Evidence only for previously satisfied behavior, justified unchanged tests or a maintenance pass. Missing prerequisites are blockers. Delivery verifies the substance against the pre-implementation run.

~~~text
Implementation Ready
- Spec: <spec path>
- Test: <complete Test field copied from Test Ready>
- Target: <implementation path under apps/api or packages/data-react>
- Addresses: <none or CR/QA/accepted SQ IDs>
~~~

Copy the exact test list on every pass. Use a production path for `Target`. Review copies it from that spec’s Implementation Ready and QA requires the same target in both inputs. A transverse change may touch both packages. Use the affected spec and test list to locate the rest of the implementation.

## Test Feedback

Dev returns this instead of readiness for a test gap or contradiction. Include the active assets and unchanged revision ticket as for a ready result. Use one stable TF ID per issue within the ticket. File names the affected or intended test or support file.

~~~text
Test Feedback
- Spec: <spec path>
- Findings:
  - TF-001
    - File: apps/api/src/app/buildApp.test.ts
    - Rule: <spec or architecture requirement>
    - Observed: <gap or discrepancy>
    - Reproduction: <command, setup and observed result>
    - Required correction: <specific test change requested>
~~~

TDD replaces `- Feedback: none` in the complete Test Ready with one decision per TF, in order. Choose `corrected` after changing the test or `keep` to retain it. Preserve all earlier TF decisions. TF IDs belong here, separate from Addresses. Rerun tests and update impact and evidence.

~~~text
- Feedback:
  - TF-001
    - Decision: keep
    - Reason: <rule and evidence justifying the decision>
~~~

If a technical disagreement persists, Review returns a ticketed ruling with one decision per supplied TF. Use `correct` to require TDD correction or `keep` to uphold the test. This does not grant source approval.

~~~text
Feedback Ruling
- Spec: <spec path>
- Feedback:
  - TF-001
    - Decision: correct
    - Reason: <technical evidence and required outcome>
~~~

## Independent review and QA

~~~text
Review Go
- Spec: <spec path>
- Target: <implementation path>
- Pass: initial
~~~

~~~text
Review Ko
- Spec: <spec path>
- Target: <implementation path>
- Pass: correction
- Findings:
  - CR-001
    - Owner: api-tdd
    - File: apps/api/test/integrations/v1/roster.test.ts:19
    - Rule: <spec claim, executable test responsibility or source rule>
    - Observed: <factual discrepancy>
    - Required correction: <observable change>
~~~

Assign `api-tdd` every test repair, including internal tests and helpers. Assign `api-dev` production fixes and breaches of Dev ownership. Cite the implementation or handoff evidence for a breach and route any required test restoration separately to TDD. The pass is `initial` or `correction` for the reporting role.

~~~text
QA Go
- Spec: <spec path>
- Pass: initial
- Evidence: <runtime target, cases exercised and observed results>
~~~

~~~text
QA Ko
- Spec: <spec path>
- Pass: correction
- Findings:
  - QA-001
    - Contract: <UC, EX or approved public behavior>
    - Expected: <contract outcome>
    - Observed: <actual response or consumer behavior>
    - Evidence: <reproducible request, persisted state, schema, build or public import>
    - Required correction: <one concrete correction>
~~~

~~~text
Spec Questions
- SQ-001
  - Spec: <spec path>
  - Context: <observation outside the approved contract or concrete ambiguity>
  - Question: <decision about changing the contract>
~~~

One `Spec Questions` block covers a single spec, even in a linked batch. Preserve unresolved findings through correction. A new approved behavior gets a new ticket. If QA checks the public RTK client, include the actual compiled import or store observations that support its conclusion.

## Recovery and completion

~~~text
Delivery Recovery
- Reason: <validator issue or recoverable role blocker>
- Required result: <original result or linked batch expected>
- Constraint: return the corrected result or Blocked
~~~

~~~text
Blocked
- Role: <api-* role>
- Target: <feature, operation, spec or package>
- Reason: <concrete missing prerequisite or unresolved conflict>
- Resume with: <specific input or capability>
~~~

A single `Blocked` covers the whole request, including a linked request. Append active visual assets. A worker does not need to invent tickets for missing batch members.

~~~text
Delivery Result
- Status: QA Go
- Spec: apps/api/docs/specifications/v1/coach/roster.md
- Roles: api-po, api-tdd, api-dev, api-review, api-qa
- Request: none
- Blocker: none
~~~

For local `Awaiting PM` requests without a dependency ID use `Request: Product Questions`, `Request: Spec Questions`, `Request: version levels` or `Request: PM Intent boundary`. Append the complete question artifact for the first two, including applicable assets and ticket. For `version levels`, send the proposals and [post-QA evidence](../../shared/delivery.md#after-final-qa-go) to the host separately from the validated status, with no appended role artifact. For `Blocked` set `Request: none` and `Blocker: see Blocked` and append the shared blocker. For `QA Go` list every spec and the actual roles including `api-review` and `api-qa`. Require their verdicts for every ticket and the verified changeset.
