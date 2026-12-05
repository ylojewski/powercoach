import { type FastifyInstance } from 'fastify'
import { type MockedFunction } from 'vitest'

import { schemasPlugin } from '@/app/plugins'
import { REQUEST_FEATURE_NAME } from '@/core'
import { buildDummyApp } from '@/test/utils'

import {
  REFERENCES_FEATURE_NAME,
  REFERENCES_FEATURE_TAG,
  referencesFeature,
  referencesFeatureCore
} from './feature'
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
  it('exposes a custom name and tags', () => {
    expect(REFERENCES_FEATURE_NAME).toBe('powercoach.references.feature')
    expect(REFERENCES_FEATURE_TAG).toBe('references')
  })

  it('does not register scoped authentication', async () => {
    const app = await buildDummyApp({
      ready: false,
      spies: ['register']
    })

    await referencesFeatureCore(app, {})

    expect(app.register).not.toHaveBeenCalled()
    await app.close()
  })

  describe('runtime wiring', () => {
    let dummyApp: FastifyInstance
    let getReferencesMock: MockedFunction<typeof service.getReferences>

    beforeAll(async () => {
      getReferencesMock = vi.spyOn(service, 'getReferences')
      dummyApp = await buildDummyApp({
        plugins: [schemasPlugin, referencesFeature],
        spies: ['addSchema', 'route'],
        withDb: true
      })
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
            operationId: 'getReferences',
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
      expect(service.getReferences).toHaveBeenCalledTimes(1)
      expect(response.json()).toStrictEqual<ReferencesResponse>(referencesResponse)
    })
  })
})
