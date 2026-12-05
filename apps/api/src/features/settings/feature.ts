import { type FastifyPluginAsync } from 'fastify'
import fastifyPlugin from 'fastify-plugin'

import { REQUEST_FEATURE_NAME } from '@/core'

import { registerSettingsRoutes } from './routes'
import { settingsResponseSchema } from './schemas'

export const SETTINGS_FEATURE_NAME = 'powercoach.settings.feature' as const
export const SETTINGS_FEATURE_TAG = 'settings' as const

export const settingsFeatureCore: FastifyPluginAsync = async (app) => {
  app.addSchema(settingsResponseSchema)
  app.addHook('onRequest', async (_, reply) => {
    reply.header(REQUEST_FEATURE_NAME, SETTINGS_FEATURE_NAME)
  })
  registerSettingsRoutes(app, SETTINGS_FEATURE_TAG)
}

export const settingsFeature = fastifyPlugin(settingsFeatureCore, {
  encapsulate: true,
  name: SETTINGS_FEATURE_NAME
})
