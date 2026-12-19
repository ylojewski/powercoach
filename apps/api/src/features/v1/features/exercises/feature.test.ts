import { LOW_BAR_SQUAT_ROW } from '@powercoach/util-fixture'
import { type FastifyInstance } from 'fastify'
import { type MockedFunction } from 'vitest'

import { registerFeature, REQUEST_FEATURE_NAME } from '@/core'
import { exerciseSchema, v1 } from '@/features/v1'
import { buildDummyApp, mockRepository } from '@/test/utils'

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
  const onRoute = vi.fn()
  let dummyApp: FastifyInstance
  let getExerciseCodeMock: MockedFunction<typeof service.getExerciseCode>

  beforeAll(async () => {
    getExerciseCodeMock = vi.spyOn(service, 'getExerciseCode')
    dummyApp = await buildDummyApp({ onRoute, ready: false })
    await registerFeature(dummyApp, v1, { repository })
    await dummyApp.ready()
  })

  afterAll(async () => {
    vi.resetAllMocks()
    await dummyApp.close()
  })

  it('registers the exercise schemas and GET /v1/exercises/code route wiring', () => {
    expect(Object.keys(exerciseSchema.properties).sort()).toEqual(
      Object.keys(LOW_BAR_SQUAT_ROW).sort()
    )
    expect(onRoute).toHaveBeenCalledWith(
      expect.objectContaining({
        method: 'GET',
        schema: expect.objectContaining({
          querystring: expect.objectContaining(exerciseCodeQuerystringSchema),
          response: expect.objectContaining({
            200: expect.objectContaining(exerciseCodeResponseSchema)
          }),
          tags: ['exercises']
        }),
        url: '/v1/exercises/code'
      }),
      expect.arrayContaining(structuredClone([exerciseSchema, ...exerciseSchemas]))
    )
  })

  it('sets the feature header and delegates GET /v1/exercises/code to the service', async () => {
    getExerciseCodeMock.mockResolvedValueOnce(exerciseCodeResponse)

    const response = await dummyApp.inject({
      method: 'GET',
      query: { title: LOW_BAR_SQUAT_ROW.title },
      url: '/v1/exercises/code'
    })

    expect(response.statusCode).toBe(200)
    expect(response.headers[REQUEST_FEATURE_NAME]).toBe('powercoach.v1.exercises.feature')
    expect(service.getExerciseCode).toHaveBeenCalledExactlyOnceWith(
      repository,
      LOW_BAR_SQUAT_ROW.title
    )
    expect(response.json()).toStrictEqual<ExerciseCodeResponse>(exerciseCodeResponse)
  })
})
