import swagger, { type SwaggerTransformObject } from '@fastify/swagger'
import { type MockedFunction } from 'vitest'

import {
  EXERCISES_FEATURE_TAG,
  HEALTH_FEATURE_TAG,
  REFERENCES_FEATURE_TAG,
  ROSTER_FEATURE_TAG,
  SETTINGS_FEATURE_TAG
} from '@/features'
import { buildDummyApp } from '@/test/utils'

import packageJson from '../../../package.json'
import { SWAGGER_PLUGIN_NAME, swaggerPlugin } from './swagger.plugin'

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

  it('exposes a custom name', () => {
    expect(SWAGGER_PLUGIN_NAME).toBe('powercoach.swagger.plugin')
  })

  it('registers swagger with the package version and documented tags', async () => {
    const app = await buildDummyApp({
      plugins: [swaggerPlugin]
    })

    expect(swaggerMock).toHaveBeenCalledOnce()
    expect(swaggerMock.mock.calls[0]?.[1]).toStrictEqual({
      openapi: {
        info: {
          title: 'Powercoach API',
          version: packageJson.version
        },
        tags: [
          { description: 'Exercise catalog endpoints', name: EXERCISES_FEATURE_TAG },
          { description: 'Reference data endpoints', name: REFERENCES_FEATURE_TAG },
          { description: 'Roster endpoints', name: ROSTER_FEATURE_TAG },
          { description: 'Coach settings endpoints', name: SETTINGS_FEATURE_TAG },
          { description: 'Application health endpoints', name: HEALTH_FEATURE_TAG }
        ]
      },
      transformObject: expect.any(Function)
    })

    await app.close()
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
