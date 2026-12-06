import { type FastifyPluginAsync } from 'fastify'
import fastifyPlugin from 'fastify-plugin'

import { REQUEST_COACH, REQUEST_FEATURE_NAME } from '@/core'
import { type Repository } from '@/types'

import { registerRosterRoutes } from './routes'
import { athleteSchema, coachSchema, organizationSchema, rosterResponseSchema } from './schemas'

export const ROSTER_FEATURE_NAME = 'powercoach.roster.feature' as const
export const ROSTER_FEATURE_TAG = 'roster' as const

export const rosterFeatureCore: FastifyPluginAsync<{
  repository: Repository
}> = async (app, { repository }) => {
  app.addSchema(coachSchema)
  app.addSchema(organizationSchema)
  app.addSchema(athleteSchema)
  app.addSchema(rosterResponseSchema)
  app.addHook('onRequest', async (_, reply) => {
    reply.header(REQUEST_FEATURE_NAME, ROSTER_FEATURE_NAME)
  })
  registerRosterRoutes(app, ROSTER_FEATURE_TAG, repository)
}

export const rosterFeature = fastifyPlugin(rosterFeatureCore, {
  decorators: { request: [REQUEST_COACH] },
  encapsulate: true,
  name: ROSTER_FEATURE_NAME
})
