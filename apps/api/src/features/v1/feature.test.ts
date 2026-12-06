import { COACH_ROW, COACH_ID, SETTINGS_RESPONSE } from '@powercoach/util-fixture'

import { REQUEST_COACH } from '@/core'
import { buildDummyApp, mockRepository } from '@/test/utils'

import { v1 } from './feature'
import { rosterFeature, settingsFeature } from './features'

describe('v1 coach context', () => {
  it.each([
    { feature: rosterFeature, name: 'roster' },
    { feature: settingsFeature, name: 'settings' }
  ])('requires the coach request decorator to mount $name', async ({ feature }) => {
    const app = await buildDummyApp({ ready: false })
    try {
      app.register(feature, { repository: mockRepository() })
      await expect(app.ready()).rejects.toMatchObject({
        code: 'FST_ERR_PLUGIN_NOT_PRESENT_IN_INSTANCE',
        message: expect.stringContaining(`The decorator '${REQUEST_COACH}'`)
      })
    } finally {
      await app.close()
    }
  })

  it('only looks up the coach when handling a coach route', async ({ onTestFinished }) => {
    const repository = mockRepository()
    const app = await buildDummyApp({ ready: false })
    onTestFinished(() => app.close())
    await app.register(v1, { prefix: '/v1', repository })
    await app.ready()

    expect(repository.findCoachByEmail).not.toHaveBeenCalled()
    repository.isDatabaseOk.mockResolvedValue(true)
    expect((await app.inject('/v1/health')).statusCode).toBe(200)
    expect(repository.findCoachByEmail).not.toHaveBeenCalled()

    repository.findCoachByEmail.mockResolvedValue({ ...COACH_ROW, id: COACH_ID })
    repository.findCoachSettingsByCoachId.mockResolvedValue({
      ...SETTINGS_RESPONSE,
      coachId: COACH_ID
    })
    expect((await app.inject('/v1/coach/settings')).statusCode).toBe(200)
    expect(repository.findCoachByEmail).toHaveBeenCalledExactlyOnceWith(COACH_ROW.email)

    repository.findCoachByEmail.mockResolvedValue(null)
    expect((await app.inject('/v1/coach/roster')).statusCode).toBe(500)
    expect(repository.findCoachByEmail).toHaveBeenCalledTimes(2)
    expect(repository.listOrganizationsByCoachId).not.toHaveBeenCalled()
  })
})
