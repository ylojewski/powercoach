# API delivery artifacts

Use these exact plain-text headers, fields and stable IDs. The angle-bracketed text below describes the value to supply. Each worker returns its main result, the active `PM Visual Assets` if supplied, and the required ticket. Blank lines separate blocks. Put one item per finding or question. Source locations, paths and IDs in control fields are plain text. Preserve verbatim PM input including code or formatting inside its delimiters. An attachment or transcript provides evidence; the PM owns scope.

## PM input and routing

~~~text
PM Intent
BEGIN PM INTENT
<verbatim intent>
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

## Public tests and implementation

~~~text
Test Ready
- Spec: <spec path>
- Test: <public test path, or comma-separated paths>
- Contracts: <UC/EX IDs separated by commas>
- Addresses: <none or CR/QA/accepted SQ IDs>
- Untestable findings: <none or complete copied findings>
~~~

Each public test is a real `apps/api/test/integrations/…/*.test.ts`, the exported-document test `apps/api/scripts/openapi/generate.test.ts`, or a `packages/data/…/*.test.ts(x)`. List a test for every public boundary in scope, in one comma-separated field. For example, a roster ticket touching HTTP and React can name both `apps/api/test/integrations/v1/roster.test.ts` and `packages/data/src/lib/react/api.test.tsx`. The new observable assertion can be red before implementation. Missing fixtures, syntax or test discovery require correction first.

~~~text
Implementation Ready
- Spec: <spec path>
- Test: <complete Test field copied from Test Ready>
- Target: <implementation path under apps/api or packages/data>
- Addresses: <none or CR/QA/accepted SQ IDs>
~~~

`Test` may also end in `.test.tsx` under the API integration root. `Target` can name the relevant file or directory. An approved transverse change may touch both packages. Use the affected spec and test to locate the rest of the implementation.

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

Assign `api-tdd` public test findings and `api-dev` implementation or internal test findings. The pass is `initial` or `correction` for the reporting role.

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
- Spec: <spec path, comma-separated paths, or unknown>
- Roles: <comma-separated actual roles or none>
- Request: none
- Blocker: none
~~~

For `Awaiting PM` use `Request: Product Questions`, `Request: Spec Questions` or `Request: PM Intent boundary`. Append the complete question artifact for the first two, including applicable assets and ticket. For `Blocked` set `Request: none` and `Blocker: see Blocked` and append the shared blocker. A successful result follows an observed `QA Go` for every active ticket.

