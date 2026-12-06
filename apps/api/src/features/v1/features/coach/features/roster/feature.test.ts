import { COACH_RESPONSE, COACH_ROW, DEFAULT_ORGANIZATION_RESPONSE } from '@powercoach/util-fixture'
import { type FastifyInstance } from 'fastify'
import { type MockedFunction } from 'vitest'

import { REQUEST_COACH, REQUEST_FEATURE_NAME } from '@/core'
import { buildDummyApp, mockRepository } from '@/test/utils'

import { ROSTER_FEATURE_NAME, ROSTER_FEATURE_TAG, rosterFeature } from './feature'
import {
  athleteSchema,
  coachSchema,
  organizationSchema,
  type RosterResponse,
  rosterQuerystringSchema,
  rosterResponseSchema
} from './schemas'
import * as service from './service'

describe('rosterFeature', () => {
  const repository = mockRepository()

  it('exposes a custom name and tags', () => {
    expect(ROSTER_FEATURE_NAME).toBe('powercoach.roster.feature')
    expect(ROSTER_FEATURE_TAG).toBe('roster')
  })

  describe('runtime wiring', () => {
    const coach = { ...COACH_ROW, id: COACH_RESPONSE.id }
    let dummyApp: FastifyInstance
    let getRosterMock: MockedFunction<typeof service.getRoster>

    beforeAll(async () => {
      getRosterMock = vi.spyOn(service, 'getRoster')
      dummyApp = await buildDummyApp({
        ready: false,
        spies: ['addSchema', 'route']
      })
      dummyApp.decorateRequest(REQUEST_COACH, { getter: () => coach })
      await dummyApp.register(rosterFeature, { repository })
      await dummyApp.ready()
    })

    afterAll(async () => {
      vi.resetAllMocks()
      await dummyApp.close()
    })

    it('registers the roster schemas and GET / route wiring', () => {
      expect(dummyApp.addSchema).toHaveBeenCalledTimes(4)
      expect(dummyApp.addSchema).toHaveBeenCalledWith(expect.objectContaining(coachSchema))
      expect(dummyApp.addSchema).toHaveBeenCalledWith(expect.objectContaining(organizationSchema))
      expect(dummyApp.addSchema).toHaveBeenCalledWith(expect.objectContaining(athleteSchema))
      expect(dummyApp.addSchema).toHaveBeenCalledWith(expect.objectContaining(rosterResponseSchema))
      expect(dummyApp.route).toHaveBeenCalledTimes(1)
      expect(dummyApp.route).toHaveBeenCalledWith(
        expect.objectContaining({
          method: 'GET',
          prefixTrailingSlash: 'no-slash',
          schema: expect.objectContaining({
            querystring: expect.objectContaining(rosterQuerystringSchema),
            response: expect.objectContaining({
              200: expect.objectContaining(rosterResponseSchema)
            }),
            tags: [ROSTER_FEATURE_TAG]
          }),
          url: '/'
        })
      )
    })

    it('sets the feature header and delegates GET / to the service', async () => {
      const organizations = [DEFAULT_ORGANIZATION_RESPONSE]
      getRosterMock.mockResolvedValueOnce({ athletes: [], organizations })

      const response = await dummyApp.inject({
        method: 'GET',
        url: '/'
      })

      expect(response.headers[REQUEST_FEATURE_NAME]).toBe(ROSTER_FEATURE_NAME)
      expect(service.getRoster).toHaveBeenCalledExactlyOnceWith(repository, coach, undefined)
      expect(response.statusCode).toBe(200)
      expect(response.json()).toStrictEqual<RosterResponse>({
        athletes: [],
        coach: COACH_RESPONSE,
        organizations
      })
    })
  })
})
