import { type FastifyInstance } from 'fastify'
import { type MockedFunction } from 'vitest'

import { registerFeature, REQUEST_FEATURE_NAME } from '@/core'
import { buildDummyApp, mockRepository } from '@/test/utils'

import { healthFeature } from './feature'
import { HEALTH_RESPONSE_SCHEMA_ID, type HealthResponse, healthResponseSchema } from './schemas'
import * as service from './service'

describe('healthFeature', () => {
  const repository = mockRepository()
  const onRoute = vi.fn()
  let dummyApp: FastifyInstance
  let getHealthStatusMock: MockedFunction<typeof service.getHealthStatus>

  beforeAll(async () => {
    getHealthStatusMock = vi.spyOn(service, 'getHealthStatus')
    dummyApp = await buildDummyApp({ onRoute, ready: false })
    await registerFeature(dummyApp, healthFeature, { repository })
    await dummyApp.ready()
  })

  afterAll(async () => {
    vi.resetAllMocks()
    await dummyApp.close()
  })

  it('registers the HealthResponse schema', () => {
    expect(onRoute).toHaveBeenCalledWith(
      expect.anything(),
      expect.arrayContaining([
        expect.objectContaining({
          $id: HEALTH_RESPONSE_SCHEMA_ID,
          additionalProperties: false,
          properties: expect.objectContaining({
            database: expect.objectContaining({ type: 'boolean' }),
            live: expect.objectContaining({ type: 'boolean' }),
            ready: expect.objectContaining({ type: 'boolean' }),
            uptime: expect.objectContaining({ minimum: 0, type: 'number' })
          }),
          required: ['database', 'live', 'ready', 'uptime']
        })
      ])
    )
  })

  it('registers the GET /health/ route using the HealthResponse schema', () => {
    expect(onRoute).toHaveBeenCalledWith(
      expect.objectContaining({
        method: 'GET',
        schema: expect.objectContaining({
          response: expect.objectContaining({
            200: expect.objectContaining(healthResponseSchema)
          }),
          tags: ['health']
        }),
        url: '/health/'
      }),
      expect.arrayContaining(structuredClone([healthResponseSchema]))
    )
  })

  it('returns a valid HealthResponse from the GET /health route using the service', async () => {
    const healthResponse: HealthResponse = {
      database: true,
      live: true,
      ready: true,
      uptime: 123
    }

    getHealthStatusMock.mockResolvedValueOnce(healthResponse)

    const response = await dummyApp.inject({ method: 'GET', url: '/health' })

    expect(response.statusCode).toBe(200)
    expect(response.headers['content-type']).toMatch(/application\/json/)
    expect(response.headers[REQUEST_FEATURE_NAME]).toBe('powercoach.health.feature')
    expect(service.getHealthStatus).toHaveBeenCalledExactlyOnceWith(repository)

    expect(response.json()).toStrictEqual<HealthResponse>(healthResponse)
  })
})
