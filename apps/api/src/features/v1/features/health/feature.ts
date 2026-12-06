import { type FastifyPluginAsync } from 'fastify'
import fastifyPlugin from 'fastify-plugin'

import { REQUEST_FEATURE_NAME } from '@/core'
import { type Repository } from '@/types'

import { registerHealthRoutes } from './routes'
import { healthResponseSchema } from './schemas'

export const HEALTH_FEATURE_NAME = 'powercoach.health.feature' as const
export const HEALTH_FEATURE_TAG = 'health' as const

export const healthFeatureCore: FastifyPluginAsync<{ repository: Repository }> = async (
  app,
  { repository }
) => {
  app.addSchema(healthResponseSchema)
  app.addHook('onRequest', async (_, reply) => {
    reply.header(REQUEST_FEATURE_NAME, HEALTH_FEATURE_NAME)
  })
  registerHealthRoutes(app, HEALTH_FEATURE_TAG, repository)
}

export const healthFeature = fastifyPlugin(healthFeatureCore, {
  encapsulate: true,
  name: HEALTH_FEATURE_NAME
})
