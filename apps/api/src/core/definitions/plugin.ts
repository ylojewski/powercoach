import { type FastifyInstance, type FastifyPluginAsync, type FastifyPluginOptions } from 'fastify'
import fastifyPlugin, { type PluginMetadata } from 'fastify-plugin'

import { featurePath, getFeatureScope } from './scope'

export interface PluginDefinition<Options extends FastifyPluginOptions = Record<never, never>> {
  namespace: string
  decorators?: PluginMetadata['decorators']
  setup: (app: FastifyInstance, options: Options) => Promise<void> | void
}

export function definePlugin<Options extends FastifyPluginOptions = Record<never, never>>(
  plugin: PluginDefinition<Options>
): PluginDefinition<Options> {
  return plugin
}

export async function registerPlugin<Options extends FastifyPluginOptions>(
  app: FastifyInstance,
  definition: PluginDefinition<Options>,
  options: NoInfer<Options>
): Promise<void> {
  const name = `${featurePath(getFeatureScope(app), definition.namespace)}.plugin`
  const setup: FastifyPluginAsync<Options> = async (instance, pluginOptions) => {
    await definition.setup(instance, pluginOptions)
  }
  await app.register(fastifyPlugin(setup, { decorators: definition.decorators, name }), options)
}
