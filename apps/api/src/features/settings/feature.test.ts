import { SETTINGS_RESPONSE } from '@powercoach/util-fixture'
import { type FastifyInstance } from 'fastify'
import { type MockedFunction } from 'vitest'

import { REQUEST_FEATURE_NAME } from '@/core'
import { buildDummyApp } from '@/test/utils'

import { SETTINGS_FEATURE_NAME, SETTINGS_FEATURE_TAG, settingsFeature } from './feature'
import { type SettingsResponse, settingsResponseSchema } from './schemas'
import * as service from './service'

describe('settingsFeature', () => {
  it('exposes a custom name and tags', () => {
    expect(SETTINGS_FEATURE_NAME).toBe('powercoach.settings.feature')
    expect(SETTINGS_FEATURE_TAG).toBe('settings')
  })

  describe('runtime wiring', () => {
    let dummyApp: FastifyInstance
    let getCurrentSettingsMock: MockedFunction<typeof service.getCurrentSettings>

    beforeAll(async () => {
      getCurrentSettingsMock = vi.spyOn(service, 'getCurrentSettings')
      dummyApp = await buildDummyApp({
        plugins: [settingsFeature],
        spies: ['addSchema', 'route']
      })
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
            operationId: 'getCurrentSettings',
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

      getCurrentSettingsMock.mockResolvedValueOnce(settingsResponse)

      const response = await dummyApp.inject({
        method: 'GET',
        url: '/'
      })

      expect(response.headers[REQUEST_FEATURE_NAME]).toBe(SETTINGS_FEATURE_NAME)
      expect(service.getCurrentSettings).toHaveBeenCalledTimes(1)
    })
  })
})
