import swagger from '@fastify/swagger'
import { type FastifyPluginAsync } from 'fastify'
import fastifyPlugin from 'fastify-plugin'

import {
  EXERCISES_FEATURE_TAG,
  HEALTH_FEATURE_TAG,
  REFERENCES_FEATURE_TAG,
  ROSTER_FEATURE_TAG,
  SETTINGS_FEATURE_TAG
} from '@/features'

const version = process.env.npm_package_version

if (!version) {
  throw new Error('Missing process.env.npm_package_version')
}

export const SWAGGER_PLUGIN_NAME = 'powercoach.swagger.plugin' as const

export const swaggerPluginCore: FastifyPluginAsync = async (app) => {
  await app.register(swagger, {
    openapi: {
      info: {
        title: 'Powercoach API',
        version
      },
      tags: [
        { description: 'Exercise catalog endpoints', name: EXERCISES_FEATURE_TAG },
        { description: 'Reference data endpoints', name: REFERENCES_FEATURE_TAG },
        { description: 'Roster endpoints', name: ROSTER_FEATURE_TAG },
        { description: 'Coach settings endpoints', name: SETTINGS_FEATURE_TAG },
        { description: 'Application health endpoints', name: HEALTH_FEATURE_TAG }
      ]
    }
  })
}

export const swaggerPlugin = fastifyPlugin(swaggerPluginCore, {
  name: SWAGGER_PLUGIN_NAME
})
