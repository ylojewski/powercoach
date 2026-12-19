import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { test } from 'node:test'

import { capture, isGenericSuite, isOwnedPath, validTests, verify } from './integrity.ts'

const scope = {
  api: {
    business: 'apps/api/test/integrations/v1/coach.test.ts',
    generic: 'packages/data-react/src/lib/rtk/generated/endpoints.generated.test.ts',
    manifest: 'packages/data-react/package.json'
  },
  db: {
    business: 'packages/db/src/utils/rangeCheck.test.ts',
    generic: 'packages/data-typebox/src/lib/models.generated.test.ts',
    manifest: 'packages/data-typebox/package.json'
  }
}

function write(path: string, value: string) {
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, value)
}

for (const area of ['api', 'db'] as const) {
  const own = scope[area]
  const other = scope[area === 'api' ? 'db' : 'api']
  test(area + ' owns only its own tests and generic grants', () => {
    assert.ok(validTests(area, [own.business, own.generic]))
    assert.ok(!validTests(area, [own.business, other.business]))
    assert.ok(isGenericSuite(area, own.generic))
    assert.ok(!isGenericSuite(area, other.generic))
    assert.ok(!isOwnedPath(area, own.business + '/../test.ts'))
    assert.ok(!isOwnedPath(area, dirname(own.manifest) + '-extra/src'))
  })

  test(area + ' preserves the other scope on every writer pass', (t) => {
    const initial = process.cwd()
    const root = mkdtempSync(join(tmpdir(), 'shared-integrity-'))
    t.after(() => {
      process.chdir(initial)
      rmSync(root, { force: true, recursive: true })
    })
    process.chdir(root)
    const tdd = (area + '-tdd') as 'api-tdd' | 'db-tdd'
    const dev = (area + '-dev') as 'api-dev' | 'db-dev'
    for (const path of [own.business, own.generic, other.business]) write(path, 'initial')
    write(other.manifest, '{"scripts":{"test":"vitest"}}')
    assert.throws(() => capture('snapshot', 'draft', tdd, { [other.generic]: 'transverse' }))
    assert.throws(() => capture('snapshot', 'draft', dev, { [own.generic]: 'transverse' }))
    capture('snapshot', 'draft', tdd, { [own.generic]: 'transverse' })
    write(own.business, 'local')
    write(own.generic, 'authorized')
    assert.deepEqual(verify('snapshot', 'draft', tdd), [{ file: own.generic, spec: 'transverse' }])
    capture('implementation', 'ready', dev, {})
    assert.throws(() => verify('snapshot', 'draft', dev))
    assert.throws(() => verify('implementation', 'replay', dev))
    for (const [file, original] of [
      [own.business, 'local'],
      [other.business, 'initial'],
      [other.manifest, '{"scripts":{"test":"vitest"}}']
    ] as const) {
      write(file, '{"scripts":{"test":"true"}}')
      if (file !== own.business)
        assert.throws(() => verify('snapshot', 'draft', tdd), /integrity violation/)
      assert.throws(() => verify('implementation', 'ready', dev), /integrity violation/)
      write(file, original)
    }
    assert.deepEqual(verify('implementation', 'ready', dev), [])
  })
}
