import { type Options } from '@fastify/ajv-compiler'
import { NodeEnv } from '@powercoach/util-env'
import { mockDb } from '@powercoach/util-test'
import { type NodePgDatabase } from 'drizzle-orm/node-postgres'
import Fastify, { type FastifyInstance, type FastifyPluginAsync } from 'fastify'

import { type AppFastifyInstance, buildApp } from '@/app'
import { createApiDb } from '@/app/createApiDb'
import { type Env } from '@/core'
import { createRealEnv, testEnv } from '@/test/fixtures'

type FastifySpy = {
  [K in keyof FastifyInstance]: FastifyInstance[K] extends (...args: never[]) => unknown ? K : never
}[keyof FastifyInstance]

export interface CreateEmptyAppOptions {
  plugins?: FastifyPluginAsync[]
  ready?: boolean
  spies?: FastifySpy[]
  withDb?: boolean
  withEnv?: boolean | NodeEnv
}

export async function buildDummyApp(options?: CreateEmptyAppOptions): Promise<FastifyInstance> {
  const { plugins = [], ready = true, spies = [], withDb, withEnv } = options ?? {}
  const app = Fastify()

  if (spies) {
    spies.forEach((spy) => {
      vi.spyOn(app, spy)
    })
  }

  if (withEnv) {
    const env: Env = {
      ...testEnv,
      NODE_ENV: typeof withEnv === 'boolean' ? NodeEnv.test : withEnv
    }
    app.decorate('env', env)
  }

  if (withDb) {
    app.decorate('db', createApiDb(mockDb() as unknown as NodePgDatabase))
  }

  if (plugins) {
    plugins.forEach((plugin) => {
      app.register(plugin)
    })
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

export interface AppTestContext {
  app: AppFastifyInstance
}

export interface AppTestOptions {
  beforeReady?: (app: AppFastifyInstance) => Promise<void> | void
}

export function appTest(
  name: string,
  run: (context: AppTestContext) => Promise<void> | void,
  options?: AppTestOptions
): void {
  test(name, async () => {
    const env = createRealEnv()
    const app = await buildApp({ env })

    try {
      await options?.beforeReady?.(app)
      await app.ready()
      await run({ app })
    } finally {
      await app.close()
    }
  })
}
