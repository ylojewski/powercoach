import { type FastifyInstance } from 'fastify'

import { withCoach } from '@/core'
import { type Repository } from '@/types'

import {
  type RosterQuerystring,
  type RosterResponse,
  rosterQuerystringSchema,
  rosterResponseSchema
} from '../schemas'
import { getRoster } from '../services'
import { parseOrganizationId } from '../utils'

export function registerRosterRoutes(app: FastifyInstance, repository: Repository) {
  app.route<{ Querystring: RosterQuerystring; Reply: RosterResponse }>({
    handler: withCoach(async ({ coach, query }) => {
      const { athletes, organizations } = await getRoster(
        repository,
        coach,
        parseOrganizationId(query)
      )

      return {
        athletes: athletes.map(({ email, firstName, id, lastName, organizationId, slug }) => ({
          email,
          firstName,
          id,
          lastName,
          organizationId,
          slug
        })),
        coach: {
          email: coach.email,
          firstName: coach.firstName,
          id: coach.id,
          lastName: coach.lastName
        },
        organizations
      }
    }),
    method: 'GET',
    prefixTrailingSlash: 'no-slash',
    schema: {
      querystring: rosterQuerystringSchema,
      response: { 200: rosterResponseSchema }
    },
    url: '/'
  })
}
