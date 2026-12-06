import { type FastifyPluginAsync } from 'fastify'

import { exerciseSchema } from '@/core/schemas'
import { type Repository } from '@/types'

import { coachFeature, exercisesFeature, healthFeature, referencesFeature } from './features'

export const v1: FastifyPluginAsync<{ repository: Repository }> = async (app, { repository }) => {
  app.addSchema(exerciseSchema)
  await app.register(exercisesFeature, { prefix: '/exercises', repository })
  await app.register(referencesFeature, { prefix: '/references', repository })
  await app.register(coachFeature, { prefix: '/coach', repository })
  await app.register(healthFeature, { prefix: '/health', repository })
}
