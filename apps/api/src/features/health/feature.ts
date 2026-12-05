import { type FastifyPluginAsync } from 'fastify'
import fastifyPlugin from 'fastify-plugin'

import { REQUEST_FEATURE_NAME } from '@/core'

import { registerHealthRoutes } from './routes'
import { healthResponseSchema } from './schemas'

export const HEALTH_FEATURE_NAME = 'powercoach.health.feature' as const
export const HEALTH_FEATURE_TAG = 'health' as const

export const healthFeatureCore: FastifyPluginAsync = async (app) => {
  app.addSchema(healthResponseSchema)
  app.addHook('onRequest', async (_, reply) => {
    reply.header(REQUEST_FEATURE_NAME, HEALTH_FEATURE_NAME)
  })
  registerHealthRoutes(app, HEALTH_FEATURE_TAG)
}

export const healthFeature = fastifyPlugin(healthFeatureCore, {
  encapsulate: true,
  name: HEALTH_FEATURE_NAME
})
