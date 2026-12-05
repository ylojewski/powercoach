import { type RouteHandlerMethod } from 'fastify'

import { type ReferencesResponse } from './schemas'

export const getReferences: RouteHandlerMethod = async (request): Promise<ReferencesResponse> => {
  return request.server.db.references.findReferences()
}
