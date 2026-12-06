import { type FastifyPluginAsync } from 'fastify'
import fastifyPlugin from 'fastify-plugin'

import { REQUEST_FEATURE_NAME } from '@/core'
import { type Repository } from '@/types'

import { registerExercisesRoutes } from './routes'
import { exerciseSchemas } from './schemas'

export const EXERCISES_FEATURE_NAME = 'powercoach.exercises.feature' as const
export const EXERCISES_FEATURE_TAG = 'exercises' as const

export const exercisesFeatureCore: FastifyPluginAsync<{ repository: Repository }> = async (
  app,
  { repository }
) => {
  exerciseSchemas.forEach((schema) => {
    app.addSchema(schema)
  })
  app.addHook('onRequest', async (_, reply) => {
    reply.header(REQUEST_FEATURE_NAME, EXERCISES_FEATURE_NAME)
  })
  registerExercisesRoutes(app, EXERCISES_FEATURE_TAG, repository)
}

export const exercisesFeature = fastifyPlugin(exercisesFeatureCore, {
  encapsulate: true,
  name: EXERCISES_FEATURE_NAME
})
