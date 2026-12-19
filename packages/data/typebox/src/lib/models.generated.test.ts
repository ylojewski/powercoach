import * as published from '@powercoach/data-typebox'
import * as db from '@powercoach/db'
import { type TObject, type TSchema } from '@sinclair/typebox'
import { Value } from '@sinclair/typebox/value'
import { getTableColumns, is } from 'drizzle-orm'
import { PgTable } from 'drizzle-orm/pg-core'

import * as generated from './models.generated'

it('exports the generated schemas through the public TypeBox entry point', () => {
  expect(Object.keys(generated)).not.toEqual([])
  expect({ ...published }).toStrictEqual({ ...generated })
})

for (const [operation, schemas] of Object.entries<Record<string, TObject>>(published)) {
  it(`validates column bounds, enum values and nullability in ${operation}`, () => {
    expect.hasAssertions()
    for (const [key, table] of Object.entries<unknown>(db)) {
      if (!is(table, PgTable)) continue
      const bounds = db.getColumnBounds(table)
      const model = schemas[key]
      assert.isDefined(model)
      for (const [field, column] of Object.entries(getTableColumns(table))) {
        const range = bounds[field]
        const values = column.enumValues
        if (!range && !values?.length) continue
        const schema: TSchema | undefined = model.properties[field]
        assert.isDefined(schema)
        const accepts = (value: unknown) => expect(Value.Check(schema, value), `${key}.${field}`)
        accepts(null).toBe(!column.notNull)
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
