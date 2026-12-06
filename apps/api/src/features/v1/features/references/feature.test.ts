import { type FastifyInstance } from 'fastify'
import { type MockedFunction } from 'vitest'

import { registerFeature, REQUEST_FEATURE_NAME } from '@/core'
import { exerciseSchema } from '@/core/schemas'
import { buildDummyApp, mockRepository } from '@/test/utils'

import { referencesFeature } from './feature'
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
    dummyApp.addSchema(exerciseSchema)
    await registerFeature(dummyApp, referencesFeature, { repository })
    await dummyApp.ready()
  })

  afterAll(async () => {
    vi.resetAllMocks()
    await dummyApp.close()
  })

  it('registers the reference schemas and GET /references/ route', () => {
    expect(onRoute).toHaveBeenCalledWith(
      expect.objectContaining({
        method: 'GET',
        schema: expect.objectContaining({
          response: expect.objectContaining({
            200: expect.objectContaining(referencesResponseSchema)
          }),
          tags: ['references']
        }),
        url: '/references/'
      }),
      expect.arrayContaining(structuredClone([...referenceSchemas]))
    )
  })

  it('sets the feature header and delegates GET /references to the service', async () => {
    const referencesResponse = createReferencesResponse()

    getReferencesMock.mockResolvedValueOnce(referencesResponse)

    const response = await dummyApp.inject({
      method: 'GET',
      url: '/references'
    })

    expect(response.statusCode).toBe(200)
    expect(response.headers[REQUEST_FEATURE_NAME]).toBe('powercoach.references.feature')
    expect(service.getReferences).toHaveBeenCalledExactlyOnceWith(repository)
    expect(response.json()).toStrictEqual<ReferencesResponse>(referencesResponse)
  })
})
