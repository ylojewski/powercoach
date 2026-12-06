import { mkdirSync, writeFileSync } from 'node:fs'

import { NodeEnv } from '@powercoach/util-env'
import { drizzle } from 'drizzle-orm/node-postgres'

import { createBaseApp, createRepository, registerFeatures, registerPlugins } from '@/app'
import { swaggerPlugin } from '@/app/plugins'
import { type Env, registerPlugin } from '@/core'
import { LogLevel } from '@/types'

export const ENV: Env = {
  DATABASE_URL: 'postgres://powercoach:powercoach@127.0.0.1:5432/powercoach',
  HOST: '127.0.0.1',
  LOG_LEVEL: LogLevel.silent,
  NODE_ENV: NodeEnv.production,
  PORT: 8080
} as const

export async function buildOpenAPIApp(env: Env) {
  const app = createBaseApp(env)

  await registerPlugins(app)
  await registerPlugin(app, swaggerPlugin, {})
  await registerFeatures(app, createRepository(drizzle.mock()))

  return app
}

const app = await buildOpenAPIApp(ENV)
await app.ready()

const content = `${JSON.stringify(app.swagger(), null, 2)}\n`

mkdirSync('dist', { recursive: true })
writeFileSync('dist/openapi.json', content, 'utf8')

await app.close()

if (!process.argv.includes('--quiet')) {
  console.info('✅ dist/openapi.json')
}
