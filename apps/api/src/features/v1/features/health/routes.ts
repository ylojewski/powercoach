import { type FastifyInstance } from 'fastify'

import { type Repository } from '@/types'

import { type HealthResponse, healthResponseSchema } from './schemas'
import { getHealthStatus } from './service'

export function registerHealthRoutes(app: FastifyInstance, tag: string, repository: Repository) {
  app.route<{ Reply: HealthResponse }>({
    handler: () => getHealthStatus(repository),
    method: 'GET',
    schema: {
      response: { 200: healthResponseSchema },
      tags: [tag]
    },
    url: '/'
  })
}
