import { getTableColumns } from 'drizzle-orm'
import { getTableConfig, type PgTable } from 'drizzle-orm/pg-core'

import { type Bounds } from '@/types'

import { ranges } from './rangeCheck'

export function getColumnBounds(table: PgTable): Record<string, Bounds> {
  const byName = new Map<string, Bounds>()
  for (const { value } of getTableConfig(table).checks) {
    const range = ranges.get(value)
    if (range) byName.set(range.column, range.bounds)
  }

  const bounds: Record<string, Bounds> = {}
  for (const [field, column] of Object.entries(getTableColumns(table))) {
    const range = byName.get(column.name)
    if (range) bounds[field] = range
  }
  return bounds
}
