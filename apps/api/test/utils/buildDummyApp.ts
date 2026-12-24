import { NodeEnv } from '@powercoach/util-env'
import Fastify, { type FastifyInstance, type RouteOptions } from 'fastify'

import { type Env, type PluginDefinition, registerPlugin } from '@/core'
import { testEnv } from '@/test/fixtures'

export interface CreateEmptyAppOptions {
  onRoute?: (route: RouteOptions, schemas: unknown[]) => void
  plugins?: PluginDefinition[]
  ready?: boolean
  withEnv?: boolean | NodeEnv
}

export async function buildDummyApp(options?: CreateEmptyAppOptions): Promise<FastifyInstance> {
  const { onRoute, plugins = [], ready = true, withEnv } = options ?? {}
  const app = Fastify()

  if (onRoute) {
    app.addHook('onRoute', function (route) {
      onRoute(route, Object.values(this.getSchemas()))
    })
  }

  if (withEnv) {
    const env: Env = {
      ...testEnv,
      NODE_ENV: typeof withEnv === 'boolean' ? NodeEnv.test : withEnv
    }
    app.decorate('env', env)
  }

  for (const plugin of plugins) {
    await registerPlugin(app, plugin, {})
  }

  if (ready) {
    await app.ready()
  }

  return app
}
