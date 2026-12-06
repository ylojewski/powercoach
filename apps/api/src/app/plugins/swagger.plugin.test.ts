import swagger, { type SwaggerTransformObject } from '@fastify/swagger'
import { type MockedFunction } from 'vitest'

import { defineFeature, registerFeature } from '@/core'
import { buildDummyApp, mockRepository } from '@/test/utils'

import packageJson from '../../../package.json'
import { swaggerPlugin } from './swagger.plugin'

vi.mock('@fastify/swagger', () => ({
  default: vi.fn()
}))

const swaggerMock = swagger as MockedFunction<typeof swagger>

describe('swaggerPlugin', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('collects tags in mount order and keeps the first description across versions', async ({
    onTestFinished
  }) => {
    const app = await buildDummyApp({
      plugins: [swaggerPlugin],
      ready: false
    })
    onTestFinished(() => app.close())
    const options = { repository: mockRepository() }
    await app.register(async (scope) => {
      scope.get('/outside', async () => 'ok')
    })
    await registerFeature(
      app,
      defineFeature({
        children: [
          {
            children: [{ description: 'Roster', namespace: 'roster' }],
            description: 'Coach',
            namespace: 'coach'
          },
          { namespace: 'settings' }
        ],
        namespace: 'v1'
      }),
      options
    )
    await registerFeature(
      app,
      defineFeature({
        children: [
          { description: 'Second description', namespace: 'coach' },
          { description: 'Settings', namespace: 'settings' }
        ],
        namespace: 'v2'
      }),
      options
    )
    await app.ready()

    expect(app.hasPlugin('powercoach.swagger.plugin')).toBe(true)
    expect(swaggerMock).toHaveBeenCalledOnce()
    expect(swaggerMock.mock.calls[0]?.[1]).toStrictEqual({
      openapi: {
        info: {
          title: 'Powercoach API',
          version: packageJson.version
        },
        tags: [
          { description: 'Coach', name: 'coach' },
          { description: 'Roster', name: 'roster' },
          { description: 'Settings', name: 'settings' }
        ]
      },
      transformObject: expect.any(Function)
    })
  })

  it('throws when npm_package_version is missing', async () => {
    vi.resetModules()
    vi.stubEnv('npm_package_version', '')

    await expect(import('./swagger.plugin')).rejects.toThrowError(
      'Missing process.env.npm_package_version'
    )
  })
})

describe('OpenAPI operation IDs', () => {
  let withOperationIds: SwaggerTransformObject

  beforeAll(async () => {
    swaggerMock.mockClear()
    const app = await buildDummyApp({ plugins: [swaggerPlugin] })
    const options = swaggerMock.mock.calls[0]?.[1]
    await app.close()
    if (!options || !('transformObject' in options) || !options.transformObject) {
      throw new Error('Expected Swagger to register an OpenAPI document transform')
    }
    withOperationIds = options.transformObject
  })

  it('derives distinct IDs from the version, complete path and HTTP method', () => {
    const operation = () => ({ responses: {} })
    const paths = {
      '/v1/coach/roster/': { get: operation(), post: operation() },
      '/v1/coach/roster/athletes': { get: operation() },
      '/v1/coach/roster/BMIHistory': { get: operation() },
      '/v2/coach/roster': { get: operation() }
    }

    expect(withOperationIds({ openapiObject: { paths } })).toMatchObject({
      paths: {
        '/v1/coach/roster/': {
          get: { operationId: 'v1CoachRosterGet' },
          post: { operationId: 'v1CoachRosterPost' }
        },
        '/v1/coach/roster/athletes': { get: { operationId: 'v1CoachRosterAthletesGet' } },
        '/v1/coach/roster/BMIHistory': { get: { operationId: 'v1CoachRosterBmiHistoryGet' } },
        '/v2/coach/roster': { get: { operationId: 'v2CoachRosterGet' } }
      }
    })
  })

  it('reports both original routes when normalization produces the same ID', () => {
    const paths = {
      '/v1/coach-roster': { get: { responses: {} } },
      '/v1/coach/roster': { get: { responses: {} } }
    }
    expect(() => withOperationIds({ openapiObject: { paths } })).toThrow(
      'OpenAPI operationId collision "v1CoachRosterGet": GET /v1/coach-roster and GET /v1/coach/roster'
    )
  })

  it('supports empty documents and skips paths without operations', () => {
    expect(withOperationIds({ swaggerObject: {} })).toStrictEqual({})
    const paths = { '/v1/empty': undefined }
    expect(withOperationIds({ openapiObject: { paths } })).toStrictEqual({ paths })
  })
})
