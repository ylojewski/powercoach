import { organizations } from '@powercoach/db'
import { DEFAULT_ORGANIZATION } from '@powercoach/util-fixture'
import { eq } from 'drizzle-orm'

import { type SettingsResponse } from '@/features'
import { seedDemo } from '@/test/fixtures'
import { appTest } from '@/test/utils'

const test = appTest.at('add_athlete_slug', seedDemo)

describe('GET /v1/coach/settings', () => {
  test('returns the default organization of the seeded coach', async ({ app, db }) => {
    const [organization] = await db
      .select({ id: organizations.id })
      .from(organizations)
      .where(eq(organizations.name, DEFAULT_ORGANIZATION.name))
    const response = await app.inject('/v1/coach/settings')

    expect(organization).toBeDefined()
    expect(response.statusCode).toBe(200)
    expect(response.headers['x-feature-name']).toBe('powercoach.v1.coach.settings.feature')
    expect(response.json<SettingsResponse>()).toStrictEqual({
      defaultOrganizationId: organization?.id
    })
  })
})
