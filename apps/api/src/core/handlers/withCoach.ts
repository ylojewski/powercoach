import { type FastifyRequest, type RouteGenericInterface } from 'fastify'

import { type Coach } from '@/types'

export const REQUEST_COACH = 'coach' as const

export function setRequestCoach(request: FastifyRequest, coach: Coach): void {
  request.setDecorator(REQUEST_COACH, coach)
}

export function withCoach<Route extends RouteGenericInterface, Result>(
  handler: (context: { coach: Coach; query: FastifyRequest<Route>['query'] }) => Result
) {
  return (request: FastifyRequest<Route>) =>
    handler({ coach: request.getDecorator<Coach>(REQUEST_COACH), query: request.query })
}
