import { LOW_BAR_SQUAT } from '@powercoach/util-fixture'

import { type ExerciseCodeResponse } from '@/features'
import { appTest } from '@/test/utils'

describe('GET /v1/exercises/code exercises route', () => {
  appTest(
    'returns the generated code and matching exercise when the code exists',
    async ({ app }) => {
      const response = await app.inject({
        method: 'GET',
        query: { title: LOW_BAR_SQUAT.title },
        url: '/v1/exercises/code'
      })
      const payload = response.json<ExerciseCodeResponse>()

      expect(response.statusCode).toBe(200)
      expect(response.headers['x-feature-name']).toBe('powercoach.v1.exercises.feature')
      expect(payload).toMatchObject({
        code: LOW_BAR_SQUAT.code,
        exercise: { ...LOW_BAR_SQUAT, id: expect.any(Number) }
      })
      expect(payload.exercise?.createdAt).toEqual(expect.any(String))
      expect(payload.exercise?.updatedAt).toEqual(expect.any(String))
    }
  )

  appTest(
    'returns the generated code and no exercise when the code is available',
    async ({ app }) => {
      const response = await app.inject({
        method: 'GET',
        url: '/v1/exercises/code?title=Paused%20competition%20squat'
      })
      const payload = response.json<ExerciseCodeResponse>()

      expect(response.statusCode).toBe(200)
      expect(payload).toStrictEqual<ExerciseCodeResponse>({
        code: 'paused_competition_squat',
        exercise: null
      })
    }
  )

  appTest('rejects requests without a title', async ({ app }) => {
    const response = await app.inject({
      method: 'GET',
      url: '/v1/exercises/code'
    })

    expect(response.statusCode).toBe(400)
    expect(response.headers['x-feature-name']).toBe('powercoach.v1.exercises.feature')
  })
})
