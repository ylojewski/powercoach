import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

import { validateSpec, validateSpecFile } from './validate.ts'

const feature = 'v3/catalog/items.md'
const transverse = 'transverse/consumer-generation.md'
const cli = fileURLToPath(new URL('./validate.ts', import.meta.url))
const spec = [
  '---',
  'revision: 2',
  'date: 2024-02-29',
  '---',
  '# Item lookup',
  '## Overview',
  'A catalog consumer retrieves a known item.',
  '## Public Contract',
  '`GET /v3/catalog/items/{id}` returns 200 with the identifier and title of the selected item.',
  '## Examples',
  '### EX-001 - Read an item',
  'Context: The catalog contains item 42.',
  '```http',
  'GET /v3/catalog/items/42',
  '```',
  'Expected behavior: 200 with {"id":42,"title":"Sample"}.',
  'Covers: UC-001',
  '## Use Cases',
  '### UC-001 - Request an item',
  'Given item 42 is available.',
  'When the consumer requests item 42.',
  'Then the response includes its title.'
].join('\n')

test('validates versioned wire contracts and resolves links across examples and cases', () => {
  const cases =
    spec.replace('Covers: UC-001', 'Covers: UC-001, UC-002') +
    '\n### UC-002 - Repeat the request\nGiven the item exists.\nWhen it is requested again.\nThen the title is returned.'
  assert.deepEqual(validateSpec(cases, feature), [])
  assert.deepEqual(validateSpec(cases.replaceAll('\n', '\r\n'), feature), [])
})

test('permits a transverse client capability without an artificial HTTP endpoint', () => {
  const client = spec.replace(
    '`GET /v3/catalog/items/{id}` returns 200 with the identifier and title of the selected item.',
    'A consumer imports the generated operation from `@powercoach/data-react/rtk`.'
  )
  assert.deepEqual(validateSpec(client, transverse), [])
  assert.match(validateSpec(client, feature).join('\n'), /HTTP method and \/v3/)
})

test('requires a feature operation on the version declared by its documentation path', () => {
  assert.match(validateSpec(spec, 'v4/catalog/items.md').join('\n'), /HTTP method and \/v4/)
  assert.match(
    validateSpec(spec.replaceAll('/v3/', '/v30/'), feature).join('\n'),
    /HTTP method and \/v3/
  )
})

test('matches the feature subtree while allowing child operations and coexistence', () => {
  const name = 'v1/coach/roster.md'
  const contractLine = 'GET /v3/catalog/items/{id}'
  for (const other of ['GET /v1/health', 'GET /v1/coach/roster-archive', 'GET /v10/coach/roster']) {
    assert.match(
      validateSpec(spec.replace(contractLine, other), name).join('\n'),
      /HTTP method and \/v1\/coach\/roster/
    )
  }
  for (const owned of [
    'GET /v1/coach/roster',
    'POST /v1/coach/roster/',
    'PATCH /v1/coach/roster/{id}'
  ]) {
    const linked = spec.replace(contractLine, 'GET /v2/coach/roster and ' + owned)
    assert.deepEqual(validateSpec(linked, name), [])
  }
  assert.deepEqual(
    validateSpec(spec.replace(contractLine, 'GET /v1/exercises/code'), 'v1/exercises.md'),
    []
  )
})

test('reads operation columns on the same Markdown table row', () => {
  const name = 'v1/coach/roster.md'
  const contractLine = spec.split('\n').find((line) => line.startsWith('`GET '))
  assert.ok(contractLine)
  const document = (row: string) =>
    spec.replace(contractLine, '| Method | Path | Status |\n| --- | --- | --- |\n' + row)
  for (const row of ['| GET | /v1/coach/roster | 200 |', '|`POST`|`/v1/coach/roster/{id}`|201|']) {
    assert.deepEqual(validateSpec(document(row), name), [])
  }
  for (const row of [
    '| GET | /v2/coach/roster | 200 |',
    '| GET | /v1/coach/roster-extra | 200 |',
    '| GET | /v1/health | 200 |\n| OTHER | /v1/coach/roster |'
  ]) {
    assert.match(
      validateSpec(document(row), name).join('\n'),
      /HTTP method and \/v1\/coach\/roster/
    )
  }
})

test('validates positive revisions and real calendar dates including leap days', () => {
  for (const value of ['0', '-1', '1.1', 'v3', '02']) {
    assert.match(
      validateSpec(spec.replace('revision: 2', 'revision: ' + value), feature).join('\n'),
      /integer revision/
    )
  }
  for (const value of ['2025-02-29', '2026-02-30', '12-01-2024', '2024-01']) {
    assert.match(
      validateSpec(spec.replace('2024-02-29', value), feature).join('\n'),
      /calendar approval date/
    )
  }
  assert.match(
    validateSpec(spec.replace('revision: 2', 'revision: 2\nrevision: 3'), feature).join('\n'),
    /exactly once/
  )
  assert.match(
    validateSpec(spec.replace('revision: 2', 'approvedBy: PM'), feature).join('\n'),
    /exactly once/
  )
  assert.match(validateSpec(spec.slice(spec.indexOf('# Item')), feature).join('\n'), /frontmatter/)
})

