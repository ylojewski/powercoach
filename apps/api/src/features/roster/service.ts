import { type FastifyRequest, type RouteGenericInterface } from 'fastify'

import { InvalidCoachSettingsError } from '@/core/errors'

import { parseOrganizationId, type RosterQuerystring, type RosterResponse } from './schemas'

interface GetCurrentRosterRoute extends RouteGenericInterface {
  Querystring: RosterQuerystring
}

export const getCurrentRoster = async (
  request: FastifyRequest<GetCurrentRosterRoute>
): Promise<RosterResponse> => {
  const { db } = request.server
  const [rosterSettings, rosterOrganizations] = await Promise.all([
    db.coach.findCoachSettingsByCoachId(request.coach.id),
    db.roster.findCoachOrganizationsByCoachId(request.coach.id)
  ])

  if (!rosterSettings) {
    throw new InvalidCoachSettingsError(request.coach.email)
  }

  const requestedOrganizationId = parseOrganizationId(request.query)
  const { defaultOrganizationId } = rosterSettings
  const requestedOrganization = rosterOrganizations.find(({ id }) => id === requestedOrganizationId)
  const defaultOrganization = rosterOrganizations.find(({ id }) => id === defaultOrganizationId)

  if (requestedOrganizationId !== undefined && !requestedOrganization) {
    throw request.server.httpErrors.notFound(
      `Organization "${requestedOrganizationId}" not found for coach "${request.coach.email}"`
    )
  }

  if (requestedOrganizationId === undefined && !defaultOrganization) {
    throw new InvalidCoachSettingsError(request.coach.email)
  }

  const rosterAthletes = await db.roster.findAthletesByCoachIdAndOrganizationId(
    request.coach.id,
    requestedOrganizationId ?? defaultOrganizationId
  )

  return {
    athletes: rosterAthletes,
    coach: request.coach,
    organizations: rosterOrganizations
  }
}
