import { readFileSync } from 'node:fs'

import { Type } from '@sinclair/typebox'

import { type registerFeatures } from '@/app'
import { defineFeature, definePlugin, registerFeature } from '@/core'

import packageJson from '../../package.json' with { type: 'json' }

function parseDocument(json: string) {
  const references = new Set<string>()
  const document = JSON.parse(json, (key: string, value: unknown) => {
    if (key === '$ref' && typeof value === 'string') references.add(value)
    return value
  }) as { paths: Record<string, Record<string, { operationId: string }>> }

  expect(document).toMatchObject({
    info: { title: 'Powercoach API', version: packageJson.version },
    openapi: expect.stringMatching(/^3\./),
    paths: expect.any(Object)
  })
  const ids = new Set<string>()
  for (const [path, methods] of Object.entries(document.paths)) {
    expect(path).toMatch(/^\//)
    for (const [method, operation] of Object.entries(methods)) {
      if (!/^(get|put|post|delete|options|head|patch|trace)$/.test(method)) continue
      expect(operation).toMatchObject({
        operationId: expect.stringMatching(/^[a-z][a-zA-Z0-9]*$/),
        responses: expect.any(Object),
        tags: [expect.any(String)]
      })
      expect(ids.has(operation.operationId)).toBe(false)
      ids.add(operation.operationId)
    }
  }
  for (const reference of references) {
    expect(reference).toMatch(/^#\//)
    const keys = reference
      .slice(2)
      .split('/')
      .map((key) => key.replaceAll('~1', '/').replaceAll('~0', '~'))
    expect(document).toHaveProperty(keys)
  }
  return document
}

function fixture(child?: string): typeof registerFeatures {
  return async (app, repository) => {
    const model = Type.Object({ id: Type.Integer() }, { $id: 'Item' })
    const plugin = definePlugin({
      namespace: 'context',
      setup(scope) {
        expect(scope.getSchema('Item')).toBeDefined()
        scope.decorateRequest('itemContext')
      }
    })
    const leaf =
      child &&
      defineFeature({
        decorators: { request: ['itemContext'] },
        namespace: child,
        setup(scope) {
          scope.get('/list', { schema: { response: { 200: Type.Ref(model) } } }, async () => ({
            id: 1
          }))
        }
      })
    for (const version of ['v1', 'v2']) {
      const parent = defineFeature({
        children: version === 'v1' && leaf ? [leaf] : [],
        description: version + ' catalog',
        namespace: 'catalog',
        plugins: [plugin],
        schemas: [model],
        setup(scope) {
          scope.post('/', async () => ({}))
        }
      })
      await registerFeature(
        app,
        defineFeature({ children: [parent], description: version, namespace: version }),
        {
          repository
        }
      )
    }
  }
}

describe('generate', () => {
  beforeEach(() => {
    vi.resetModules()
    vi.spyOn(console, 'info').mockImplementation(() => undefined)
  })

  afterEach(() => {
    vi.doUnmock('@/app')
    vi.doUnmock('node:fs')
    vi.restoreAllMocks()
  })

  it('exports the application document and resolves all local references', async () => {
    await import('./generate')
    const output = new URL(import.meta.resolve('@powercoach/api/openapi.json'))
    parseDocument(readFileSync(output, 'utf8'))
    expect(console.info).toHaveBeenCalledExactlyOnceWith('✅ dist/openapi.json')
  })

  it.each([
    { child: 'parts', id: 'v1CatalogPartsListGet' },
    { child: 'spare-parts', id: 'v1CatalogSparePartsListGet' },
    { child: undefined, id: undefined }
  ])('reflects the mounted definitions with child $child', async ({ child, id }) => {
    // Replace only the mounted tree and capture the file so fixtures never reach the client build.
    const write = vi.fn<(path: string, json: string) => void>()
    vi.doMock('node:fs', async (original) => ({
      ...(await original<typeof import('node:fs')>()),
      writeFileSync: write
    }))
    vi.doMock('@/app', async (original) => ({
      ...(await original<typeof import('@/app')>()),
      registerFeatures: fixture(child)
    }))
    vi.spyOn(process, 'argv', 'get').mockReturnValue(['node', 'generate', '--quiet'])
    await import('./generate')
    expect(console.info).not.toHaveBeenCalled()
    expect(write).toHaveBeenCalledExactlyOnceWith('dist/openapi.json', expect.any(String), 'utf8')
    const [call] = write.mock.calls
    assert.isDefined(call)
    const document = parseDocument(call[1])
    expect(document).toMatchObject({
      components: { schemas: expect.any(Object) },
      paths: {
        '/v1/catalog/': { post: { operationId: 'v1CatalogPost', tags: ['catalog'] } },
        '/v2/catalog/': { post: { operationId: 'v2CatalogPost', tags: ['catalog'] } }
      },
      tags: [
        { description: 'v1', name: 'v1' },
        { description: 'v1 catalog', name: 'catalog' },
        { description: 'v2', name: 'v2' }
      ]
    })
    expect(Object.keys(document.paths)).toHaveLength(child ? 3 : 2)
    if (child) {
      expect(document.paths['/v1/catalog/' + child + '/list']).toMatchObject({
        get: {
          operationId: id,
          responses: {
            200: { content: { 'application/json': { schema: { $ref: expect.any(String) } } } }
          },
          tags: [child]
        }
      })
    }
  })
})