test('requires real sections and ignores headings inside code blocks', () => {
  const fake = spec.replace('## Overview', '```md\n## Overview\n```')
  assert.match(validateSpec(fake, feature).join('\n'), /Overview section/)
  assert.match(validateSpec(spec + '\n## Examples', feature).join('\n'), /Examples section/)
  assert.match(
    validateSpec(spec.replace('# Item lookup', 'Item lookup'), feature).join('\n'),
    /H1 title/
  )
  assert.match(
    validateSpec(spec.replace('A catalog consumer retrieves a known item.', ' '), feature).join(
      '\n'
    ),
    /Overview section needs public content/
  )
  assert.match(
    validateSpec(spec + '\n~~~~ts\n', feature).join('\n'),
    /Close the Markdown code fence/
  )
  assert.deepEqual(
    validateSpec(
      spec.replace('GET /v3/catalog/items/42\n', '## Use Cases\n### UC-001 - Echo\n'),
      feature
    ),
    []
  )
})

test('checks stable case IDs, explicit outcomes and coverage of all use cases', () => {
  const invalid = [
    [spec.replace('Covers: UC-001', 'Covers: UC-002'), /unknown UC-002/],
    [spec.replace('Covers: UC-001', 'Covers: UC-001\nCovers: UC-001'), /one Covers/],
    [spec.replace('### EX-001', '### EX-01'), /EX-NNN/],
    [spec + '\n### UC-001 - Duplicate', /unique and increasing/],
    [spec + '\n### UC-002 - New', /UC-002 has no covering example/],
    [spec.replace('When the consumer requests item 42.', ''), /Given, When and Then in order/],
    [spec.replace('Context: The catalog contains item 42.', 'Context:'), /nonempty Context/],
    [spec.replace('Expected behavior: 200', 'Result: 200'), /nonempty Expected behavior/]
  ] as const
  for (const [markdown, expected] of invalid) {
    assert.match(validateSpec(markdown, feature).join('\n'), expected)
  }
})

test('allows public Data imports and ordinary references to scripts and distribution', () => {
  const example = [
    'Consumers can use the distributed packages in their own scripts.',
    '```ts',
    "import { apiSlice } from '@powercoach/data-react/rtk'",
    "import { selectSchemas } from '@powercoach/data-typebox'",
    '```'
  ].join('\n')
  assert.deepEqual(validateSpec(spec + '\n' + example, feature), [])
})

test('rejects private imports or delivery artifacts leaking into consumer documentation', () => {
  for (const importPath of [
    '@/core/handlers/withCoach',
    '@/utils/enumValues',
    '@/types',
    'apps/api/scripts/openapi/generate',
    '@powercoach/api/dist/openapi.json',
    '@powercoach/db/src/lib/schema/athletes',
    'packages/db/src/lib/schema',
    'packages/data-react/src',
    'packages/data-react/src/lib/rtk/api/apiSlice',
    'packages/data-typebox/src/lib/models.generated',
    'packages/data-react/scripts/rtk/generate',
    'packages/data-typebox/scripts/generate',
    'packages/data-react/dist/rtk/index.js',
    'packages/data-typebox/dist/index.js',
    'packages/data-typebox/src',
    '@powercoach/data-react/src/lib/rtk/api/apiSlice',
    '@powercoach/data-react/scripts/rtk/generate',
    '@powercoach/data-react/dist/rtk',
    '@powercoach/data-typebox/src/lib/models.generated',
    '@powercoach/data-typebox/scripts/generate',
    '@powercoach/data-typebox/dist/index',
    '@/lib',
    '@/lib/rtk/api/apiSlice',
    '@/lib/models.generated'
  ]) {
    assert.match(
      validateSpec(spec + '\n```ts\nimport value from "' + importPath + '"\n```', feature).join(
        '\n'
      ),
      /internal source paths/,
      importPath
    )
  }
  assert.match(
    validateSpec(spec + '\nSpec Revision Ticket\n- ID: SR-002', feature).join('\n'),
    /delivery control artifacts/
  )
})

test('keeps test handoffs and arbitration outside published contracts', () => {
  assert.match(
    validateSpec(spec + '\n~~~json\n{"kind": "Dependency Intent"}\n~~~', feature).join('\n'),
    /delivery control artifacts/
  )
  for (const header of [
    'Test Ready',
    'Test Feedback',
    'Feedback Ruling',
    'Review Ko',
    'Dependency Intent'
  ]) {
    assert.match(
      validateSpec(spec + '\n### ' + header, feature).join('\n'),
      /delivery control artifacts/
    )
  }
})

test('CLI validates only approved spec paths and exits unsuccessfully with actionable errors', (t) => {
  const root = mkdtempSync(join(tmpdir(), 'public-api-spec-'))
  t.after(() => rmSync(root, { force: true, recursive: true }))
  const path = 'apps/api/docs/specifications/' + feature
  const destination = join(root, path)
  mkdirSync(dirname(destination), { recursive: true })
  writeFileSync(destination, spec)
  assert.deepEqual(validateSpecFile(destination, root), [])
  for (const wrong of [
    'docs/specifications/v3/health.md',
    'apps/api/docs/specifications/v0/item.md',
    'apps/api/docs/specifications/v3/Item.md',
    'apps/api/docs/specifications/v3/.hidden.md'
  ]) {
    assert.match(validateSpecFile(wrong, root).join('\n'), /Expected a spec/)
  }
  const link = join(dirname(destination), 'redirect.md')
  const outside = join(root, 'outside.md')
  writeFileSync(outside, spec)
  symlinkSync(outside, link)
  assert.match(validateSpecFile(link, root).join('\n'), /outside the documentation root/)
  const run = (...args: string[]) =>
    spawnSync(process.execPath, [cli, ...args], { cwd: root, encoding: 'utf8' })
  assert.equal(run(path).status, 0)
  assert.equal(run().status, 1)
  writeFileSync(destination, spec.replace('2024-02-29', '2023-02-29'))
  const bad = run(path)
  assert.equal(bad.status, 1)
  assert.match(bad.stderr, /calendar approval date/)
})
