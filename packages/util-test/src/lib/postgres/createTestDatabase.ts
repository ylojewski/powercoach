import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'

import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres'
import { Client } from 'pg'
import { inject } from 'vitest'

export interface TestDatabase {
  databaseUrl: string
  db: NodePgDatabase
  pg: Client
}

export type MigrateTo<Target extends string> = (pg: Client, target: Target) => Promise<void>

export async function createTestDatabase(use: (database: TestDatabase) => Promise<void>) {
  const url = new URL(inject('adminDatabaseUrl'))
  const name = `test_${randomUUID()}`
  await using cleanup = new AsyncDisposableStack()

  const admin = new Client({ connectionString: url.href })
  cleanup.defer(() => admin.end())
  await admin.connect()
  await admin.query(`CREATE DATABASE "${name}"`)
  cleanup.defer(async () => {
    await admin.query(`DROP DATABASE "${name}" WITH (FORCE)`)
  })

  url.pathname = `/${name}`
  const pg = new Client({ connectionString: url.href })
  cleanup.defer(() => pg.end())
  await pg.connect()
  const { rows } = await pg.query('SELECT current_database() AS name')
  assert.equal(rows[0].name, name)
  await use({ databaseUrl: url.href, db: drizzle(pg), pg })
}
