import * as published from '@powercoach/data-typebox'
import * as db from '@powercoach/db'
import { type Static, type TObject, type TSchema } from '@sinclair/typebox'
import { Value } from '@sinclair/typebox/value'
import { getTableColumns, is } from 'drizzle-orm'
import { PgTable } from 'drizzle-orm/pg-core'

import * as generated from './models.generated'

type Database = typeof db
type Tables = {
  -readonly [Key in keyof Database as Database[Key] extends PgTable ? Key : never]: Database[Key]
}
type Models<Schemas extends Record<string, TObject>> = {
  [Key in keyof Schemas]: Static<Schemas[Key]>
}

it('exports the generated schemas through the public TypeBox entry point', () => {
  expect(Object.keys(generated)).not.toEqual([])
  expect({ ...published }).toStrictEqual({ ...generated })
  expectTypeOf<Models<typeof published.selectSchemas>>().toEqualTypeOf<{
    [Key in keyof Tables]: Tables[Key]['$inferSelect']
  }>()
  expectTypeOf<Models<typeof published.insertSchemas>>().toEqualTypeOf<{
    [Key in keyof Tables]: Tables[Key]['$inferInsert']
  }>()
  expectTypeOf<Models<typeof published.updateSchemas>>().toEqualTypeOf<{
    [Key in keyof Tables]: Partial<Tables[Key]['$inferInsert']>
  }>()
})

for (const [operation, schemas] of Object.entries<Record<string, TObject>>(published)) {
  it(`checks generated columns, required keys, nullability, bounds and enums in ${operation}`, () => {
    expect.hasAssertions()
    for (const [key, table] of Object.entries<unknown>(db)) {
      if (!is(table, PgTable)) continue
      const bounds = db.getColumnBounds(table)
      const model = schemas[key]
      assert.isDefined(model)
      for (const [field, column] of Object.entries(getTableColumns(table))) {
        const label = `${key}.${field}`
        const generatedAlways =
          column.generated?.type === 'always' || column.generatedIdentity?.type === 'always'
        if (generatedAlways && operation !== 'selectSchemas') {
          expect(Object.hasOwn(model.properties, field), label).toBe(false)
          expect(model.required ?? [], label).not.toContain(field)
          continue
        }
        const schema: TSchema | undefined = model.properties[field]
        assert.isDefined(schema, label)
        const required =
          operation === 'selectSchemas' ||
          (operation === 'insertSchemas' && column.notNull && !column.hasDefault)
        expect(model.required?.includes(field) ?? false, label).toBe(required)
        const accepts = (value: unknown) => expect(Value.Check(schema, value), label)
        accepts(null).toBe(!column.notNull)
        const range = bounds[field]
        const values = column.enumValues
        if (range) {
          accepts(range.minimum).toBe(true)
          accepts(range.maximum).toBe(true)
          accepts(range.minimum - 1).toBe(false)
          accepts(range.maximum + 1).toBe(false)
        }
        if (values?.length) {
          for (const value of values) accepts(value).toBe(true)
          accepts(values.join('') + '!').toBe(false)
        }
      }
    }
  })
}
