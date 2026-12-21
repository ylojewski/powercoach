import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import {
  Children,
  isValidElement,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactElement
} from 'react'

import {
  TILES_CONTAINER_BREAKPOINTS,
  TILES_GEOMETRY_PROPERTIES,
  TILES_ROOT_BORDER_CLASS_NAMES,
  TILES_SEPARATOR_BLOCK_END_CLASS_NAMES,
  TILES_SEPARATOR_INLINE_END_CLASS_NAMES,
  type TilesGeometryProperty
} from '../constants/tilesConstants'
import {
  tilesRootContext,
  type TilesGeometry,
  type TilesLayoutState,
  type TilesRootContextValue
} from '../constants/tilesRootContext'
import { useTilesLayouts } from '../hooks/useTilesLayouts'
import { useTilesMotion } from '../hooks/useTilesMotion'
import { useTilesTheme } from '../hooks/useTilesTheme'
import {
  type TilesArea,
  type TilesLayout,
  type TilesLayoutKey,
  type TilesTheme,
  type TilesTrackAxis,
  type TilesTrackSet,
  type TilesTracks
} from '../types/TilesTypes'
import { TilesScrollableTile } from './TilesScrollableTile'
import { TilesTile, type TilesTileProps } from './TilesTile'

type TilesFillFlags<X extends TilesTrackAxis> = {
  [I in keyof X]: [X[I]] extends ['fill'] ? true : false
}

type TilesInvalidAxis<X> = X extends TilesTrackAxis
  ? number extends X['length']
    ? 'fill' extends X[number]
      ? never
      : X
    : true extends TilesFillFlags<X>[number]
      ? never
      : X
  : never

// Distribute before reading keys so a valid branch cannot hide invalid tracks in another.
type TilesInvalidSet<S> = S extends TilesTrackSet
  ? { [A in keyof S]-?: A extends keyof TilesTrackSet ? TilesInvalidAxis<S[A]> : A }[keyof S]
  : never

type TilesInvalidTracks<T> = T extends TilesTracks
  ? { [K in keyof T]-?: K extends TilesLayoutKey ? TilesInvalidSet<T[K]> : K }[keyof T]
  : never

type TilesCheckedTracks<T> = [TilesInvalidTracks<T>] extends [never] ? T : never

// Infer the entire tracks prop before checking it, including unions of literal configurations.
export type TilesRootProps<
  Area extends TilesArea = TilesArea,
  T extends TilesTracks = TilesTracks
> = useRender.ComponentProps<'div', Record<string, never>> & {
  border?: 0 | 1 | 2 | 4 | 8
  frozen?: boolean
  hidePerimeter?: boolean
  layout: TilesLayout<Area>
  theme?: TilesTheme
  tracks?: T
} & {
  tracks?: NoInfer<TilesCheckedTracks<T>>
}

export function TilesRoot<
  Area extends TilesArea = TilesArea,
  const T extends TilesTracks = TilesTracks
