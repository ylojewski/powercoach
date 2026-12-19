import { COACH_RESPONSE, COACH_ROW, SETTINGS_RESPONSE } from '@powercoach/util-fixture'
import { type FastifyInstance } from 'fastify'
import { type MockedFunction } from 'vitest'

import { registerFeature, REQUEST_COACH, REQUEST_FEATURE_NAME } from '@/core'
import { buildDummyApp, mockRepository } from '@/test/utils'

import { settingsFeature } from './feature'
import { type SettingsResponse, settingsResponseSchema } from './schemas'
import * as service from './service'

describe('settingsFeature', () => {
  const repository = mockRepository()
  const coach = { ...COACH_ROW, id: COACH_RESPONSE.id }
  const onRoute = vi.fn()
  let dummyApp: FastifyInstance
  let getCoachSettingsMock: MockedFunction<typeof service.getCoachSettings>

  beforeAll(async () => {
    getCoachSettingsMock = vi.spyOn(service, 'getCoachSettings')
    dummyApp = await buildDummyApp({ onRoute, ready: false })
    dummyApp.decorateRequest(REQUEST_COACH, { getter: () => coach })
    await registerFeature(dummyApp, settingsFeature, { repository })
    await dummyApp.ready()
  })

  afterAll(async () => {
    vi.resetAllMocks()
    await dummyApp.close()
  })

  it('exposes only the default organization ID as a signed 32-bit integer', () => {
    const { properties } = settingsResponseSchema
    expect(Object.keys(properties)).toEqual(['defaultOrganizationId'])
    expect(properties.defaultOrganizationId).toMatchObject({
      maximum: 2147483647,
      minimum: -2147483648,
      type: 'integer'
    })
  })

  it('registers the SettingsResponse schema and GET /settings route wiring', () => {
    expect(onRoute).toHaveBeenCalledWith(
      expect.objectContaining({
        method: 'GET',
        prefixTrailingSlash: 'no-slash',
        schema: expect.objectContaining({
          response: expect.objectContaining({
            200: expect.objectContaining(settingsResponseSchema)
          }),
          tags: ['settings']
        }),
        url: '/settings'
      }),
      expect.arrayContaining(structuredClone([settingsResponseSchema]))
    )
  })

  it('sets the feature header and delegates GET /settings to the service', async () => {
    const settingsResponse: SettingsResponse = { ...SETTINGS_RESPONSE }
    getCoachSettingsMock.mockResolvedValueOnce(settingsResponse)

    const response = await dummyApp.inject({
      method: 'GET',
      url: '/settings'
    })

    expect(response.headers[REQUEST_FEATURE_NAME]).toBe('powercoach.settings.feature')
    expect(service.getCoachSettings).toHaveBeenCalledExactlyOnceWith(repository, coach)
    expect(response.statusCode).toBe(200)
    expect(response.json()).toStrictEqual(settingsResponse)
  })
})
