import {
  COACH_RESPONSE,
  DEFAULT_ORGANIZATION_RESPONSE,
  SECONDARY_ORGANIZATION_RESPONSE,
  SETTINGS_RESPONSE
} from '@powercoach/util-fixture'

import { CoachOrganizationNotFoundError, InvalidCoachSettingsError } from '@/core/errors'
import { mockRepository } from '@/test/utils'

import { getRoster } from './getRoster'

describe('getRoster', () => {
  const repository = mockRepository()
  const coach = COACH_RESPONSE
  const organizations = [DEFAULT_ORGANIZATION_RESPONSE, SECONDARY_ORGANIZATION_RESPONSE]

  beforeEach(() => {
    vi.resetAllMocks()
    repository.findCoachSettingsByCoachId.mockResolvedValue({
      coachId: coach.id,
      ...SETTINGS_RESPONSE
    })
    repository.listOrganizationsByCoachId.mockResolvedValue(organizations)
    repository.listAthletesByCoachIdAndOrganizationId.mockResolvedValue([])
  })

  it('loads athletes for the default organization', async () => {
    await expect(getRoster(repository, coach)).resolves.toStrictEqual({
      athletes: [],
      organizations
    })
    expect(repository.findCoachSettingsByCoachId).toHaveBeenCalledExactlyOnceWith(coach.id)
    expect(repository.listOrganizationsByCoachId).toHaveBeenCalledExactlyOnceWith(coach.id)
    expect(repository.listAthletesByCoachIdAndOrganizationId).toHaveBeenCalledExactlyOnceWith({
      coachId: coach.id,
      organizationId: DEFAULT_ORGANIZATION_RESPONSE.id
    })
  })

  it('loads athletes for the requested organization', async () => {
    await getRoster(repository, coach, SECONDARY_ORGANIZATION_RESPONSE.id)
    expect(repository.listAthletesByCoachIdAndOrganizationId).toHaveBeenCalledExactlyOnceWith({
      coachId: coach.id,
      organizationId: SECONDARY_ORGANIZATION_RESPONSE.id
    })
  })

  it('reports missing coach settings', async () => {
    repository.findCoachSettingsByCoachId.mockResolvedValueOnce(null)
    await expect(getRoster(repository, coach)).rejects.toThrow(InvalidCoachSettingsError)
    expect(repository.listAthletesByCoachIdAndOrganizationId).not.toHaveBeenCalled()
  })

  it('reports inconsistent settings when the default organization is unavailable', async () => {
    repository.listOrganizationsByCoachId.mockResolvedValueOnce([SECONDARY_ORGANIZATION_RESPONSE])
    await expect(getRoster(repository, coach)).rejects.toThrow(InvalidCoachSettingsError)
    expect(repository.listAthletesByCoachIdAndOrganizationId).not.toHaveBeenCalled()
  })

  it('reports an inaccessible organization when explicitly requested', async () => {
    await expect(getRoster(repository, coach, 999)).rejects.toThrow(CoachOrganizationNotFoundError)
    expect(repository.listAthletesByCoachIdAndOrganizationId).not.toHaveBeenCalled()
  })
})
