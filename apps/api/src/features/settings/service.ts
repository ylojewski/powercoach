import { type RouteHandlerMethod } from 'fastify'

import { InvalidCoachSettingsError } from '@/core/errors'

import { type SettingsResponse } from './schemas'

export const getCurrentSettings: RouteHandlerMethod = async (
  request
): Promise<SettingsResponse> => {
  const settings = await request.server.db.coach.findCoachSettingsByCoachId(request.coach.id)

  if (!settings) {
    throw new InvalidCoachSettingsError(request.coach.email)
  }

  return {
    defaultOrganizationId: settings.defaultOrganizationId
  }
}
