import { act, renderHook } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { useLogoIconPlayback, type UseLogoIconPlaybackProps } from './useLogoIconPlayback'

describe('useLogoIconPlayback', () => {
  it('limits the existing CSS timeline to the current iteration, including a paused turn', () => {
    const onPlaybackComplete = vi.fn()
    const focus = document.createElementNS('http://www.w3.org/2000/svg', 'g')
    const getComputedTiming = vi.fn(() => ({ currentIteration: 3 }))
    Object.assign(focus, { getAnimations: () => [{ effect: { getComputedTiming } }] })
    const event = { currentTarget: focus, target: focus }
    const { result, rerender } = renderHook(
      (props: UseLogoIconPlaybackProps) => useLogoIconPlayback(props),
      { initialProps: { animationState: 'paused', loop: true, onPlaybackComplete } }
    )
    result.current.focusRef.current = focus

    rerender({ animationState: 'running', loop: true, onPlaybackComplete })
    expect(focus.style.getPropertyValue('--pc-loader-turns')).toBe('infinite')
    act(() => result.current.onAnimationEnd(event))

    rerender({ animationState: 'paused', loop: false, onPlaybackComplete })
    expect(focus.style.getPropertyValue('--pc-loader-turns')).toBe('4')
    act(() => result.current.onAnimationEnd(event))

    rerender({ animationState: 'running', loop: false, onPlaybackComplete })
    act(() => result.current.onAnimationEnd({ ...event, target: document.createElement('span') }))
    expect(onPlaybackComplete).not.toHaveBeenCalled()

    act(() => result.current.onAnimationEnd(event))
    expect(result.current.active).toBe(false)
    act(() => result.current.onAnimationEnd(event))
    expect(onPlaybackComplete).toHaveBeenCalledTimes(1)
  })

  it('clears the active timeline even without a completion listener', () => {
    const focus = document.createElementNS('http://www.w3.org/2000/svg', 'g')
    const { result } = renderHook(() =>
      useLogoIconPlayback({ animationState: 'running', loop: false })
    )

    act(() =>
      result.current.onAnimationEnd({
        currentTarget: focus,
        target: focus
      })
    )

    expect(result.current.active).toBe(false)
  })
})
