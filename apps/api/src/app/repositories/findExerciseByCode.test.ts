import { LOW_BAR_SQUAT } from '@powercoach/util-fixture'

import { appTest } from '@/test/utils'

import { findExerciseByCode } from './findExerciseByCode'

const test = appTest.at('seed_exercise_catalog')

describe('findExerciseByCode', () => {
  test('returns an exercise by code', async ({ db }) => {
    const exercise = await findExerciseByCode(db, LOW_BAR_SQUAT.code)

    expect(exercise).toMatchObject(LOW_BAR_SQUAT)
  })

  test('returns null when no exercise matches the code', async ({ db }) => {
    const exercise = await findExerciseByCode(db, 'not_existing')

    expect(exercise).toBeNull()
  })
})
