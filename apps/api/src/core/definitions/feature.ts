import { type TSchema } from '@sinclair/typebox'
import { type FastifyInstance, type FastifyPluginAsync } from 'fastify'
import fastifyPlugin, { type PluginMetadata } from 'fastify-plugin'

import { type Repository } from '@/types'

import { REQUEST_FEATURE_NAME } from '../constants'
import { type PluginDefinition, registerPlugin } from './plugin'
import { type FeatureScope, featurePath, getFeatureScope, scopeKey } from './scope'

export interface FeatureOptions {
  repository: Repository
}

export interface FeatureDefinition {
  namespace: string
  description?: string
  decorators?: PluginMetadata['decorators']
  schemas?: readonly TSchema[]
  plugins?: readonly PluginDefinition<FeatureOptions>[]
  children?: readonly FeatureDefinition[]
  setup?: (app: FastifyInstance, options: FeatureOptions) => Promise<void> | void
}

declare module 'fastify' {
  interface RegisterOptions {
    powercoachFeature?: FeatureDefinition
  }
}

export function defineFeature(feature: FeatureDefinition): FeatureDefinition {
  return feature
}

function installFeatureHooks(app: FastifyInstance) {
  app.addHook('onRequest', async function (_request, reply) {
    reply.header(REQUEST_FEATURE_NAME, this.getDecorator<FeatureScope>(scopeKey).name)
  })
  app.addHook('onRoute', function (route) {
    const { namespace } = this.getDecorator<FeatureScope>(scopeKey)
    route.schema = { ...route.schema, tags: [namespace] }
  })
}

export async function registerFeature(
  app: FastifyInstance,
  feature: FeatureDefinition,
  options: FeatureOptions
): Promise<void> {
  const parent = getFeatureScope(app)
  const path = featurePath(parent, feature.namespace)
  const name = `${path}.feature`
  const setup: FastifyPluginAsync<FeatureOptions> = async (instance) => {
    instance.decorate(scopeKey, { name, namespace: feature.namespace, path } satisfies FeatureScope)
    if (!parent) installFeatureHooks(instance)

    for (const schema of feature.schemas ?? []) {
      instance.addSchema(schema)
    }
    for (const plugin of feature.plugins ?? []) {
      await registerPlugin(instance, plugin, options)
    }
    await feature.setup?.(instance, options)
    for (const child of feature.children ?? []) {
      await registerFeature(instance, child, options)
    }
  }

  await app.register(
    fastifyPlugin(setup, { decorators: feature.decorators, encapsulate: true, name }),
    { ...options, powercoachFeature: feature, prefix: `/${feature.namespace}` }
  )
}
