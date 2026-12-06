import { COACH_RESPONSE, SETTINGS_RESPONSE } from '@powercoach/util-fixture'

import { InvalidCoachSettingsError } from '@/core/errors'
import { mockRepository } from '@/test/utils'

import { getCoachSettings } from './service'

describe('getCoachSettings', () => {
  const repository = mockRepository()

  beforeEach(() => {
    vi.resetAllMocks()
  })

  it('returns the default organization for the given coach', async () => {
    repository.findCoachSettingsByCoachId.mockResolvedValue({
      ...SETTINGS_RESPONSE,
      coachId: COACH_RESPONSE.id
    })

    await expect(getCoachSettings(repository, COACH_RESPONSE)).resolves.toStrictEqual(
      SETTINGS_RESPONSE
    )
    expect(repository.findCoachSettingsByCoachId).toHaveBeenCalledExactlyOnceWith(COACH_RESPONSE.id)
  })

  it('reports missing settings', async () => {
    repository.findCoachSettingsByCoachId.mockResolvedValue(null)
    await expect(getCoachSettings(repository, COACH_RESPONSE)).rejects.toThrow(
      InvalidCoachSettingsError
    )
  })
})
