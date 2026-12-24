import { CoachOrganizationNotFoundError, InvalidCoachSettingsError } from '@/core/errors'
import { type Coach, type Repository } from '@/types'

export async function getRoster(
  repository: Repository,
  coach: Pick<Coach, 'id' | 'email'>,
  requestedOrganizationId?: number
) {
  const [settings, organizations] = await Promise.all([
    repository.findCoachSettingsByCoachId(coach.id),
    repository.listOrganizationsByCoachId(coach.id)
  ])

  if (!settings) throw new InvalidCoachSettingsError(coach.email)

  const organizationId = requestedOrganizationId ?? settings.defaultOrganizationId
  if (!organizations.some(({ id }) => id === organizationId)) {
    if (requestedOrganizationId === undefined) {
      throw new InvalidCoachSettingsError(coach.email)
    }
    throw new CoachOrganizationNotFoundError(organizationId, coach.email)
  }

  const athletes = await repository.listAthletesByCoachIdAndOrganizationId({
    coachId: coach.id,
    organizationId
  })
  return { athletes, organizations }
}
