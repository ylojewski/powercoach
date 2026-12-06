import { type FastifyInstance } from 'fastify'

export interface FeatureScope {
  path: string
  name: string
  namespace: string
}

export const scopeKey = Symbol('feature scope')

export function getFeatureScope(app: FastifyInstance): FeatureScope | undefined {
  return app.hasDecorator(scopeKey) ? app.getDecorator<FeatureScope>(scopeKey) : undefined
}

export function featurePath(parent: FeatureScope | undefined, namespace: string): string {
  return `${parent?.path ?? 'powercoach'}.${namespace}`
}
