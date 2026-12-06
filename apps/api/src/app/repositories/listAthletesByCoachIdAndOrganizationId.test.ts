import { coachOrganizations, coachSettings, coaches, organizations } from '@powercoach/db'
import {
  EMPTY_ORGANIZATION,
  COACH,
  PRIMARY_ATHLETE_ROW,
  SECONDARY_ATHLETE_ROW
} from '@powercoach/util-fixture'
import { eq } from 'drizzle-orm'

import { appTest } from '@/test/utils'

import { listAthletesByCoachIdAndOrganizationId } from './listAthletesByCoachIdAndOrganizationId'

describe('listAthletesByCoachIdAndOrganizationId repository', () => {
  appTest('returns athletes for the coach and organization ordered by id', async ({ db }) => {
    const [coach] = await db
      .select({ id: coaches.id })
      .from(coaches)
      .where(eq(coaches.email, COACH.email))
      .limit(1)

    if (!coach) {
      throw new Error(`Expected seeded coach "${COACH.email}" to exist`)
    }

    const [settings] = await db
      .select({ defaultOrganizationId: coachSettings.defaultOrganizationId })
      .from(coachSettings)
      .where(eq(coachSettings.coachId, coach.id))
      .limit(1)

    if (!settings) {
      throw new Error(`Expected seeded settings for coach "${COACH.email}" to exist`)
    }

    await expect(
      listAthletesByCoachIdAndOrganizationId(db, {
        coachId: coach.id,
        organizationId: settings.defaultOrganizationId
      })
    ).resolves.toStrictEqual([
      {
        ...PRIMARY_ATHLETE_ROW,
        coachId: coach.id,
        id: expect.any(Number),
        organizationId: settings.defaultOrganizationId
      },
      {
        ...SECONDARY_ATHLETE_ROW,
        coachId: coach.id,
        id: expect.any(Number),
        organizationId: settings.defaultOrganizationId
      }
    ])
  })

  appTest('returns an empty list when no athlete matches the couple', async ({ db }) => {
    const [coach] = await db
      .select({ id: coaches.id })
      .from(coaches)
      .where(eq(coaches.email, COACH.email))
      .limit(1)

    if (!coach) {
      throw new Error(`Expected seeded coach "${COACH.email}" to exist`)
    }

    const [organization] = await db
      .insert(organizations)
      .values(EMPTY_ORGANIZATION)
      .returning({ id: organizations.id })

    if (!organization) {
      throw new Error('Expected inserted empty organization to exist')
    }

    await db.insert(coachOrganizations).values({
      coachId: coach.id,
      organizationId: organization.id
    })

    await expect(
      listAthletesByCoachIdAndOrganizationId(db, {
        coachId: coach.id,
        organizationId: organization.id
      })
    ).resolves.toStrictEqual([])
  })
})
