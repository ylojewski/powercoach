import { LOW_BAR_SQUAT_ROW } from '@powercoach/util-fixture'
import { type FastifyInstance } from 'fastify'
import { type MockedFunction } from 'vitest'

import { registerFeature, REQUEST_FEATURE_NAME } from '@/core'
import { exerciseSchema } from '@/core/schemas'
import { buildDummyApp, mockRepository } from '@/test/utils'

import { exercisesFeature } from './feature'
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
    dummyApp.addSchema(exerciseSchema)
    await registerFeature(dummyApp, exercisesFeature, { repository })
    await dummyApp.ready()
  })

  afterAll(async () => {
    vi.resetAllMocks()
    await dummyApp.close()
  })

  it('registers the exercise schemas and GET /exercises/code route wiring', () => {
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
        url: '/exercises/code'
      }),
      expect.arrayContaining(structuredClone([...exerciseSchemas]))
    )
  })

  it('sets the feature header and delegates GET /exercises/code to the service', async () => {
    getExerciseCodeMock.mockResolvedValueOnce(exerciseCodeResponse)

    const response = await dummyApp.inject({
      method: 'GET',
      query: { title: LOW_BAR_SQUAT_ROW.title },
      url: '/exercises/code'
    })

    expect(response.statusCode).toBe(200)
    expect(response.headers[REQUEST_FEATURE_NAME]).toBe('powercoach.exercises.feature')
    expect(service.getExerciseCode).toHaveBeenCalledExactlyOnceWith(
      repository,
      LOW_BAR_SQUAT_ROW.title
    )
    expect(response.json()).toStrictEqual<ExerciseCodeResponse>(exerciseCodeResponse)
  })
})
