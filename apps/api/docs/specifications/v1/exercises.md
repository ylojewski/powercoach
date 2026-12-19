---
revision: 1
date: 2026-12-07
---

# Look up an exercise by title

## Overview

An application can turn an exercise title into a code and see whether an exercise already uses it. This specification covers the individual lookup. The exercise collection belongs to `GET /v1/references/`.

## Public Contract

### HTTP

`GET /v1/exercises/code` takes one required query parameter, `title`, and no request body. The decoded title must be a string of at least one character **before** normalization. Omitting `title` or sending `title=` returns HTTP 400 with a JSON diagnostic. Its fields and wording may change. Both 200 and 400 responses have content type `application/json` and carry `x-feature-name: powercoach.v1.exercises.feature`.

The API derives the code from the decoded title in the following order.

1. Trim leading and trailing whitespace.
2. Apply Unicode canonical decomposition (NFD), then remove code points U+0300 through U+036F inclusive.
3. Convert to lowercase.
4. Replace each run of characters outside ASCII `a`–`z` and `0`–`9` with one underscore. Remove any leading or trailing underscore.

HTTP 200 returns a JSON object with exactly two required fields. `code` is the derived string. If a nonempty code matches an existing exercise's code exactly, `exercise` is that record. If the code has no match, `exercise` is `null`. If normalization produces an empty string, the result is `{"code":"","exercise":null}`.

An `exercise` object contains exactly the following 17 fields. Every field is present, including those whose value is `null`.

| Fields                                                                                 | JSON type                |
| -------------------------------------------------------------------------------------- | ------------------------ |
| `code`, `title`, `publicationStatus`                                                   | string                   |
| `id`                                                                                   | number                   |
| `isSystem`, `isUnilateral`                                                             | boolean                  |
| `createdAt`, `updatedAt`                                                               | date-time string         |
| `archivedAt`                                                                           | date-time string or null |
| `bodyweightCoefficient`, `loadingTypeId`, `patternId`                                  | number or null           |
| `descriptionMarkdown`, `imageUrl`, `shortInstructionsMarkdown`, `subtitle`, `videoUrl` | string or null           |

### OpenAPI and React

The document exported by `@powercoach/api/openapi.json` publishes `GET /v1/exercises/code` with operation ID `v1ExercisesCodeGet`. The `exercises` tag identifies the same feature as the HTTP response header `x-feature-name`. The query parameter `title` is required and has type `string` and `minLength: 1`. The only declared response is 200. Its top-level object with `code` and `exercise` is specific to the lookup. A non-null `exercise` uses the shared v1 `Exercise` schema.

The public import `@powercoach/data-react/rtk` exposes `apiSlice.endpoints.v1ExercisesCodeGet`. The argument type `V1ExercisesCodeGetApiArg` is `{ title: string }`. The success type `V1ExercisesCodeGetApiResponse` is `{ code: string; exercise: Exercise | null }`, with date-time values represented as strings. React consumers can call `useV1ExercisesCodeGetQuery({ title })`, call `useLazyV1ExercisesCodeGetQuery()` and pass `{ title }` to its trigger, or call `usePendingV1ExercisesCodeGetQuery({ title })`.

When fetching in a browser, the client sends `GET /api/v1/exercises/code` at the browser's origin with the original title encoded in the query string. A dispatched query's `.unwrap()` resolves to the 200 payload, including when `exercise` is `null`. For an HTTP 400 it rejects with `status: 400` and the response body in `data`.

## Examples

In the HTTP examples, `$API_ORIGIN` is the origin of the API server.

### EX-001 - Find an existing exercise

Context: The catalogue contains the exercise below with code `paused_bench_press`. The identifiers and timestamps are values from this example record.

```sh
curl -i --get --data-urlencode 'title=   Paused  Bench-Press  ' "$API_ORIGIN/v1/exercises/code"
```

Expected behavior: HTTP 200 with `x-feature-name: powercoach.v1.exercises.feature` and this JSON. The returned exercise retains its stored title and its `archivedAt` value of `null`. In this record, `createdAt` and `updatedAt` are ISO 8601 timestamps in UTC with millisecond precision and a trailing `Z`.

```json
{
  "code": "paused_bench_press",
  "exercise": {
    "archivedAt": null,
    "bodyweightCoefficient": null,
    "code": "paused_bench_press",
    "createdAt": "2026-06-17T17:12:53.044Z",
    "descriptionMarkdown": null,
    "id": 4,
    "imageUrl": null,
    "isSystem": true,
    "isUnilateral": false,
    "loadingTypeId": 1,
    "patternId": 1,
    "publicationStatus": "published",
    "shortInstructionsMarkdown": null,
    "subtitle": null,
    "title": "Paused bench press",
    "updatedAt": "2026-06-17T17:12:53.044Z",
    "videoUrl": null
  }
}
```

Covers: UC-001

### EX-002 - Derive codes that have no matching exercise

Context: The catalogue contains neither `developpe_couche_tempo` nor `squat_3`.

```sh
curl -i --get --data-urlencode 'title=Développé couché tempo' "$API_ORIGIN/v1/exercises/code"
curl -i --get --data-urlencode 'title=__SQUAT // 3!!' "$API_ORIGIN/v1/exercises/code"
```

