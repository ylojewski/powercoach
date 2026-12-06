import { COACH, COACH_ROW } from '@powercoach/util-fixture'

import { appTest } from '@/test/utils'

import { findCoachByEmail } from './findCoachByEmail'

describe('findCoachByEmail repository', () => {
  appTest('returns the coach matching the email', async ({ db }) => {
    await expect(findCoachByEmail(db, COACH.email)).resolves.toStrictEqual({
      ...COACH_ROW,
      id: expect.any(Number)
    })
  })

  appTest('returns null when the email does not match a coach', async ({ db }) => {
    await expect(findCoachByEmail(db, 'absent@example.test')).resolves.toBeNull()
  })
})
