import { type FastifyPluginAsync } from 'fastify'
import fastifyPlugin from 'fastify-plugin'

import { REQUEST_COACH, REQUEST_FEATURE_NAME } from '@/core'
import { type Repository } from '@/types'

import { registerSettingsRoutes } from './routes'
import { settingsResponseSchema } from './schemas'

export const SETTINGS_FEATURE_NAME = 'powercoach.settings.feature' as const
export const SETTINGS_FEATURE_TAG = 'settings' as const

export const settingsFeatureCore: FastifyPluginAsync<{
  repository: Repository
}> = async (app, { repository }) => {
  app.addSchema(settingsResponseSchema)
  app.addHook('onRequest', async (_, reply) => {
    reply.header(REQUEST_FEATURE_NAME, SETTINGS_FEATURE_NAME)
  })
  registerSettingsRoutes(app, SETTINGS_FEATURE_TAG, repository)
}

export const settingsFeature = fastifyPlugin(settingsFeatureCore, {
  decorators: { request: [REQUEST_COACH] },
  encapsulate: true,
  name: SETTINGS_FEATURE_NAME
})
