import { COACH_EMAIL, COACH_ROW, GHOST_COACH_EMAIL } from '@powercoach/util-fixture'

import { appTest } from '@/test/utils'

describe('findCoachByEmail repository', () => {
  appTest('returns the coach matching the email', async ({ app }) => {
    await expect(app.db.coach.findCoachByEmail(COACH_EMAIL)).resolves.toStrictEqual({
      ...COACH_ROW,
      id: expect.any(Number)
    })
  })

  appTest('returns null when the email does not match a coach', async ({ app }) => {
    await expect(app.db.coach.findCoachByEmail(GHOST_COACH_EMAIL)).resolves.toBeNull()
  })
})
