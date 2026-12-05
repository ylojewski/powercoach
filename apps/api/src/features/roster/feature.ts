import { type FastifyPluginAsync } from 'fastify'
import fastifyPlugin from 'fastify-plugin'

import { REQUEST_FEATURE_NAME } from '@/core'

import { registerRosterRoutes } from './routes'
import { athleteSchema, coachSchema, organizationSchema, rosterResponseSchema } from './schemas'

export const ROSTER_FEATURE_NAME = 'powercoach.roster.feature' as const
export const ROSTER_FEATURE_TAG = 'roster' as const

export const rosterFeatureCore: FastifyPluginAsync = async (app) => {
  app.addSchema(coachSchema)
  app.addSchema(organizationSchema)
  app.addSchema(athleteSchema)
  app.addSchema(rosterResponseSchema)
  app.addHook('onRequest', async (_, reply) => {
    reply.header(REQUEST_FEATURE_NAME, ROSTER_FEATURE_NAME)
  })
  registerRosterRoutes(app, ROSTER_FEATURE_TAG)
}

export const rosterFeature = fastifyPlugin(rosterFeatureCore, {
  encapsulate: true,
  name: ROSTER_FEATURE_NAME
})
