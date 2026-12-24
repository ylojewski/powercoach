import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

import { readMigrationFiles } from 'drizzle-orm/migrator'
import { drizzle, type NodePgDatabase, NodePgSession } from 'drizzle-orm/node-postgres'
import { PgDialect } from 'drizzle-orm/pg-core'
import { type Client } from 'pg'

interface AppliedMigration {
  created_at: string
  hash: string
}

async function appliedMigrations(pg: Client) {
  const { rows } = await pg.query("SELECT to_regclass('drizzle.__drizzle_migrations') AS journal")
  if (!rows[0].journal) return []

  const history = await pg.query<AppliedMigration>(
    'SELECT created_at, hash FROM drizzle.__drizzle_migrations ORDER BY id'
  )
  return history.rows
}

export async function migrateWithSeeds(pg: Client, target: string, root: string) {
  const migrationsFolder = join(root, 'migrations')
  const journal = readFileSync(join(migrationsFolder, 'meta/_journal.json'), 'utf8')
  const { entries }: { entries: { tag: string }[] } = JSON.parse(journal)
  const names = entries.map(({ tag }) => tag.replace(/^\d+_/, ''))
  const end = names.indexOf(target)
  if (end < 0) throw new Error(`Unknown database target: ${target}`)
  if (new Set(names).size !== names.length) throw new Error('Duplicate database target')

  const applied = await appliedMigrations(pg)
  if (applied.length > end + 1) throw new Error(`Cannot migrate backwards to ${target}`)

  const migrations = readMigrationFiles({ migrationsFolder })
  const dialect = new PgDialect()
  const session = new NodePgSession<Record<string, never>, Record<string, never>>(
    pg,
    dialect,
    undefined
  )
  for (const [index, { tag }] of entries.slice(0, end + 1).entries()) {
    const migration = migrations[index]
    assert(migration)
    const previous = applied[index]
    if (previous) {
      if (
        previous.hash !== migration.hash ||
        Number(previous.created_at) !== migration.folderMillis
      ) {
        throw new Error(`Migration history diverges at ${tag}`)
      }
      continue
    }

    await dialect.migrate([migration], session, { migrationsFolder })
    const seed = join(root, 'seeds', `${tag}.ts`)
    if (existsSync(seed)) {
      const { execute }: { execute: (db: NodePgDatabase) => Promise<void> } = await import(
        /* @vite-ignore */ pathToFileURL(seed).href
      )
      await execute(drizzle(pg))
    }
  }
}
