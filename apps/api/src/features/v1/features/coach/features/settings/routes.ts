import { type FastifyInstance } from 'fastify'

import { withCoach } from '@/core'
import { type Repository } from '@/types'

import { type SettingsResponse, settingsResponseSchema } from './schemas'
import { getCoachSettings } from './service'

export function registerSettingsRoutes(app: FastifyInstance, tag: string, repository: Repository) {
  app.route<{ Reply: SettingsResponse }>({
    handler: withCoach(({ coach }) => getCoachSettings(repository, coach)),
    method: 'GET',
    prefixTrailingSlash: 'no-slash',
    schema: {
      response: { 200: settingsResponseSchema },
      tags: [tag]
    },
    url: '/'
  })
}
