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
    }) as { paths: Record<string, Record<string, { operationId: string }>> }
    expect(document).toMatchObject({
      components: { schemas: expect.any(Object) },
      info: { title: 'Powercoach API', version: packageJson.version },
      openapi: expect.stringMatching(/^3\./)
    })
    expect(
      Object.fromEntries(
        Object.entries(document.paths).flatMap(([path, methods]) =>
          Object.entries(methods).map(([method, operation]) => [
            method.toUpperCase() + ' ' + path,
            operation.operationId
          ])
        )
      )
    ).toStrictEqual({
      'GET /v1/coach/roster': 'v1CoachRosterGet',
      'GET /v1/coach/settings': 'v1CoachSettingsGet',
      'GET /v1/exercises/code': 'v1ExercisesCodeGet',
      'GET /v1/health/': 'v1HealthGet',
      'GET /v1/references/': 'v1ReferencesGet'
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
