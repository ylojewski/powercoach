import { COACH_RESPONSE, COACH_ROW, SETTINGS_RESPONSE } from '@powercoach/util-fixture'
import { type FastifyInstance } from 'fastify'
import { type MockedFunction } from 'vitest'

import { REQUEST_COACH, REQUEST_FEATURE_NAME } from '@/core'
import { buildDummyApp, mockRepository } from '@/test/utils'

import { SETTINGS_FEATURE_NAME, SETTINGS_FEATURE_TAG, settingsFeature } from './feature'
import { type SettingsResponse, settingsResponseSchema } from './schemas'
import * as service from './service'

describe('settingsFeature', () => {
  const repository = mockRepository()

  it('exposes a custom name and tags', () => {
    expect(SETTINGS_FEATURE_NAME).toBe('powercoach.settings.feature')
    expect(SETTINGS_FEATURE_TAG).toBe('settings')
  })

  describe('runtime wiring', () => {
    const coach = { ...COACH_ROW, id: COACH_RESPONSE.id }
    let dummyApp: FastifyInstance
    let getCoachSettingsMock: MockedFunction<typeof service.getCoachSettings>

    beforeAll(async () => {
      getCoachSettingsMock = vi.spyOn(service, 'getCoachSettings')
      dummyApp = await buildDummyApp({
        ready: false,
        spies: ['addSchema', 'route']
      })
      dummyApp.decorateRequest(REQUEST_COACH, { getter: () => coach })
      await dummyApp.register(settingsFeature, { repository })
      await dummyApp.ready()
    })

    afterAll(async () => {
      vi.resetAllMocks()
      await dummyApp.close()
    })

    it('registers the SettingsResponse schema and GET / route wiring', () => {
      expect(dummyApp.addSchema).toHaveBeenCalledOnce()
      expect(dummyApp.addSchema).toHaveBeenCalledWith(
        expect.objectContaining(settingsResponseSchema)
      )
      expect(dummyApp.route).toHaveBeenCalledTimes(1)
      expect(dummyApp.route).toHaveBeenCalledWith(
        expect.objectContaining({
          method: 'GET',
          prefixTrailingSlash: 'no-slash',
          schema: expect.objectContaining({
            response: expect.objectContaining({
              200: expect.objectContaining(settingsResponseSchema)
            }),
            tags: [SETTINGS_FEATURE_TAG]
          }),
          url: '/'
        })
      )
    })

    it('sets the feature header and delegates GET / to the service', async () => {
      const settingsResponse: SettingsResponse = { ...SETTINGS_RESPONSE }
      getCoachSettingsMock.mockResolvedValueOnce(settingsResponse)

      const response = await dummyApp.inject({
        method: 'GET',
        url: '/'
      })

      expect(response.headers[REQUEST_FEATURE_NAME]).toBe(SETTINGS_FEATURE_NAME)
      expect(service.getCoachSettings).toHaveBeenCalledExactlyOnceWith(repository, coach)
      expect(response.statusCode).toBe(200)
      expect(response.json()).toStrictEqual(settingsResponse)
    })
  })
})