Expected behavior: Both requests return HTTP 200. The first returns `{"code":"developpe_couche_tempo","exercise":null}`. The second returns `{"code":"squat_3","exercise":null}`.

Covers: UC-002

### EX-003 - Omit the title

Context: A caller sends the lookup request without a query string.

```sh
curl -i "$API_ORIGIN/v1/exercises/code"
```

Expected behavior: HTTP 400 with the feature header and a JSON diagnostic. The following body illustrates the missing-title diagnostic.

```json
{
  "statusCode": 400,
  "code": "FST_ERR_VALIDATION",
  "error": "Bad Request",
  "message": "querystring must have required property 'title'"
}
```

Covers: UC-003

### EX-004 - Supply an empty title

Context: A caller includes the query parameter with a zero-length value.

```sh
curl -i "$API_ORIGIN/v1/exercises/code?title="
```

Expected behavior: HTTP 400 with the feature header and a JSON diagnostic. The following body illustrates the empty-title diagnostic.

```json
{
  "statusCode": 400,
  "code": "FST_ERR_VALIDATION",
  "error": "Bad Request",
  "message": "querystring/title must NOT have fewer than 1 characters"
}
```

Covers: UC-004

### EX-005 - Submit a title that normalizes to an empty code

Context: A caller supplies three slashes, then a title consisting of two spaces.

```sh
curl -i --get --data-urlencode 'title=///' "$API_ORIGIN/v1/exercises/code"
curl -i --get --data-urlencode 'title=  ' "$API_ORIGIN/v1/exercises/code"
```

Expected behavior: Both raw titles meet the minimum length. Each request returns HTTP 200 with `{"code":"","exercise":null}`.

Covers: UC-005

### EX-006 - Discover the lookup in OpenAPI

Context: A consumer reads the published OpenAPI package export.

```js
import document from '@powercoach/api/openapi.json' with { type: 'json' }

const operation = document.paths['/v1/exercises/code'].get
const title = operation.parameters.find((parameter) => parameter.name === 'title')
console.log(operation.operationId, operation.tags, title, Object.keys(operation.responses))
```

Expected behavior: The operation ID is `v1ExercisesCodeGet`, the tags are `["exercises"]`, and `title` is a required query string parameter with `minLength: 1`. The declared status list is `["200"]`.

Covers: UC-006

### EX-007 - Fetch a match and handle a validation error in React

Context: A browser application has a Redux store configured with the public API slice and access to the exercise in EX-001.

```js
import { apiSlice } from '@powercoach/data-react/rtk'

const lookup = (title) =>
  store
    .dispatch(
      apiSlice.endpoints.v1ExercisesCodeGet.initiate(
        { title },
        { subscribe: false, forceRefetch: true }
      )
    )
    .unwrap()

const match = await lookup('   Paused  Bench-Press  ')
console.log(match.code, match.exercise.title)

try {
  await lookup('')
} catch (error) {
  console.log(error.status, error.data)
}
```

Expected behavior: The first request sends `GET /api/v1/exercises/code?title=+++Paused++Bench-Press++`. Its promise resolves to the result in EX-001 and logs `paused_bench_press` and `Paused bench press`. The second sends `GET /api/v1/exercises/code?title=` and rejects with status 400 and the JSON diagnostic in `data`.

Covers: UC-007

## Use Cases

### UC-001 - Read the exercise whose code matches the title

Given an exercise with code `paused_bench_press`,
When a caller submits the padded, mixed-case title from EX-001,
Then it receives HTTP 200 with the feature header, the matching code and the stored exercise, including all 17 fields with their wire values.

### UC-002 - Get the derived code when no exercise matches

Given a catalogue with neither of the codes in EX-002,
When a caller submits the corresponding titles with accented letters, digits or separators,
Then each response is HTTP 200 and includes the derived code and an explicit `exercise: null`.

### UC-003 - Recognize a missing title

Given a request with the `title` parameter omitted,
When a caller submits it to the lookup operation,
Then it receives HTTP 400 with the feature header and a JSON diagnostic.

### UC-004 - Recognize a zero-length title

Given a request with an empty `title` parameter,
When a caller submits it to the lookup operation,
Then it receives HTTP 400 with the feature header and a JSON diagnostic.

### UC-005 - Accept a nonempty title that yields no code

Given a title consisting entirely of spaces or slashes,
When a caller submits at least one of those characters,
Then it receives HTTP 200 with an empty `code` string and `exercise: null`.

### UC-006 - Discover the operation and its schema

Given a consumer has the published OpenAPI document,
When it looks up `GET /v1/exercises/code`,
Then it finds the `exercises` tag, the `v1ExercisesCodeGet` operation ID, the required string query parameter with minimum length one, and the declared 200 lookup response.

### UC-007 - Handle a lookup result and an HTTP error through the React package

Given an application uses the public React package and a configured Redux store,
When it dispatches the lookup with a title and calls `.unwrap()`,
Then the client sends the original title, resolves a 200 to its lookup payload, and rejects a 400 with its status and diagnostic body.
