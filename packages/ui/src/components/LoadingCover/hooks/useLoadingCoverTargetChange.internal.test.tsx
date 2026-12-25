import { renderHook } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import {
  useLoadingCoverTargetChange,
  type UseLoadingCoverTargetChangeProps
} from './useLoadingCoverTargetChange'

describe('useLoadingCoverTargetChange', () => {
  it('settles only active targets and keeps direction changes silent even during a placement change', () => {
    const onReachTarget = vi.fn()
    const hidden: UseLoadingCoverTargetChangeProps = {
      blocked: false,
      direction: 'left-to-right',
      fullscreen: false,
      onReachTarget,
      revealTarget: false,
      visualState: 'hidden'
    }
    const view = renderHook(useLoadingCoverTargetChange, { initialProps: hidden })

    view.rerender({ ...hidden, direction: 'top-to-bottom' })
    view.rerender({ ...hidden, revealTarget: true, visualState: 'unrevealing' })
    view.rerender({ ...hidden, blocked: true, fullscreen: true, visualState: 'unrevealing' })
    expect(onReachTarget).not.toHaveBeenCalled()

    view.rerender({
      ...hidden,
      direction: 'top-to-bottom',
      revealTarget: true,
      visualState: 'revealing'
    })
    expect(onReachTarget).toHaveBeenLastCalledWith(true, false)

    view.rerender({ ...hidden, visualState: 'unrevealing' })
    expect(onReachTarget).toHaveBeenLastCalledWith(false, false)

    view.rerender({ ...hidden, fullscreen: true, visualState: 'unrevealing' })
    expect(onReachTarget).toHaveBeenLastCalledWith(false, true)
    expect(onReachTarget).toHaveBeenCalledTimes(3)
  })
})
