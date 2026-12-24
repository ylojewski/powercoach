import { createRequire } from 'node:module'
import { join } from 'node:path'

import { PostgreSqlContainer } from '@testcontainers/postgresql'
import { type TestProject } from 'vitest/node'

declare module 'vitest' {
  export interface ProvidedContext {
    adminDatabaseUrl: string
    packageVersion: string
  }
}

export default async function globalSetup({ config, provide }: TestProject) {
  const { version } = createRequire(import.meta.url)(join(config.root, 'package.json'))
  provide('packageVersion', version)

  const container = await new PostgreSqlContainer('postgres:16').start()
  provide('adminDatabaseUrl', container.getConnectionUri())

  return async () => {
    await container.stop()
  }
}
