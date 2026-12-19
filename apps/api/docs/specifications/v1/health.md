---
revision: 1
date: 2026-12-06
---

# API health

## Overview

Monitoring tools and applications can read the API process uptime and the outcome of its database check. A monitor that needs to know whether the database check passed must read the `database` field, even when the request succeeds.

## Public Contract

### HTTP

`GET /v1/health/` takes no path parameters, query parameters or request body. `GET /v1/health` serves the same operation directly, without a redirect. Both paths return the header `x-feature-name: powercoach.v1.health.feature` on success and on a database-check error.

When the database check completes, the API returns HTTP 200 with an `application/json` object containing exactly these four required fields.

| Field      | JSON type | Meaning                                                                                                           |
| ---------- | --------- | ----------------------------------------------------------------------------------------------------------------- |
| `database` | boolean   | The result of this request's database check. A positive result gives `true`. A negative result gives `false`.     |
| `live`     | boolean   | The API's liveness indicator. It reports `true` on every 200 response, including when `database` is `false`.      |
| `ready`    | boolean   | The API's readiness indicator. It reports `true` on every 200 response, including when `database` is `false`.     |
| `uptime`   | number    | Seconds elapsed since the API process started. The value is at least zero and may include a fraction of a second. |

If the database check raises an error during the request, the API returns HTTP 500. Callers handle it by status. The response supplies no health report, and its error fields and diagnostic text are unspecified.

### OpenAPI and React

The document exported by `@powercoach/api/openapi.json` publishes a single health operation, `GET /v1/health/`, with operation ID `v1HealthGet`. The `health` tag identifies the same feature as the HTTP response header `x-feature-name`. The only declared response is 200, with the four-field JSON schema specific to the health report.

Consumers import `apiSlice` from `@powercoach/data-react/rtk`. Its query endpoint is `apiSlice.endpoints.v1HealthGet`. The package exports the argument type `V1HealthGetApiArg` (`void`) and the success type `V1HealthGetApiResponse`, with three boolean fields and a numeric `uptime`. The React hooks are `useV1HealthGetQuery()`, `useLazyV1HealthGetQuery()` and `usePendingV1HealthGetQuery(undefined)`.

When the client fetches the report in a browser, it sends `GET /api/v1/health/` at the browser's origin with no query string or body. A 200 response fulfills the query even when `database` is `false`. For an HTTP 500, `.unwrap()` rejects with an error whose `status` is 500 and whose `data` contains the response body.

## Examples

In the HTTP examples, `$API_ORIGIN` is the origin of the API server. The uptime values illustrate individual responses.

### EX-001 - Read a healthy report

Context: A monitor checks an API whose database check returns a positive result.

```sh
curl -i "$API_ORIGIN/v1/health/"
```

Expected behavior: HTTP 200 with the feature header, JSON content type and a body such as this one.

```json
{ "database": true, "live": true, "ready": true, "uptime": 38.125 }
```

Covers: UC-001

### EX-002 - Read the report without the trailing slash

Context: A monitor uses a URL ending in `health`. The database check returns a positive result.

```sh
curl -i "$API_ORIGIN/v1/health"
```

Expected behavior: The first response is HTTP 200 with `x-feature-name: powercoach.v1.health.feature` and the four health fields. The uptime measures the age of the API process when it serves this request.

Covers: UC-002

### EX-003 - Detect a negative database result

Context: The database check completes and reports a negative result.

```sh
curl -i "$API_ORIGIN/v1/health/"
```

Expected behavior: HTTP 200 with the following shape. The monitor reads `database: false` even though `live` and `ready` are both `true`.

```json
{ "database": false, "live": true, "ready": true, "uptime": 42.5 }
```

Covers: UC-003

### EX-004 - Handle a database-check error

Context: The API accepts the request and its database check raises an error.

```sh
curl -i "$API_ORIGIN/v1/health/"
```

Expected behavior: HTTP 500 with `x-feature-name: powercoach.v1.health.feature`. The monitor records a failed request using the status code.

Covers: UC-004

### EX-005 - Look up the published operation

Context: A consumer reads the OpenAPI package export to discover the request and response.

```js
import document from '@powercoach/api/openapi.json' with { type: 'json' }

const operation = document.paths['/v1/health/'].get
console.log(operation.operationId, operation.tags, Object.keys(operation.responses))
```

Expected behavior: The operation ID is `v1HealthGet`, the tag list is `["health"]`, and the declared status list is `["200"]`. The slashless spelling has no separate OpenAPI entry.

Covers: UC-005

### EX-006 - Distinguish a negative result from an HTTP error in the client

Context: An application has a Redux store configured with the public API slice. It requests a fresh report.

```js
import { apiSlice } from '@powercoach/data-react/rtk'

const request = apiSlice.endpoints.v1HealthGet.initiate(undefined, {
  subscribe: false,
  forceRefetch: true
})
const report = await store.dispatch(request).unwrap()
```

Expected behavior: With the 200 response from EX-003, the promise resolves and `report.database` is `false`. With the 500 response from EX-004, it rejects with `status` equal to 500 and the error response body in `data`.

Covers: UC-006

## Use Cases

### UC-001 - Read the current process and database status

Given the database check returns a positive result,
When a consumer calls `GET /v1/health/` with no arguments,
Then it receives HTTP 200 with the feature header and a JSON object containing `database: true`, `live: true`, `ready: true` and a nonnegative uptime in seconds.

### UC-002 - Access the same operation without following redirects

Given a consumer uses the slashless URL,
When it calls `GET /v1/health`,
Then it receives the result of that request directly, with the status, feature header and body rules defined for the canonical path.

### UC-003 - Identify a completed negative database check

Given the database check completes with a negative result,
When a consumer requests the health report,
Then it receives HTTP 200 and reads `database: false`, `live: true`, `ready: true` and the process uptime.

### UC-004 - Handle a check that fails during the request

Given the API is serving requests and the database check raises an error,
When a consumer requests the health report,
Then it receives HTTP 500 with the feature header and has no health report to interpret.

### UC-005 - Discover the canonical operation and its success schema

Given a consumer has the published OpenAPI document,
When it looks up the health operation,
Then it finds one entry at `GET /v1/health/` tagged `health`, with operation ID `v1HealthGet` and the four-field health report as its only declared response (200).

### UC-006 - Read a success or handle an HTTP failure through RTK Query

Given a consumer uses the compiled React package to request a fresh health report,
When it dispatches the query without a business argument and calls `.unwrap()`,
Then a 200 response resolves to the four health fields, including a possible `database: false`, and a 500 rejects with the HTTP status and response data.
