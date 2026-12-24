import { coaches, coachSettings } from '@powercoach/db'
import { COACH } from '@powercoach/util-fixture'
import { eq, inArray } from 'drizzle-orm'

import { seedDemo } from '@/test/fixtures'
import { appTest } from '@/test/utils'

const test = appTest.at('add_athlete_slug', seedDemo)

const coachFeatures = ['roster', 'settings']

describe('coach routes', () => {
  test('keep the retired routes unavailable', async ({ app }) => {
    for (const url of ['/v1/roster/me', '/v1/settings/me']) {
      const response = await app.inject(url)
      expect(response.statusCode).toBe(404)
      expect(response.headers['x-feature-name']).toBeUndefined()
      expect(response.headers['x-request-id']).toEqual(expect.any(String))
    }
  })

  test('report a configuration error when the default coach is missing', async ({ app, db }) => {
    const [coach] = await db
      .update(coaches)
      .set({ email: 'unconfigured@example.test' })
      .where(eq(coaches.email, COACH.email))
      .returning({ id: coaches.id })
    if (!coach) throw new Error('Expected the seeded coach to exist')

    try {
      for (const feature of coachFeatures) {
        const response = await app.inject(`/v1/coach/${feature}`)
        expect(response.statusCode).toBe(500)
        expect(response.headers['x-feature-name']).toBe(`powercoach.v1.coach.${feature}.feature`)
        expect(response.json()).toStrictEqual({
          error: 'Internal Server Error',
          message: 'Default coach is not configured',
          statusCode: 500
        })
      }
    } finally {
      await db.update(coaches).set({ email: COACH.email }).where(eq(coaches.id, coach.id))
    }
  })

  test('report missing settings for the default coach', async ({ app, db }) => {
    const coachId = db
      .select({ id: coaches.id })
      .from(coaches)
      .where(eq(coaches.email, COACH.email))
    const [settings] = await db
      .delete(coachSettings)
      .where(inArray(coachSettings.coachId, coachId))
      .returning()
    if (!settings) throw new Error('Expected the seeded coach settings to exist')

    try {
      for (const feature of coachFeatures) {
        const response = await app.inject(`/v1/coach/${feature}`)
        expect(response.statusCode).toBe(500)
        expect(response.json()).toStrictEqual({
          error: 'Internal Server Error',
          message: `Coach settings for "${COACH.email}" are invalid`,
          statusCode: 500
        })
      }
    } finally {
      await db.insert(coachSettings).values(settings)
    }
  })
})