>({
  border = 1,
  children,
  frozen,
  hidePerimeter = false,
  layout,
  render,
  theme = 'inherit',
  tracks,
  ...props
}: TilesRootProps<Area, T>): ReactElement {
  const parentRootContext = useContext(tilesRootContext)
  const perimeter = hidePerimeter || parentRootContext !== null ? 0 : border
  const rootRef = useRef<HTMLDivElement>(null)
  const initialSizeRef = useRef<HTMLDivElement>(null)
  const canAnimate = useTilesMotion(rootRef)
  const effectiveTheme = useTilesTheme(rootRef, theme)
  const directAreas = useMemo(
    () =>
      Children.toArray(children).map((child) => {
        if (
          !isValidElement<TilesTileProps<Area>>(child) ||
          (child.type !== TilesTile && child.type !== TilesScrollableTile)
        ) {
          throw new Error(
            'Tiles.Root direct children must be Tiles.Tile or Tiles.ScrollableTile elements.'
          )
        }

        return child.props.area
      }),
    [children]
  )
  const compiledLayouts = useTilesLayouts(layout, tracks, directAreas)
  const [layoutState, setLayoutState] = useState<TilesLayoutState>(() => ({
    geometries: compiledLayouts.get('base') as ReadonlyMap<string, TilesGeometry>,
    layoutKey: 'base',
    movingProperties: new Map(),
    targetVersions: new Map(),
    transitionsSuppressed: true
  }))
  const [canRenderTiles, setCanRenderTiles] = useState(false)
  const [separatorColor, setSeparatorColor] = useState('var(--border)')
  const compiledLayoutsRef = useRef(compiledLayouts)
  const frozenRef = useRef(frozen)
  const latestSize = useRef<{ height: number; width: number } | null>(null)

  compiledLayoutsRef.current = compiledLayouts
  frozenRef.current = frozen

  useLayoutEffect(() => {
    const root = rootRef.current as HTMLElement

    setSeparatorColor(getComputedStyle(root).getPropertyValue('--border').trim())
  }, [effectiveTheme])

  const commitLayout = useCallback(
    (width: number, height: number) => {
      const initial = latestSize.current === null
      latestSize.current = { height, width }

      if (!initial && frozenRef.current === true) {
        return
      }

      const currentCompiledLayouts = compiledLayoutsRef.current
      const rootFontSize = Number.parseFloat(getComputedStyle(document.documentElement).fontSize)
      const remSize = Number.isFinite(rootFontSize) ? rootFontSize : 16
      let nextLayoutKey: TilesLayoutKey = 'base'

      for (const [breakpoint, minimumWidthInRem] of TILES_CONTAINER_BREAKPOINTS) {
        if (currentCompiledLayouts.has(breakpoint) && width >= minimumWidthInRem * remSize) {
          nextLayoutKey = breakpoint
        }
      }

      const nextGeometries = currentCompiledLayouts.get(nextLayoutKey) as ReadonlyMap<
        string,
        TilesGeometry
      >
      const shouldAnimate = !initial && canAnimate()

      setLayoutState((currentState) => {
        if (
          currentState.layoutKey === nextLayoutKey &&
          currentState.geometries === nextGeometries
        ) {
          return currentState
        }

        const movingProperties = new Map(currentState.movingProperties)
        const targetVersions = new Map(currentState.targetVersions)

        for (const [area, nextGeometry] of nextGeometries) {
          const currentGeometry = currentState.geometries.get(area)

          if (currentGeometry === undefined) {
            continue
          }

          const changedProperties = TILES_GEOMETRY_PROPERTIES.filter((property) => {
            const size = property === 'left' || property === 'width' ? width : height
            const before = currentGeometry[property]
            const after = nextGeometry[property]
            const previousPixels = size * before.fraction + before.pixels
            const nextPixels = size * after.fraction + after.pixels

            // A new rule may resolve to the same rectangle at the current container size.
            return Math.abs(nextPixels - previousPixels) > Number.EPSILON * size
          })

          if (changedProperties.length > 0) {
            const areaTargetVersions = new Map(targetVersions.get(area))

            for (const property of changedProperties) {
              areaTargetVersions.set(property, (areaTargetVersions.get(property) ?? 0) + 1)
            }

            targetVersions.set(area, areaTargetVersions)

            if (shouldAnimate) {
              movingProperties.set(
                area,
                new Set([...(movingProperties.get(area) ?? []), ...changedProperties])
              )
            }
          }
        }

        if (!shouldAnimate) {
          movingProperties.clear()
        }

        return {
          geometries: nextGeometries,
          layoutKey: nextLayoutKey,
          movingProperties,
          targetVersions,
          transitionsSuppressed: !shouldAnimate
        }
      })
    },
    [canAnimate]
  )

  const measureContentBox = useCallback(() => {
    const root = rootRef.current as HTMLElement
    // At mount a normal-flow child gives the fractional content size, including scrollbar gutters.
    const initialSize = initialSizeRef.current && getComputedStyle(initialSizeRef.current)
    const style = getComputedStyle(root)

    function measure(
      axis: 'height' | 'width',
      clientSize: number,
      padding: number,
      borders: number
    ) {
      const paddingBox = style[axis].endsWith('px')
        ? Number.parseFloat(style[axis]) - borders
        : clientSize
      // clientWidth and clientHeight exclude gutters but round to integer pixels.
      const available =
        clientSize && Math.abs(paddingBox - clientSize) > 0.5 ? clientSize : paddingBox

      return Number(initialSize?.[axis].replace(/px$/, '')) || available - padding
    }

    return {
      height: measure(
        'height',
        root.clientHeight,
        (Number.parseFloat(style.paddingTop) || 0) + (Number.parseFloat(style.paddingBottom) || 0),
        (Number.parseFloat(style.borderTopWidth) || 0) +
          (Number.parseFloat(style.borderBottomWidth) || 0)
      ),
      width: measure(
        'width',
        root.clientWidth,
        (Number.parseFloat(style.paddingLeft) || 0) + (Number.parseFloat(style.paddingRight) || 0),
        (Number.parseFloat(style.borderLeftWidth) || 0) +
          (Number.parseFloat(style.borderRightWidth) || 0)
      )
    }
  }, [])

  useLayoutEffect(() => {
    if (frozen || latestSize.current === null) {
      return
    }

    // This render may also have resized Root before ResizeObserver delivers its next entry.
    const { height, width } = measureContentBox()
    commitLayout(width || latestSize.current.width, height || latestSize.current.height)
  }, [commitLayout, frozen, layout, measureContentBox, tracks])

  useLayoutEffect(() => {
    const root = rootRef.current as HTMLElement
    const { height, width } = measureContentBox()

    if (width > 0) {
      commitLayout(width, height)
    }
    setCanRenderTiles(true)

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0] as ResizeObserverEntry
      const contentBoxSize = entry.contentBoxSize[0] as ResizeObserverSize
      commitLayout(contentBoxSize.inlineSize, contentBoxSize.blockSize)
    })

    observer.observe(root)

    return () => observer.disconnect()
  }, [commitLayout, measureContentBox])

  useLayoutEffect(() => {
    if (!layoutState.transitionsSuppressed) {
      return
    }

    const root = rootRef.current as HTMLElement
    const animationFrame = requestAnimationFrame(() => {
      root.getBoundingClientRect()
      setLayoutState((currentState) => ({ ...currentState, transitionsSuppressed: false }))
    })

    return () => cancelAnimationFrame(animationFrame)
  }, [layoutState.geometries, layoutState.transitionsSuppressed])

  const completeGeometryTransition = useCallback(
    (area: string, property: TilesGeometryProperty) => {
      setLayoutState((currentState) => {
        const currentProperties = currentState.movingProperties.get(area)

        if (currentProperties === undefined || !currentProperties.has(property)) {
          return currentState
        }

        const nextProperties = new Set(currentProperties)
        const movingProperties = new Map(currentState.movingProperties)

        nextProperties.delete(property)

        if (nextProperties.size === 0) {
          movingProperties.delete(area)
        } else {
          movingProperties.set(area, nextProperties)
        }

        return {
          ...currentState,
          movingProperties
        }
      })
    },
    []
  )
  const context = useMemo<TilesRootContextValue>(
    () => ({
      baseGeometries: compiledLayouts.get('base') as ReadonlyMap<string, TilesGeometry>,
      completeGeometryTransition,
      layoutState,
      separatorBlockEndClassName: TILES_SEPARATOR_BLOCK_END_CLASS_NAMES[border],
      separatorColor,
      separatorInlineEndClassName: TILES_SEPARATOR_INLINE_END_CLASS_NAMES[border]
    }),
    [border, compiledLayouts, completeGeometryTransition, layoutState, separatorColor]
  )
  const element = useRender({
    defaultTagName: 'div',
    props: mergeProps<'div'>(
      {
        className: `isolate min-h-0 min-w-0 bg-background text-foreground`
      },
      props,
      {
        className: effectiveTheme
      },
      {
        children: canRenderTiles ? (
          children
        ) : (
          <div aria-hidden className="h-full w-full shrink-0" ref={initialSizeRef} />
        ),
        className: mergeProps<'div'>(
          { className: 'tiles-layout-defaults border-border' },
          { className: TILES_ROOT_BORDER_CLASS_NAMES[perimeter] }
        ).className,
        'data-animating': layoutState.movingProperties.size > 0 ? '' : undefined,
        'data-layout': layoutState.layoutKey,
        style: {
          boxSizing: 'border-box',
          contain: 'layout',
          position: 'relative',
          transitionDuration: 'var(--tiles-layout-duration, 200ms)',
          transitionProperty: 'none',
          transitionTimingFunction: 'var(--tiles-layout-easing, cubic-bezier(0.22, 1, 0.36, 1))'
        }
      } as useRender.ElementProps<'div'>
    ),
    ref: rootRef,
    render,
    state: {}
  })

  return <tilesRootContext.Provider value={context}>{element}</tilesRootContext.Provider>
}
