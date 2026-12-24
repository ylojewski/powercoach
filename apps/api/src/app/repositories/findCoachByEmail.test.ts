import { COACH, COACH_ROW } from '@powercoach/util-fixture'

import { seedDemo } from '@/test/fixtures'
import { appTest } from '@/test/utils'

import { findCoachByEmail } from './findCoachByEmail'

const test = appTest.at('add_athlete_slug', seedDemo)

describe('findCoachByEmail repository', () => {
  test('returns the coach matching the email', async ({ db }) => {
    await expect(findCoachByEmail(db, COACH.email)).resolves.toStrictEqual({
      ...COACH_ROW,
      id: expect.any(Number)
    })
  })

  test('returns null when the email does not match a coach', async ({ db }) => {
    await expect(findCoachByEmail(db, 'absent@example.test')).resolves.toBeNull()
  })
})
