import { type FastifyInstance } from 'fastify'
import { type MockedFunction } from 'vitest'

import { registerFeature, REQUEST_FEATURE_NAME } from '@/core'
import { exerciseSchema, v1 } from '@/features/v1'
import { buildDummyApp, mockRepository } from '@/test/utils'

import { referenceSchemas, referencesResponseSchema, type ReferencesResponse } from './schemas'
import * as service from './service'

function createReferencesResponse(): ReferencesResponse {
  return {
    disciplineMovements: [],
    disciplines: [],
    exerciseMuscles: [],
    exerciseRelationships: [],
    exerciseRoles: [],
    exercises: [],
    loadingTypes: [],
    muscleRoles: [],
    muscles: [],
    patterns: []
  }
}

describe('referencesFeature', () => {
  const repository = mockRepository()
  const onRoute = vi.fn()
  let dummyApp: FastifyInstance
  let getReferencesMock: MockedFunction<typeof service.getReferences>

  beforeAll(async () => {
    getReferencesMock = vi.spyOn(service, 'getReferences')
    dummyApp = await buildDummyApp({ onRoute, ready: false })
    await registerFeature(dummyApp, v1, { repository })
    await dummyApp.ready()
  })

  afterAll(async () => {
    vi.resetAllMocks()
    await dummyApp.close()
  })

  it('registers the reference schemas and GET /v1/references/ route', () => {
    expect(onRoute).toHaveBeenCalledWith(
      expect.objectContaining({
        method: 'GET',
        schema: expect.objectContaining({
          response: expect.objectContaining({
            200: expect.objectContaining(referencesResponseSchema)
          }),
          tags: ['references']
        }),
        url: '/v1/references/'
      }),
      expect.arrayContaining(structuredClone([exerciseSchema, ...referenceSchemas]))
    )
  })

  it('sets the feature header and delegates GET /v1/references to the service', async () => {
    const referencesResponse = createReferencesResponse()

    getReferencesMock.mockResolvedValueOnce(referencesResponse)

    const response = await dummyApp.inject({
      method: 'GET',
      url: '/v1/references'
    })

    expect(response.statusCode).toBe(200)
    expect(response.headers[REQUEST_FEATURE_NAME]).toBe('powercoach.v1.references.feature')
    expect(service.getReferences).toHaveBeenCalledExactlyOnceWith(repository)
    expect(response.json()).toStrictEqual<ReferencesResponse>(referencesResponse)
  })
})
