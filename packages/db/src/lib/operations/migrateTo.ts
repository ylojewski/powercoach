import assert from 'node:assert/strict'
import { findPackageJSON } from 'node:module'
import { dirname, join } from 'node:path'

import { type Client } from 'pg'

import { migrateWithSeeds } from './migrateWithSeeds'
import { type DatabaseTarget } from './targets'

export function migrateTo(pg: Client, target: DatabaseTarget): Promise<void> {
  const manifest = findPackageJSON('.', import.meta.url)
  assert(manifest)
  return migrateWithSeeds(pg, target, join(dirname(manifest), 'src/lib'))
}
