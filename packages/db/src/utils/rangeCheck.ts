import { sql, type SQL } from 'drizzle-orm'
import { check, type PgColumn } from 'drizzle-orm/pg-core'

import { type Bounds } from '@/types'

// Drizzle retains the SQL expression when building a check, but not the original column object.
export const ranges = new WeakMap<SQL, { column: string; bounds: Bounds }>()

export function rangeCheck(name: string, column: PgColumn, bounds: Bounds) {
  const range = sql`${column} >= ${bounds.minimum} AND ${column} <= ${bounds.maximum}`
  const expression = column.notNull ? range : sql`${column} IS NULL OR (${range})`
  ranges.set(expression, { bounds, column: column.name })
  return check(name, expression.inlineParams())
}
