import { randomUUID } from 'node:crypto'
import { type IncomingMessage, type ServerResponse } from 'node:http'

import { type TypeBoxTypeProvider } from '@fastify/type-provider-typebox'
import { createClient } from '@powercoach/db'
import { parseEnv } from '@powercoach/util-env'
import Fastify, {
  type FastifyBaseLogger,
  type FastifyInstance,
  type RawServerDefault
} from 'fastify'
import { type Client } from 'pg'

import { type Env, buildLoggerOptions, loadEnv, envSchema } from '@/core'
import {
  exercisesFeature,
  healthFeature,
  referencesFeature,
  rosterFeature,
  settingsFeature
} from '@/features'

import { ajvOptions } from './ajvOptions'
import { REQUEST_ID_HEADER, REQUEST_ID_LOG_LABEL } from './constants'
import { type ApiDb, createApiDb } from './createApiDb'
import { coachPlugin, errorPlugin, helmetPlugin, schemasPlugin, sensiblePlugin } from './plugins'

export type AppFastifyInstance = FastifyInstance<
  RawServerDefault,
  IncomingMessage,
  ServerResponse,
  FastifyBaseLogger,
  TypeBoxTypeProvider
>

export interface BuildAppOptions {
  env?: Env
}

function resolveEnv(options: BuildAppOptions): Env {
  return options.env
    ? parseEnv(envSchema, options.env, ({ message }) => `Invalid environment: ${message}`)
    : loadEnv()
}

export function createBaseApp(env: Env): AppFastifyInstance {
  const loggerOptions = buildLoggerOptions({
    level: env.LOG_LEVEL,
    nodeEnv: env.NODE_ENV
  })
  const app = Fastify({
    ajv: { customOptions: ajvOptions },
    disableRequestLogging: true,
    genReqId: (request) => request.headers[REQUEST_ID_HEADER]?.toString() ?? randomUUID(),
    logger: loggerOptions,
    requestIdHeader: REQUEST_ID_HEADER,
    requestIdLogLabel: REQUEST_ID_LOG_LABEL
  }).withTypeProvider<TypeBoxTypeProvider>()

  app.decorate('env', env)

  app.addHook('onRequest', async (request, reply) => {
    reply.header(REQUEST_ID_HEADER, request.id)
  })

  return app
}

export async function registerCorePlugins(app: AppFastifyInstance): Promise<void> {
  await app.register(helmetPlugin)
  await app.register(sensiblePlugin)
  await app.register(errorPlugin)
  await app.register(schemasPlugin)
}

export async function registerCoreFeatures(app: AppFastifyInstance): Promise<void> {
  await app.register(exercisesFeature, { prefix: '/v1/exercises' })
  await app.register(referencesFeature, { prefix: '/v1/references' })
  await app.register(
    async (coach) => {
      await coach.register(coachPlugin)
      await coach.register(rosterFeature, { prefix: '/roster' })
      await coach.register(settingsFeature, { prefix: '/settings' })
    },
    { prefix: '/v1/coach' }
  )
  await app.register(healthFeature, { prefix: '/v1/health' })
}

export async function buildApp(options: BuildAppOptions = {}): Promise<AppFastifyInstance> {
  const env = resolveEnv(options)
  const { db: client, pg } = await createClient({ databaseUrl: env.DATABASE_URL })
  const app = createBaseApp(env)

  app.decorate('db', createApiDb(client))
  app.decorate('pg', pg)
  app.addHook('onClose', async () => {
    await pg.end()
  })

  await registerCorePlugins(app)
  await registerCoreFeatures(app)

  return app
}

declare module 'fastify' {
  interface FastifyInstance {
    db: ApiDb
    env: Env
    pg: Client
  }
}
