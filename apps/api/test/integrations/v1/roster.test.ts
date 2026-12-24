import { athletes, organizations } from '@powercoach/db'
import {
  COACH,
  DEFAULT_ORGANIZATION,
  DEFAULT_ORGANIZATION_ATHLETES,
  DEMO_PASSWORD,
  ORGANIZATIONS,
  PRIMARY_ATHLETE,
  SECONDARY_ORGANIZATION,
  TERTIARY_ATHLETE
} from '@powercoach/util-fixture'
import { eq, inArray } from 'drizzle-orm'
import { type NodePgDatabase } from 'drizzle-orm/node-postgres'

import { type RosterResponse } from '@/features'
import { getAthleteIdentity, seedDemo } from '@/test/fixtures'
import { appTest } from '@/test/utils'

const test = appTest.at('add_athlete_slug', seedDemo)

function defaultAthletes(db: NodePgDatabase, organizationId: number) {
  return Promise.all(
    DEFAULT_ORGANIZATION_ATHLETES.map(async (athlete) => ({
      ...athlete,
      ...(await getAthleteIdentity(db, athlete.email)),
      organizationId
    }))
  )
}

describe('GET /v1/coach/roster', () => {
  test('UC-001 returns the seeded roster with stored slugs', async ({ app, db }) => {
    const response = await app.inject({
      method: 'GET',
      url: '/v1/coach/roster'
    })
    const payload = response.json<RosterResponse>()

    expect(response.statusCode).toBe(200)
    expect(response.headers['x-feature-name']).toBe('powercoach.v1.coach.roster.feature')
    const organization = payload.organizations.find(
      ({ name }) => name === DEFAULT_ORGANIZATION.name
    )
    assert.isDefined(organization)
    expect(payload).toStrictEqual({
      athletes: await defaultAthletes(db, organization.id),
      coach: { ...COACH, id: expect.any(Number) },
      organizations: ORGANIZATIONS.map((entry) => ({ ...entry, id: expect.any(Number) }))
    })
    expect(payload.coach).not.toHaveProperty('password')
    payload.athletes.forEach((athlete) => {
      expect(athlete.slug).toMatch(/\S/)
      expect(athlete).not.toHaveProperty('password')
      expect(athlete).not.toHaveProperty('coachId')
    })
  })

  test('UC-001 returns the stored slug for the selected organization', async ({ app, db }) => {
    const [selectedOrganization] = await db
      .select({ id: organizations.id })
      .from(organizations)
      .where(eq(organizations.name, SECONDARY_ORGANIZATION.name))
    assert.isDefined(selectedOrganization)

    const response = await app.inject({
      method: 'GET',
      url: `/v1/coach/roster?organizationId=${selectedOrganization.id}`
    })
    const payload = response.json<RosterResponse>()

    expect(response.statusCode).toBe(200)
    expect(response.headers['x-feature-name']).toBe('powercoach.v1.coach.roster.feature')
    expect(payload.athletes).toStrictEqual([
      {
        ...TERTIARY_ATHLETE,
        ...(await getAthleteIdentity(db, TERTIARY_ATHLETE.email)),
        organizationId: selectedOrganization.id
      }
    ])
    const currentRoster = await app.inject({ method: 'GET', url: '/v1/coach/roster' })
    expect(currentRoster.statusCode).toBe(200)
    expect(payload.organizations).toStrictEqual(currentRoster.json<RosterResponse>().organizations)
  })

  test('UC-001, UC-002 / EX-001, EX-002 keeps distinct slugs after separate name corrections', async ({
    app,
    db
  }) => {
    const [scope] = await db
      .select({ coachId: athletes.coachId, organizationId: athletes.organizationId })
      .from(athletes)
      .where(eq(athletes.email, PRIMARY_ATHLETE.email))
    assert.isDefined(scope)
    const seeded = await defaultAthletes(db, scope.organizationId)
    const namesake = { ...scope, firstName: 'Léa', lastName: 'Martin', password: DEMO_PASSWORD }
    const inserted = await db
      .insert(athletes)
      .values([
        { ...namesake, email: 'lea42@example.org' },
        { ...namesake, email: 'lea57@example.org' }
      ])
      .returning({
        email: athletes.email,
        firstName: athletes.firstName,
        id: athletes.id,
        lastName: athletes.lastName,
        organizationId: athletes.organizationId,
        slug: athletes.slug
      })

    try {
      const [first, second] = inserted
      assert.isDefined(first)
      assert.isDefined(second)
      expect(first.slug).toMatch(/\S/)
      expect(second.slug).toMatch(/\S/)
      expect(first.slug).not.toBe(second.slug)

      const path = '/v1/coach/roster'
      const filtered = `${path}?organizationId=${scope.organizationId}`
      async function expectRoster(url: string, expected: RosterResponse['athletes']) {
        const response = await app.inject({ method: 'GET', url })
        expect(response.statusCode).toBe(200)
        expect(response.headers['x-feature-name']).toBe('powercoach.v1.coach.roster.feature')
        expect(response.json<RosterResponse>().athletes).toStrictEqual([...seeded, ...expected])
      }

      await expectRoster(path, [first, second])
      const corrected = { ...first }
      for (const change of [{ firstName: 'Lou' }, { lastName: 'Roy' }]) {
        await db.update(athletes).set(change).where(eq(athletes.id, first.id))
        Object.assign(corrected, change)
        await expectRoster(filtered, [corrected, second])
        await expectRoster(filtered, [corrected, second])
        await expectRoster(path, [corrected, second])
      }
    } finally {
      await db.delete(athletes).where(
        inArray(
          athletes.id,
          inserted.map(({ id }) => id)
        )
      )
    }
  })

  test('returns not found when the organization is not linked to the coach', async ({ app }) => {
    const response = await app.inject({
      method: 'GET',
      url: '/v1/coach/roster?organizationId=999999'
    })
    const payload = response.json()

    expect(response.statusCode).toBe(404)
    expect(response.headers['x-feature-name']).toBe('powercoach.v1.coach.roster.feature')
    expect(payload).toMatchObject({
      error: 'Not Found',
      message: `Organization "999999" not found for coach "${COACH.email}"`,
      statusCode: 404
    })
  })
})
