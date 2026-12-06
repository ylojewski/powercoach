import { type FastifyPluginAsync } from 'fastify'

import { type Repository } from '@/types'

import { coachPlugin } from './coach.plugin'
import { rosterFeature, settingsFeature } from './features'

export const coachFeature: FastifyPluginAsync<{ repository: Repository }> = async (
  app,
  { repository }
) => {
  await app.register(coachPlugin, { repository })
  await app.register(rosterFeature, { prefix: '/roster', repository })
  await app.register(settingsFeature, { prefix: '/settings', repository })
}
