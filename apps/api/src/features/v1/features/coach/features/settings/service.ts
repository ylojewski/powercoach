import { InvalidCoachSettingsError } from '@/core/errors'
import { type Coach, type Repository } from '@/types'

export async function getCoachSettings(repository: Repository, coach: Pick<Coach, 'id' | 'email'>) {
  const row = await repository.findCoachSettingsByCoachId(coach.id)

  if (!row) {
    throw new InvalidCoachSettingsError(coach.email)
  }

  return { defaultOrganizationId: row.defaultOrganizationId }
}
