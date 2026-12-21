import { renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { useTilesMotion } from './useTilesMotion'

describe('useTilesMotion', () => {
  let root: HTMLDivElement

  beforeEach(() => {
    root = document.body.appendChild(document.createElement('div'))
  })

  afterEach(() => {
    root.remove()
  })

  it('reads the current computed duration when each target is committed', () => {
    const { result } = renderHook(() => useTilesMotion({ current: root }))

    root.style.transitionDuration = '0s'
    expect(result.current()).toBe(false)

    root.style.transitionDuration = '0.2s'
    expect(result.current()).toBe(true)
  })

  it('resolves CSS time arithmetic when the computed duration still contains a variable', () => {
    const { result } = renderHook(() => useTilesMotion({ current: root }))

    root.style.transitionDuration = 'var(--tiles-layout-duration, 200ms)'
    root.style.setProperty('--tiles-layout-duration', 'calc(100ms - 100ms)')
    expect(result.current()).toBe(false)

    root.style.setProperty('--tiles-layout-duration', 'calc(0.5s - 100ms)')
    expect(result.current()).toBe(true)
  })
})
