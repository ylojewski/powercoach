import { type FastifyPluginAsync } from 'fastify'
import fastifyPlugin from 'fastify-plugin'

import { REQUEST_FEATURE_NAME } from '@/core'
import { type Repository } from '@/types'

import { registerReferencesRoutes } from './routes'
import { referenceSchemas } from './schemas'

export const REFERENCES_FEATURE_NAME = 'powercoach.references.feature' as const
export const REFERENCES_FEATURE_TAG = 'references' as const

export const referencesFeatureCore: FastifyPluginAsync<{
  repository: Repository
}> = async (app, { repository }) => {
  referenceSchemas.forEach((schema) => {
    app.addSchema(schema)
  })
  app.addHook('onRequest', async (_, reply) => {
    reply.header(REQUEST_FEATURE_NAME, REFERENCES_FEATURE_NAME)
  })
  registerReferencesRoutes(app, REFERENCES_FEATURE_TAG, repository)
}

export const referencesFeature = fastifyPlugin(referencesFeatureCore, {
  encapsulate: true,
  name: REFERENCES_FEATURE_NAME
})
