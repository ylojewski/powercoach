import { type FastifyInstance } from 'fastify'

import { type Repository } from '@/types'

import { type ReferencesResponse, referencesResponseSchema } from './schemas'
import { getReferences } from './service'

export function registerReferencesRoutes(app: FastifyInstance, repository: Repository) {
  app.route<{ Reply: ReferencesResponse }>({
    handler: () => getReferences(repository),
    method: 'GET',
    schema: {
      response: { 200: referencesResponseSchema }
    },
    url: '/'
  })
}
