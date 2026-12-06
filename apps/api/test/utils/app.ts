import { type Options } from '@fastify/ajv-compiler'
import { createClient } from '@powercoach/db'
import { NodeEnv } from '@powercoach/util-env'
import { type NodePgDatabase } from 'drizzle-orm/node-postgres'
import Fastify, { type FastifyInstance, type RouteOptions } from 'fastify'

import { type AppFastifyInstance, buildApp } from '@/app'
import { type Env, type PluginDefinition, registerPlugin } from '@/core'
import { createRealEnv, testEnv } from '@/test/fixtures'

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

export function getAjvOptions(app: AppFastifyInstance): Options | undefined {
  const symbols = Object.getOwnPropertySymbols(app)
  const optionsSymbol = symbols.find((symbol) => symbol.toString() === 'Symbol(fastify.options)')

  if (optionsSymbol) {
    // @ts-expect-error Symbol(fastify.options) exists on fastify@5.6.1
    return app[optionsSymbol].ajv.customOptions
  }
}

export const appTest = test.extend<{ app: AppFastifyInstance; db: NodePgDatabase }>({
  app: async ({}, use) => {
    const app = await buildApp({ env: createRealEnv() })
    try {
      await app.ready()
      await use(app)
    } finally {
      await app.close()
    }
  },
  db: async ({}, use) => {
    const { db, pg } = await createClient({ databaseUrl: createRealEnv().DATABASE_URL })
    try {
      await use(db)
    } finally {
      await pg.end()
    }
  }
})
