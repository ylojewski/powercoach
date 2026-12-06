# Implementation and green verification

Choose checks from the active ticket and its public tests. The [shared API contract](../../shared/powercoach-api-contract.md) owns the architecture. The [stack](../../api-stack/SKILL.md) locates framework evidence and the [current contract](../../api-stack/references/current-contract.md) supplies concrete examples.

## Server and database

- Trace the public method and URL from the version mount through each immediate child registration to the route. Keep route input validation, serialization and public DTO mapping at the HTTP boundary. Give services business arguments and the app-provided `Repository`. Bind Drizzle queries in the existing SQL repository layer.
- For plugin-provided request data, reuse or implement the [typed handler for that context](../../shared/powercoach-api-contract.md#typed-handlers-for-scoped-request-context). Use it at the route declaration so Fastify infers the HTTP inputs. In a colocated test, check inference on a mounted route and show that an unknown field and a wrong setter value are rejected by TypeScript.
- Preserve database filters, data ownership, ordering, and missing-row semantics used by the contract. Where a ticket changes persisted state, check the operation's failure and retry semantics. Verify public response fields against the serialized HTTP payload, particularly when database rows contain extra columns.
- Reuse the established public error mapping for domain failures. Verify actual status, payload and stated headers on success and documented error paths. A missing seed or database failure has its own semantics. The approved spec governs any authentication changes.

## Published contract and client

- Build the authoritative API from its normal workspace entry point. The same mounted routes supply the OpenAPI build without a live database. For contract changes inspect exact path, method, parameter location, required/optional/null semantics, response schema and references. The full versioned path and verb supply the operation ID. A collision must identify both original operations.
- When the resulting client is affected, build `@powercoach/data` after the API. Its public React entry re-exports the slice with injected endpoints, generated types and hooks. Edit the sources of generation and run `react:generate` or the normal build to materialize the two generated modules and packaged outputs.
- For generator changes verify a clean output directory, equivalent output on a repeated build, and removal of a stale operation from already-populated outputs. For server-only behavior with a stable contract, run the checks that exercise that behavior.

## Ready gate

Use the repository toolchain. In the affected package run its lint, format, source and test typechecks, tests with configured coverage, and build. Exercise the approved public examples through their normal entry points. Build dependencies first where needed. For API integration tests use the isolated PostgreSQL setup supplied by the package. Keep coverage and generated exclusions at their configured scope.

Before returning `Implementation Ready`, verify the affected checks are green, including every relevant changed handwritten module and generated export. If an external dependency such as Docker prevents the required integration check, report the actual blocker and verified scope. The next role should be able to reproduce the result with the named spec, public tests and target. Use the canonical artifact fields.
