import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import * as db from '@powercoach/db'
import { Type, type TObject } from '@sinclair/typebox'
import { getTableColumns, is, type Table } from 'drizzle-orm'
import { PgTable } from 'drizzle-orm/pg-core'
import { createInsertSchema, createSelectSchema, createUpdateSchema } from 'drizzle-typebox'
import { register } from 'tsx/esm/api'

import * as generated from '@/lib'

vi.mock('node:fs', async (original) => ({
  ...(await original<typeof import('node:fs')>()),
  mkdirSync: vi.fn(),
  writeFileSync: vi.fn()
}))

it('reproduces the checked-in TypeBox models', async () => {
  onTestFinished(register({ tsconfig: 'tsconfig.src.json' }))
  const file = fileURLToPath(import.meta.resolve('@/lib/models.generated'))
  await import('./generate')
  expect(writeFileSync).toHaveBeenCalledExactlyOnceWith(file, readFileSync(file, 'utf8'))
})

it('exports only the select, insert and update schema maps', () => {
  expect(Object.keys(generated).sort()).toEqual(['insertSchemas', 'selectSchemas', 'updateSchemas'])
})

it('preserves Drizzle schemas under every original table key with ISO timestamps and bounds', () => {
  const insertSchemas: Record<string, TObject> = {}
  const selectSchemas: Record<string, TObject> = {}
  const updateSchemas: Record<string, TObject> = {}
  for (const [key, table] of Object.entries<unknown>(db)) {
    if (!is(table, PgTable)) continue
    // Callback refinements let Drizzle apply each operation's optional and nullable modifiers.
    const timestamps = Object.fromEntries(
      Object.entries(getTableColumns(table))
        .filter(
          ([, column]) =>
            column.dataType === 'custom' && column.getSQLType() === 'timestamp with time zone'
        )
        .map(([field]) => [field, () => Type.String({ format: 'date-time' })])
    )
    const ranges = Object.fromEntries(
      Object.entries(db.getColumnBounds(table)).map(([field, bounds]) => [
        field,
        () => Type.Number(bounds)
      ])
    )
    const refinements = { ...timestamps, ...ranges }
    insertSchemas[key] = createInsertSchema<Table, typeof refinements>(table, refinements)
    selectSchemas[key] = createSelectSchema(table, refinements)
    updateSchemas[key] = createUpdateSchema(table, refinements)
  }
  expect({ ...generated }).toStrictEqual({ insertSchemas, selectSchemas, updateSchemas })
})
