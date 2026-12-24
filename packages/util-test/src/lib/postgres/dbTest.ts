import { test, type TestAPI } from 'vitest'

import { createTestDatabase, type MigrateTo, type TestDatabase } from './createTestDatabase'

interface DatabaseFixtures<Target extends string> extends TestDatabase {
  database: TestDatabase
  migrateTo: (target: Target) => Promise<void>
}

type DbTest<Target extends string> = TestAPI<DatabaseFixtures<Target>> & {
  at(target: Target): TestAPI<DatabaseFixtures<Target>>
}

export function createDbTest<Target extends string>(migrateTo: MigrateTo<Target>): DbTest<Target> {
  function fixture(target?: Target): TestAPI<DatabaseFixtures<Target>> {
    return test.extend<DatabaseFixtures<Target>>({
      database: [
        async ({}, use) => {
          await createTestDatabase(async (database) => {
            if (target !== undefined) await migrateTo(database.pg, target)
            await use(database)
          })
        },
        { auto: true }
      ],
      databaseUrl: async ({ database }, use) => {
        await use(database.databaseUrl)
      },
      db: async ({ database }, use) => {
        await use(database.db)
      },
      migrateTo: async ({ pg }, use) => {
        await use((next) => migrateTo(pg, next))
      },
      pg: async ({ database }, use) => {
        await use(database.pg)
      }
    })
  }

  return Object.assign(fixture(), { at: (target: Target) => fixture(target) })
}
