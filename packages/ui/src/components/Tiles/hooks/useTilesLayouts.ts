import { useMemo } from 'react'

import { TILES_CONTAINER_BREAKPOINTS } from '../constants/tilesConstants'
import { type TilesGeometry, type TilesLength } from '../constants/tilesRootContext'
import {
  type TilesLayout,
  type TilesLayoutKey,
  type TilesMatrix,
  type TilesTrackSet,
  type TilesTracks
} from '../types/TilesTypes'

export function useTilesLayouts(
  layout: TilesLayout,
  tracks: TilesTracks | undefined,
  directAreas: readonly string[]
): ReadonlyMap<TilesLayoutKey, ReadonlyMap<string, TilesGeometry>> {
  return useMemo(() => {
    if (!Object.prototype.hasOwnProperty.call(layout, 'base')) {
      throw new Error('Tiles layout must include a base matrix.')
    }

    for (const key of Object.keys(tracks ?? {})) {
      if (
        (key !== 'base' && !TILES_CONTAINER_BREAKPOINTS.some(([name]) => name === key)) ||
        !Object.hasOwn(layout, key)
      ) {
        throw new Error(`Tiles tracks "${key}" must match a supplied layout matrix.`)
      }
    }

    const uniqueDirectAreas = new Set<string>()

    for (const area of directAreas) {
      if (uniqueDirectAreas.has(area)) {
        throw new Error(`Tiles direct Tile area "${area}" must be unique.`)
      }

      uniqueDirectAreas.add(area)
    }

    function compileAxis(layoutKey: TilesLayoutKey, axis: keyof TilesTrackSet, count: number) {
      const values = tracks?.[layoutKey]?.[axis]

      if (values === undefined) {
        return (start: number, end: number): TilesLength => ({
          fraction: (end - start) / count,
          pixels: 0
        })
      }

      const label = `Tiles tracks "${layoutKey}" ${axis}`
      if (!Array.isArray(values) || values.length !== count) {
        throw new Error(`${label} must contain exactly ${count} sizes including 'fill'.`)
      }

      // Prefix totals let a span cover any mix of fixed and flexible tracks in constant time.
      const offsets = [{ fills: 0, pixels: 0 }]
      let fills = 0
      let pixels = 0
      for (const [index, value] of values.entries()) {
        if (value === 'fill') {
          fills += 1
        } else if (Number.isFinite(value) && value > 0) {
          pixels += value
        } else {
          throw new Error(`${label}[${index}] must be 'fill' or a finite positive number.`)
        }
        offsets.push({ fills, pixels })
      }

      if (fills === 0) {
        throw new Error(`${label} must include at least one 'fill'.`)
      }

      return (start: number, end: number): TilesLength => {
        const from = offsets[start] as (typeof offsets)[number]
        const to = offsets[end] as (typeof offsets)[number]
        const fraction = (to.fills - from.fills) / fills

        // Fixed pixels in the span plus its share of (available size - all fixed pixels).
        return { fraction, pixels: to.pixels - from.pixels - fraction * pixels }
      }
    }

    const layouts = new Map<TilesLayoutKey, ReadonlyMap<string, TilesGeometry>>()

    for (const [layoutKey, matrix] of Object.entries(layout) as [TilesLayoutKey, TilesMatrix][]) {
      if (matrix.length === 0) {
        throw new Error(`Tiles layout "${layoutKey}" must contain at least one row.`)
      }

      const columnCount = (matrix[0] as readonly string[]).length

      if (columnCount === 0) {
        throw new Error(`Tiles layout "${layoutKey}" rows must contain at least one area.`)
      }

      const boundsByArea = new Map<
        string,
        { maximumColumn: number; maximumRow: number; minimumColumn: number; minimumRow: number }
      >()

      for (const [rowIndex, row] of matrix.entries()) {
        if (row.length !== columnCount) {
          throw new Error(`Tiles layout "${layoutKey}" must use equal row lengths.`)
        }

        for (const [columnIndex, area] of row.entries()) {
          if (typeof area !== 'string' || area.length === 0) {
            throw new Error(`Tiles layout "${layoutKey}" contains an empty area identity.`)
          }

          const bounds = boundsByArea.get(area)

          if (bounds === undefined) {
            boundsByArea.set(area, {
              maximumColumn: columnIndex,
              maximumRow: rowIndex,
              minimumColumn: columnIndex,
              minimumRow: rowIndex
            })
          } else {
            bounds.maximumColumn = Math.max(bounds.maximumColumn, columnIndex)
            bounds.maximumRow = Math.max(bounds.maximumRow, rowIndex)
            bounds.minimumColumn = Math.min(bounds.minimumColumn, columnIndex)
            bounds.minimumRow = Math.min(bounds.minimumRow, rowIndex)
          }
        }
      }

      for (const [area, bounds] of boundsByArea) {
        for (let rowIndex = bounds.minimumRow; rowIndex <= bounds.maximumRow; rowIndex += 1) {
          for (
            let columnIndex = bounds.minimumColumn;
            columnIndex <= bounds.maximumColumn;
            columnIndex += 1
          ) {
            if (matrix[rowIndex]?.[columnIndex] !== area) {
              throw new Error(`Tiles layout "${layoutKey}" area "${area}" must form one rectangle.`)
            }
          }
        }
      }

      for (const area of uniqueDirectAreas) {
        if (!boundsByArea.has(area)) {
          throw new Error(`Tiles layout "${layoutKey}" is missing direct Tile area "${area}".`)
        }
      }

      for (const area of boundsByArea.keys()) {
        if (!uniqueDirectAreas.has(area)) {
          throw new Error(`Tiles layout "${layoutKey}" area "${area}" has no direct Tile.`)
        }
      }

      const columns = compileAxis(layoutKey, 'columns', columnCount)
      const rows = compileAxis(layoutKey, 'rows', matrix.length)
      const geometries = new Map<string, TilesGeometry>()

      for (const [area, bounds] of boundsByArea) {
        geometries.set(area, {
          height: rows(bounds.minimumRow, bounds.maximumRow + 1),
          left: columns(0, bounds.minimumColumn),
          separatorBlockEnd: bounds.maximumRow < matrix.length - 1,
          separatorInlineEnd: bounds.maximumColumn < columnCount - 1,
          top: rows(0, bounds.minimumRow),
          width: columns(bounds.minimumColumn, bounds.maximumColumn + 1)
        })
      }

      layouts.set(layoutKey, geometries)
    }

    return layouts
  }, [directAreas, layout, tracks])
}
