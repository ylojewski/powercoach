import { coaches } from '@powercoach/db'
import { MISSING_SETTINGS_COACH, COACH } from '@powercoach/util-fixture'
import { eq } from 'drizzle-orm'

import { appTest } from '@/test/utils'

import { findCoachSettingsByCoachId } from './findCoachSettingsByCoachId'

describe('findCoachSettingsByCoachId repository', () => {
  appTest('returns coach settings when they exist', async ({ db }) => {
    const [coach] = await db
      .select({ id: coaches.id })
      .from(coaches)
      .where(eq(coaches.email, COACH.email))
      .limit(1)

    if (!coach) {
      throw new Error(`Expected seeded coach "${COACH.email}" to exist`)
    }

    await expect(findCoachSettingsByCoachId(db, coach.id)).resolves.toStrictEqual({
      coachId: coach.id,
      defaultOrganizationId: expect.any(Number)
    })
  })

  appTest('returns null when coach settings do not exist', async ({ db }) => {
    const [coach] = await db
      .insert(coaches)
      .values(MISSING_SETTINGS_COACH)
      .returning({ id: coaches.id })

    if (!coach) {
      throw new Error('Expected inserted coach without settings to exist')
    }

    await expect(findCoachSettingsByCoachId(db, coach.id)).resolves.toBeNull()
  })
})
