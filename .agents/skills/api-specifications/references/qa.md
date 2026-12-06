# Independent API QA

## Inputs and comparison

Review Go and Implementation Ready must identify the same approved specification and Spec Revision Ticket. Follow the [artifact reference](../../api-delivery/references/artifacts.md) for exact handoffs. In a linked batch, verify every spec/ticket pair and their interactions. Reuse the QA context for corrections. Read the approved specifications and public contracts; keep authoring discussions, implementation source, existing test assertions and review conclusions out of the evidence. Build/test entry points and the public methods of the local test harness can be used to exercise the candidate.

Before executing a probe, derive a matrix from the approved revision. For new contracts cover each EX, UC and additional observable requirement. For updates include each scope point, affected examples/use cases and the existing paths needed to verify the ticket's non-scope. Use one row per distinct observation. Record the spec and revision, authority/IDs, fixture and client version, action, expected result, actual result and evidence path. Include both sides of any approved coexistence promise. Keep unsupported branches out of the matrix. Failure and boundary cases come from the contract, including absence, ordering, validation or scope when applicable.

## Exercise only the relevant surfaces

Keep evidence and disposable probes in a QA-owned temporary directory outside source control. Use the actual candidate, including relevant uncommitted changes. A shared, already-built target can provide read-only observations. When a probe or generation command would write to the working tree, use an isolated faithful copy. A checkout of the last commit alone can omit the change under review. Record how the candidate was identified, the toolchain and exact commands. Preserve enough evidence to reproduce results and redact secrets or credentials from outputs.

**HTTP and persisted behavior.** Use the real Fastify application via `inject`. The current harness is `appTest` from `@/test/utils`; its fixture supplies `app`, and `db` on demand for arrangements. Vitest's global setup starts a PostgreSQL 16 Testcontainer, then migrates and seeds a unique database per suite. The compiled `@powercoach/api` entry starts a listening server; the harness provides the application instance for injection.

For example, in a disposable candidate copy, put your own `case.test.ts` under `apps/api/test/qa-run/`. Import `appTest`, arrange the spec's starting state, invoke `await app.inject({ method, url, headers, payload })` with the applicable request fields and assert the expected status, headers and body. Capture the method, exact target, fixture, sanitized request and observed response in the temporary evidence directory. Run from the repository root with Node 26:

```sh
pnpm --filter @powercoach/api exec vitest run test/qa-run/case.test.ts
```

Derive assertions independently from the approved spec. A passing existing integration suite or repository mock cannot stand in for the QA observation. For writes, observe the agreed effect through a subsequent public operation where available. Use a scoped database fixture when a persisted precondition or effect needs independently established data. Query fixture identifiers at runtime if seeding allocates them. Use only a disposable database for deliberate missing-data, isolation or retry scenarios. Release connections, fixtures and containers when finished.

**OpenAPI.** When paths, models, serialization or generated products are affected, exercise the candidate generator. Use `pnpm --filter @powercoach/api build` in the verification copy or use its verified matching build output. Load the published `@powercoach/api/openapi.json` through package resolution from a consuming workspace such as `@powercoach/data`. Traverse the exact path and method, parameters, responses and resolved schema pointers for the matrix case. Record the operation ID, schema location and relevant observations. When determinism or compatibility is claimed, compare successive generated documents or the agreed baseline and candidate. A document alone cannot demonstrate that an HTTP operation produced a particular response.

When a revision covers feature ownership, read `x-feature-name` from the matched HTTP response, including any error case in scope. To distinguish an application-level 404 from an unknown URL, probe each specified URL directly. Read the operation tag and any documented tag description from the published OpenAPI file.

**Generated React client.** When the spec covers the client, build the candidate API before `pnpm --filter @powercoach/data build`. Construct a small QA-owned consumer in the disposable workspace using only exports of `@powercoach/data/react`. Compile its concrete import, generated argument and response use against the built declarations with the project's TypeScript settings. Verify rejected calls only when the spec excludes them. For runtime, register `apiSlice.reducer` and `apiSlice.middleware` in a fresh Redux store. Dispatch the public `apiSlice.endpoints.<operation>.initiate(argument)`, await the result and read the appropriate selector, or exercise the promised hook inside a Provider. Observe the actual outgoing Request (method, path, query and relevant headers), promise or cache result and errors. A temporary fetch adapter can pass its recorded requests to `inject` on the isolated API, mapping the consumer's API base path to the versioned server path. If testing only the client with controlled responses, record that surface separately from the independently observed HTTP response. Reset store state and restore fetch when done. A source excerpt or export name alone does not demonstrate runtime behavior.

## Record the result

Keep a matrix and artifacts such as sanitized request/response JSON, focused OpenAPI evidence and client compilation/dispatch logs in the temporary evidence directory. Record the command, outcome and precise record/file for each row. For generation changes, repeat the agreed clean generation and removal scenarios from the shared contract. Exercise resulting public imports and declarations, not just generated text. No external deployment or running frontend is needed for API QA.

- Return **QA Go** when all applicable rows have observed, matching outcomes. Put the matrix/evidence location in the canonical Evidence field.
- Return **QA Ko** for an observable mismatch with an approved claim. Give each finding a stable QA ID, expected/observed data, reproducible evidence and one bounded correction. Preserve open IDs across passes.
- Return **Spec Questions** when deciding the expected behavior requires a product choice. Explain the specific ambiguity or factual observation. A PM rejection resumes the pending QA pass under its unchanged ticket. An accepted SQ enters authoring, tests, implementation and review before QA verifies the new ticket.
- Return **Blocked** with the precise missing prerequisite when a required observation cannot run, for example unavailable Docker for a database-backed case. A skipped probe cannot justify QA Go.

On correction, include earlier open findings or accepted SQ decisions and exercise the corrected and adjacent affected matrix rows again. Report fresh evidence and preserve regression observations for unchanged rows. Return one matching artifact per active revision in a linked batch. Carry the applicable ticket verbatim and use the exact protocol for each allowed result.
