import { COACH_EMAIL } from '@powercoach/util-fixture'
import { type FastifyInstance } from 'fastify'
import { type MockedFunction } from 'vitest'

import { REQUEST_FEATURE_NAME } from '@/core'
import { buildDummyApp } from '@/test/utils'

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
  it('exposes a custom name and tags', () => {
    expect(ROSTER_FEATURE_NAME).toBe('powercoach.roster.feature')
    expect(ROSTER_FEATURE_TAG).toBe('roster')
  })

  describe('runtime wiring', () => {
    let dummyApp: FastifyInstance
    let getCurrentRosterMock: MockedFunction<typeof service.getCurrentRoster>

    beforeAll(async () => {
      getCurrentRosterMock = vi.spyOn(service, 'getCurrentRoster')
      dummyApp = await buildDummyApp({
        plugins: [rosterFeature],
        spies: ['addSchema', 'route']
      })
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
            operationId: 'getCurrentRoster',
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
      const rosterResponse = { coach: { email: COACH_EMAIL } } as RosterResponse

      getCurrentRosterMock.mockResolvedValueOnce(rosterResponse)

      const response = await dummyApp.inject({
        method: 'GET',
        url: '/'
      })

      expect(response.headers[REQUEST_FEATURE_NAME]).toBe(ROSTER_FEATURE_NAME)
      expect(service.getCurrentRoster).toHaveBeenCalledTimes(1)
    })
  })
})
