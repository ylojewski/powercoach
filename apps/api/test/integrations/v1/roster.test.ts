import {
  COACH,
  DEFAULT_ORGANIZATION,
  DEFAULT_ORGANIZATION_ATHLETES,
  ORGANIZATIONS,
  SECONDARY_ORGANIZATION,
  TERTIARY_ATHLETE
} from '@powercoach/util-fixture'

import { type RosterResponse } from '@/features'
import { appTest } from '@/test/utils'

describe('GET /v1/coach/roster', () => {
  appTest('returns the seeded roster', async ({ app }) => {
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
    expect(organization).toBeDefined()
    expect(payload).toStrictEqual({
      athletes: DEFAULT_ORGANIZATION_ATHLETES.map((athlete) => ({
        ...athlete,
        id: expect.any(Number),
        organizationId: organization?.id
      })),
      coach: { ...COACH, id: expect.any(Number) },
      organizations: ORGANIZATIONS.map((entry) => ({ ...entry, id: expect.any(Number) }))
    })
    expect(payload.coach).not.toHaveProperty('password')
    payload.athletes.forEach((athlete) => {
      expect(athlete).not.toHaveProperty('password')
    })
  })

  appTest(
    'returns the selected organization roster when organizationId is provided',
    async ({ app }) => {
      const currentRosterResponse = await app.inject({
        method: 'GET',
        url: '/v1/coach/roster'
      })
      const currentRoster = currentRosterResponse.json<RosterResponse>()
      const selectedOrganization = currentRoster.organizations.find(
        (organization) => organization.name === SECONDARY_ORGANIZATION.name
      )

      if (!selectedOrganization) {
        throw new Error(`Expected "${SECONDARY_ORGANIZATION.name}" to exist in the seeded roster`)
      }

      const response = await app.inject({
        method: 'GET',
        url: `/v1/coach/roster?organizationId=${selectedOrganization.id}`
      })
      const payload = response.json<RosterResponse>()

      expect(response.statusCode).toBe(200)
      expect(payload.athletes).toStrictEqual([
        {
          ...TERTIARY_ATHLETE,
          id: expect.any(Number),
          organizationId: selectedOrganization.id
        }
      ])
      expect(payload.organizations).toStrictEqual(currentRoster.organizations)
    }
  )

  appTest('returns not found when the organization is not linked to the coach', async ({ app }) => {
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
