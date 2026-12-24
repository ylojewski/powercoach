import { COACH_RESPONSE, COACH_ROW, DEFAULT_ORGANIZATION_RESPONSE } from '@powercoach/util-fixture'
import { type FastifyInstance } from 'fastify'
import { type MockedFunction } from 'vitest'

import { registerFeature, REQUEST_COACH, REQUEST_FEATURE_NAME } from '@/core'
import { buildDummyApp, mockRepository } from '@/test/utils'

import { rosterFeature } from './feature'
import {
  athleteSchema,
  coachSchema,
  organizationSchema,
  type RosterResponse,
  rosterQuerystringSchema,
  rosterResponseSchema
} from './schemas'
import * as services from './services'

describe('rosterFeature', () => {
  const repository = mockRepository()
  const coach = { ...COACH_ROW, id: COACH_RESPONSE.id }
  const onRoute = vi.fn()
  let dummyApp: FastifyInstance
  let getRosterMock: MockedFunction<typeof services.getRoster>

  beforeAll(async () => {
    getRosterMock = vi.spyOn(services, 'getRoster')
    dummyApp = await buildDummyApp({ onRoute, ready: false })
    dummyApp.decorateRequest(REQUEST_COACH, { getter: () => coach })
    await registerFeature(dummyApp, rosterFeature, { repository })
    await dummyApp.ready()
  })

  afterAll(async () => {
    vi.resetAllMocks()
    await dummyApp.close()
  })

  it('excludes private fields and preserves the email format in the public schemas', () => {
    for (const { properties } of [athleteSchema, coachSchema]) {
      expect(properties).not.toHaveProperty('password')
      expect(properties.email.format).toBe('email')
    }
    expect(athleteSchema.properties).not.toHaveProperty('coachId')
  })

  it('UC-003 / EX-003 requires a non-nullable string slug on Athlete', () => {
    expect(athleteSchema.required).toContain('slug')
    expect(athleteSchema.properties.slug.type).toBe('string')
    expect(athleteSchema.properties.slug).not.toHaveProperty('nullable', true)
    expectTypeOf<RosterResponse['athletes'][number]['slug']>().toEqualTypeOf<string>()
  })

  it('describes all roster IDs as signed 32-bit integers', () => {
    const int32 = { maximum: 2147483647, minimum: -2147483648, type: 'integer' }
    expect(athleteSchema.properties).toMatchObject({ id: int32, organizationId: int32 })
    expect(coachSchema.properties.id).toMatchObject(int32)
    expect(organizationSchema.properties.id).toMatchObject(int32)
  })

  it('registers the roster schemas and GET /roster route wiring', () => {
    expect(onRoute).toHaveBeenCalledWith(
      expect.objectContaining({
        method: 'GET',
        prefixTrailingSlash: 'no-slash',
        schema: expect.objectContaining({
          querystring: expect.objectContaining(rosterQuerystringSchema),
          response: expect.objectContaining({
            200: expect.objectContaining(rosterResponseSchema)
          }),
          tags: ['roster']
        }),
        url: '/roster'
      }),
      expect.arrayContaining(
        structuredClone([coachSchema, organizationSchema, athleteSchema, rosterResponseSchema])
      )
    )
  })

  it('sets the feature header and delegates GET /roster to the service', async () => {
    const organizations = [DEFAULT_ORGANIZATION_RESPONSE]
    getRosterMock.mockResolvedValueOnce({ athletes: [], organizations })

    const response = await dummyApp.inject({
      method: 'GET',
      url: '/roster'
    })

    expect(response.headers[REQUEST_FEATURE_NAME]).toBe('powercoach.roster.feature')
    expect(services.getRoster).toHaveBeenCalledExactlyOnceWith(repository, coach, undefined)
    expect(response.statusCode).toBe(200)
    expect(response.json()).toStrictEqual<RosterResponse>({
      athletes: [],
      coach: COACH_RESPONSE,
      organizations
    })
  })
})
