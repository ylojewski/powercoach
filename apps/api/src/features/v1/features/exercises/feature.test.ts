import { LOW_BAR_SQUAT_ROW } from '@powercoach/util-fixture'
import { type FastifyInstance } from 'fastify'
import { type MockedFunction } from 'vitest'

import { REQUEST_FEATURE_NAME } from '@/core'
import { exerciseSchema } from '@/core/schemas'
import { buildDummyApp, mockRepository } from '@/test/utils'

import { EXERCISES_FEATURE_NAME, EXERCISES_FEATURE_TAG, exercisesFeature } from './feature'
import {
  exerciseCodeQuerystringSchema,
  exerciseCodeResponseSchema,
  exerciseSchemas,
  type ExerciseCodeResponse
} from './schemas'
import * as service from './service'

const exerciseCodeResponse = {
  code: LOW_BAR_SQUAT_ROW.code,
  exercise: LOW_BAR_SQUAT_ROW
} satisfies ExerciseCodeResponse

describe('exercisesFeature', () => {
  const repository = mockRepository()

  it('exposes a custom name and tags', () => {
    expect(EXERCISES_FEATURE_NAME).toBe('powercoach.exercises.feature')
    expect(EXERCISES_FEATURE_TAG).toBe('exercises')
  })

  describe('runtime wiring', () => {
    let dummyApp: FastifyInstance
    let getExerciseCodeMock: MockedFunction<typeof service.getExerciseCode>

    beforeAll(async () => {
      getExerciseCodeMock = vi.spyOn(service, 'getExerciseCode')
      dummyApp = await buildDummyApp({
        ready: false,
        spies: ['addSchema', 'route']
      })
      dummyApp.addSchema(exerciseSchema)
      await dummyApp.register(exercisesFeature, { repository })
      await dummyApp.ready()
    })

    afterAll(async () => {
      vi.resetAllMocks()
      await dummyApp.close()
    })

    it('registers the exercise schemas and GET /code route wiring', () => {
      expect(dummyApp.addSchema).toHaveBeenCalledTimes(exerciseSchemas.length + 1)
      exerciseSchemas.forEach((schema) => {
        expect(dummyApp.addSchema).toHaveBeenCalledWith(schema)
      })
      expect(dummyApp.route).toHaveBeenCalledTimes(1)
      expect(dummyApp.route).toHaveBeenCalledWith(
        expect.objectContaining({
          method: 'GET',
          schema: expect.objectContaining({
            querystring: expect.objectContaining(exerciseCodeQuerystringSchema),
            response: expect.objectContaining({
              200: expect.objectContaining(exerciseCodeResponseSchema)
            }),
            tags: [EXERCISES_FEATURE_TAG]
          }),
          url: '/code'
        })
      )
    })

    it('sets the feature header and delegates GET /code to the service', async () => {
      getExerciseCodeMock.mockResolvedValueOnce(exerciseCodeResponse)

      const response = await dummyApp.inject({
        method: 'GET',
        query: { title: LOW_BAR_SQUAT_ROW.title },
        url: '/code'
      })

      expect(response.statusCode).toBe(200)
      expect(response.headers[REQUEST_FEATURE_NAME]).toBe(EXERCISES_FEATURE_NAME)
      expect(service.getExerciseCode).toHaveBeenCalledExactlyOnceWith(
        repository,
        LOW_BAR_SQUAT_ROW.title
      )
      expect(response.json()).toStrictEqual<ExerciseCodeResponse>(exerciseCodeResponse)
    })
  })
})
