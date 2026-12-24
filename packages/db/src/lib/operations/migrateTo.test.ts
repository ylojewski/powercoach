import { dbTest } from '@/test/utils'

import { migrateTo } from './migrateTo'
import { type targets } from './targets'

dbTest('migrates only through the requested target', async ({ pg }) => {
  expectTypeOf(migrateTo).parameter(1).toEqualTypeOf<(typeof targets)[number]>()
  await migrateTo(pg, 'create_metadata')
  const { rows } = await pg.query(
    "SELECT to_regclass('metadata') AS metadata, to_regclass('coaches') AS coaches"
  )
  expect(rows).toEqual([{ coaches: null, metadata: 'metadata' }])
})

const metadataTest = dbTest.at('create_metadata')

metadataTest.for([
  { field: 'timestamp', sql: 'UPDATE drizzle.__drizzle_migrations SET created_at = 1' },
  { field: 'hash', sql: "UPDATE drizzle.__drizzle_migrations SET hash = 'changed'" }
])('rejects an altered migration $field before advancing', async ({ sql }, { pg }) => {
  await pg.query(sql)
  await expect(migrateTo(pg, 'create_roster')).rejects.toThrow('Migration history diverges')
  const { rows } = await pg.query("SELECT to_regclass('coaches') AS coaches")
  expect(rows).toEqual([{ coaches: null }])
})
