import { type RouteHandlerMethod } from 'fastify'

import { type HealthResponse } from './schemas'

export const getHealthStatus: RouteHandlerMethod = async (request): Promise<HealthResponse> => {
  return {
    database: await request.server.db.health.isDatabaseOk(),
    live: true,
    ready: true,
    uptime: process.uptime()
  }
}
