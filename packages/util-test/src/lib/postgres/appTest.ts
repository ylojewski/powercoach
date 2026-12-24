import { type NodePgDatabase } from 'drizzle-orm/node-postgres'
import { aroundAll, test, type TestAPI, vi } from 'vitest'

import { createTestDatabase, type MigrateTo } from './createTestDatabase'

interface TestApp {
  ready(): PromiseLike<unknown>
  close(): Promise<void>
}

interface AppTestOptions<App, Target extends string> {
  buildApp: () => Promise<App>
  migrateTo: MigrateTo<Target>
}

export function createAppTest<App extends TestApp, Target extends string>({
  buildApp,
  migrateTo
}: AppTestOptions<App, Target>) {
  let configured = false

  function at(
    target: Target,
    prepare?: (databaseUrl: string) => Promise<void>
  ): TestAPI<{ app: App; db: NodePgDatabase }> {
    if (configured) throw new Error('Declare appTest.at once per file')
    configured = true

    let db: NodePgDatabase
    aroundAll(async (runSuite) => {
      await createTestDatabase(async (database) => {
        db = database.db
        vi.stubEnv('DATABASE_URL', database.databaseUrl)
        await migrateTo(database.pg, target)
        await prepare?.(database.databaseUrl)
        await runSuite()
      })
    })

    return test.extend<{ app: App; db: NodePgDatabase }>({
      app: async ({}, use) => {
        const app = await buildApp()
        try {
          await app.ready()
          await use(app)
        } finally {
          await app.close()
        }
      },
      db: async ({}, use) => {
        await use(db)
      }
    })
  }

  return { at }
}
