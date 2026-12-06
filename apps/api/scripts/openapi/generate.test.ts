import { readFileSync } from 'node:fs'

import packageJson from '../../package.json' with { type: 'json' }

const output = 'dist/openapi.json'

describe('generate', () => {
  beforeEach(() => {
    vi.resetModules()
    vi.spyOn(console, 'info').mockImplementation(() => undefined)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('writes the mounted operations and resolves all schema references in the document', async () => {
    await import('./generate')

    const references = new Set<string>()
    const document = JSON.parse(readFileSync(output, 'utf8'), (key: string, value: unknown) => {
      if (key === '$ref' && typeof value === 'string') references.add(value)
      return value
    }) as { paths: Record<string, Record<string, { operationId: string; tags: string[] }>> }
    expect(document).toMatchObject({
      components: { schemas: expect.any(Object) },
      info: { title: 'Powercoach API', version: packageJson.version },
      openapi: expect.stringMatching(/^3\./),
      tags: [
        { description: 'Exercise catalog endpoints', name: 'exercises' },
        { description: 'Reference data endpoints', name: 'references' },
        { description: 'Roster endpoints', name: 'roster' },
        { description: 'Coach settings endpoints', name: 'settings' },
        { description: 'Application health endpoints', name: 'health' }
      ]
    })
    expect(
      Object.fromEntries(
        Object.entries(document.paths).flatMap(([path, methods]) =>
          Object.entries(methods).map(([method, operation]) => [
            method.toUpperCase() + ' ' + path,
            { operationId: operation.operationId, tags: operation.tags }
          ])
        )
      )
    ).toStrictEqual({
      'GET /v1/coach/roster': { operationId: 'v1CoachRosterGet', tags: ['roster'] },
      'GET /v1/coach/settings': { operationId: 'v1CoachSettingsGet', tags: ['settings'] },
      'GET /v1/exercises/code': { operationId: 'v1ExercisesCodeGet', tags: ['exercises'] },
      'GET /v1/health/': { operationId: 'v1HealthGet', tags: ['health'] },
      'GET /v1/references/': { operationId: 'v1ReferencesGet', tags: ['references'] }
    })
    expect(references.size).toBeGreaterThan(0)
    for (const reference of references) {
      expect(reference).toMatch(/^#\//)
      const keys = reference
        .slice(2)
        .split('/')
        .map((key) => key.replaceAll('~1', '/').replaceAll('~0', '~'))
      expect(document).toHaveProperty(keys)
    }
    expect(console.info).toHaveBeenCalledExactlyOnceWith('✅ dist/openapi.json')
  })

  it('writes the document quietly with --quiet', async () => {
    vi.spyOn(process, 'argv', 'get').mockReturnValue(['node', 'generate', '--quiet'])
    await import('./generate')
    expect(readFileSync(output, 'utf8')).toContain('v1HealthGet')
    expect(console.info).not.toHaveBeenCalled()
  })
})
