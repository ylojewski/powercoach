import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { useLogoPlayback } from './useLogoPlayback'

describe('useLogoPlayback', () => {
  it('disarms the timeline on its own end event until the next reset', () => {
    const focus = document.createElementNS('http://www.w3.org/2000/svg', 'g')
    const child = document.createElementNS('http://www.w3.org/2000/svg', 'path')
    const { result, rerender } = renderHook(
      (command: 'idle' | 'paused' | 'running') => useLogoPlayback(command),
      { initialProps: 'running' }
    )

    act(() => result.current.onAnimationEnd({ currentTarget: focus, target: child }))
    expect(result.current.active).toBe(true)
    act(() => result.current.onAnimationEnd({ currentTarget: focus, target: focus }))
    rerender('paused')
    rerender('running')
    expect(result.current.active).toBe(false)
    rerender('idle')
    rerender('running')
    expect(result.current.active).toBe(true)
  })
})
