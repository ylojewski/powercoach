import { type FastifyInstance } from 'fastify'
import { type MockedFunction } from 'vitest'

import { REQUEST_FEATURE_NAME } from '@/core'
import { exerciseSchema } from '@/core/schemas'
import { buildDummyApp, mockRepository } from '@/test/utils'

import { REFERENCES_FEATURE_NAME, REFERENCES_FEATURE_TAG, referencesFeature } from './feature'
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

  it('exposes a custom name and tags', () => {
    expect(REFERENCES_FEATURE_NAME).toBe('powercoach.references.feature')
    expect(REFERENCES_FEATURE_TAG).toBe('references')
  })

  describe('runtime wiring', () => {
    let dummyApp: FastifyInstance
    let getReferencesMock: MockedFunction<typeof service.getReferences>

    beforeAll(async () => {
      getReferencesMock = vi.spyOn(service, 'getReferences')
      dummyApp = await buildDummyApp({
        ready: false,
        spies: ['addSchema', 'route']
      })
      dummyApp.addSchema(exerciseSchema)
      await dummyApp.register(referencesFeature, { repository })
      await dummyApp.ready()
    })

    afterAll(async () => {
      vi.resetAllMocks()
      await dummyApp.close()
    })

    it('registers the reference schemas and GET / route wiring', () => {
      expect(dummyApp.addSchema).toHaveBeenCalledTimes(referenceSchemas.length + 1)
      referenceSchemas.forEach((schema) => {
        expect(dummyApp.addSchema).toHaveBeenCalledWith(schema)
      })
      expect(dummyApp.route).toHaveBeenCalledTimes(1)
      expect(dummyApp.route).toHaveBeenCalledWith(
        expect.objectContaining({
          method: 'GET',
          schema: expect.objectContaining({
            response: expect.objectContaining({
              200: expect.objectContaining(referencesResponseSchema)
            }),
            tags: [REFERENCES_FEATURE_TAG]
          }),
          url: '/'
        })
      )
    })

    it('sets the feature header and delegates GET / to the service', async () => {
      const referencesResponse = createReferencesResponse()

      getReferencesMock.mockResolvedValueOnce(referencesResponse)

      const response = await dummyApp.inject({
        method: 'GET',
        url: '/'
      })

      expect(response.statusCode).toBe(200)
      expect(response.headers[REQUEST_FEATURE_NAME]).toBe(REFERENCES_FEATURE_NAME)
      expect(service.getReferences).toHaveBeenCalledExactlyOnceWith(repository)
      expect(response.json()).toStrictEqual<ReferencesResponse>(referencesResponse)
    })
  })
})
