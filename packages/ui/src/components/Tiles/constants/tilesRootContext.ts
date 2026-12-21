import { createContext } from 'react'

import { type TilesLayoutKey } from '../types/TilesTypes'
import { type TilesGeometryProperty } from './tilesConstants'

export interface TilesLength {
  fraction: number
  pixels: number
}

export interface TilesGeometry {
  height: TilesLength
  left: TilesLength
  separatorBlockEnd: boolean
  separatorInlineEnd: boolean
  top: TilesLength
  width: TilesLength
}

export interface TilesLayoutState {
  geometries: ReadonlyMap<string, TilesGeometry>
  layoutKey: TilesLayoutKey
  movingProperties: ReadonlyMap<string, ReadonlySet<TilesGeometryProperty>>
  targetVersions: ReadonlyMap<string, ReadonlyMap<TilesGeometryProperty, number>>
  transitionsSuppressed: boolean
}

export interface TilesRootContextValue {
  baseGeometries: ReadonlyMap<string, TilesGeometry>
  completeGeometryTransition: (area: string, property: TilesGeometryProperty) => void
  layoutState: TilesLayoutState
  separatorColor: string
  separatorBlockEndClassName: string | undefined
  separatorInlineEndClassName: string | undefined
}

export const tilesRootContext = createContext<TilesRootContextValue | null>(null)
