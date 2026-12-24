import { coaches } from '@powercoach/db'
import {
  NO_ORGANIZATIONS_COACH,
  COACH,
  DEFAULT_ORGANIZATION,
  SECONDARY_ORGANIZATION
} from '@powercoach/util-fixture'
import { eq } from 'drizzle-orm'

import { seedDemo } from '@/test/fixtures'
import { appTest } from '@/test/utils'

import { listOrganizationsByCoachId } from './listOrganizationsByCoachId'

const test = appTest.at('add_athlete_slug', seedDemo)

describe('listOrganizationsByCoachId repository', () => {
  test('returns the coach organizations ordered by id', async ({ db }) => {
    const [coach] = await db
      .select({ id: coaches.id })
      .from(coaches)
      .where(eq(coaches.email, COACH.email))
      .limit(1)

    if (!coach) {
      throw new Error(`Expected seeded coach "${COACH.email}" to exist`)
    }

    await expect(listOrganizationsByCoachId(db, coach.id)).resolves.toStrictEqual([
      { id: expect.any(Number), name: DEFAULT_ORGANIZATION.name },
      { id: expect.any(Number), name: SECONDARY_ORGANIZATION.name }
    ])
  })

  test('returns an empty list when the coach has no organizations', async ({ db }) => {
    const [coach] = await db
      .insert(coaches)
      .values(NO_ORGANIZATIONS_COACH)
      .returning({ id: coaches.id })

    if (!coach) {
      throw new Error('Expected inserted coach without organizations to exist')
    }

    await expect(listOrganizationsByCoachId(db, coach.id)).resolves.toStrictEqual([])
  })
})
