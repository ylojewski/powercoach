import { LOW_BAR_SQUAT } from '@powercoach/util-fixture'

import { appTest } from '@/test/utils'

import { findExerciseByCode } from './findExerciseByCode'

describe('findExerciseByCode', () => {
  appTest('returns an exercise by code', async ({ db }) => {
    const exercise = await findExerciseByCode(db, LOW_BAR_SQUAT.code)

    expect(exercise).toMatchObject(LOW_BAR_SQUAT)
  })

  appTest('returns null when no exercise matches the code', async ({ db }) => {
    const exercise = await findExerciseByCode(db, 'not_existing')

    expect(exercise).toBeNull()
  })
})
