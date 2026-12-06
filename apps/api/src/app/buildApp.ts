import { randomUUID } from 'node:crypto'
import { type IncomingMessage, type ServerResponse } from 'node:http'

import { type TypeBoxTypeProvider } from '@fastify/type-provider-typebox'
import { createClient } from '@powercoach/db'
import { parseEnv } from '@powercoach/util-env'
import { type NodePgDatabase } from 'drizzle-orm/node-postgres'
import Fastify, {
  type FastifyBaseLogger,
  type FastifyInstance,
  type RawServerDefault
} from 'fastify'

import {
  type Env,
  buildLoggerOptions,
  loadEnv,
  envSchema,
  registerFeature,
  registerPlugin
} from '@/core'
import { v1 } from '@/features'
import { type Repository } from '@/types'

import { ajvOptions } from './ajvOptions'
import { errorPlugin, helmetPlugin, sensiblePlugin } from './plugins'
import {
  findCoachByEmail,
  findCoachSettingsByCoachId,
  findExerciseByCode,
  isDatabaseOk,
  listAthletesByCoachIdAndOrganizationId,
  listOrganizationsByCoachId,
  loadAllReferences
} from './repositories'

export const REQUEST_ID_HEADER = 'x-request-id' as const
export const REQUEST_ID_LOG_LABEL = 'reqId' as const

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

export function createRepository(client: NodePgDatabase): Repository {
  return {
    findCoachByEmail: findCoachByEmail.bind(null, client),
    findCoachSettingsByCoachId: findCoachSettingsByCoachId.bind(null, client),
    findExerciseByCode: findExerciseByCode.bind(null, client),
    isDatabaseOk: isDatabaseOk.bind(null, client),
    listAthletesByCoachIdAndOrganizationId: listAthletesByCoachIdAndOrganizationId.bind(
      null,
      client
    ),
    listOrganizationsByCoachId: listOrganizationsByCoachId.bind(null, client),
    loadAllReferences: loadAllReferences.bind(null, client)
  }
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

export async function registerPlugins(app: AppFastifyInstance): Promise<void> {
  await registerPlugin(app, helmetPlugin, {})
  await registerPlugin(app, sensiblePlugin, {})
  await registerPlugin(app, errorPlugin, {})
}

export async function registerFeatures(
  app: AppFastifyInstance,
  repository: Repository
): Promise<void> {
  await registerFeature(app, v1, { repository })
}

export async function buildApp(options: BuildAppOptions = {}): Promise<AppFastifyInstance> {
  const env = resolveEnv(options)
  const { db: client, pg } = await createClient({ databaseUrl: env.DATABASE_URL })
  const app = createBaseApp(env)

  app.addHook('onClose', async () => {
    await pg.end()
  })

  await registerPlugins(app)
  await registerFeatures(app, createRepository(client))

  return app
}

declare module 'fastify' {
  interface FastifyInstance {
    env: Env
  }
}
