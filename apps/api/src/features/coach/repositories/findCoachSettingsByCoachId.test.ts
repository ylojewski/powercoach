import { coaches } from '@powercoach/db'
import { MISSING_SETTINGS_COACH, COACH_EMAIL } from '@powercoach/util-fixture'
import { eq } from 'drizzle-orm'

import { appTest } from '@/test/utils'

describe('findCoachSettingsByCoachId repository', () => {
  appTest('returns coach settings when they exist', async ({ app }) => {
    const [coach] = await app.db.client
      .select({ id: coaches.id })
      .from(coaches)
      .where(eq(coaches.email, COACH_EMAIL))
      .limit(1)

    if (!coach) {
      throw new Error(`Expected seeded coach "${COACH_EMAIL}" to exist`)
    }

    await expect(app.db.coach.findCoachSettingsByCoachId(coach.id)).resolves.toStrictEqual({
      coachId: coach.id,
      defaultOrganizationId: expect.any(Number)
    })
  })

  appTest('returns null when coach settings do not exist', async ({ app }) => {
    const [coach] = await app.db.client
      .insert(coaches)
      .values(MISSING_SETTINGS_COACH)
      .returning({ id: coaches.id })

    if (!coach) {
      throw new Error('Expected inserted coach without settings to exist')
    }

    await expect(app.db.coach.findCoachSettingsByCoachId(coach.id)).resolves.toBeNull()
  })
})
