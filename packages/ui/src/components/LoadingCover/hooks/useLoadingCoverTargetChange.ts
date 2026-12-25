import { useLayoutEffect, useRef } from 'react'

import { type LoadingCoverVisualState } from '../components/LoadingCoverRoot'

export interface UseLoadingCoverTargetChangeProps {
  blocked: boolean
  direction: string
  fullscreen: boolean
  onReachTarget: (revealed: boolean, reportCompletion: boolean) => void
  revealTarget: boolean
  visualState: LoadingCoverVisualState
}

export function useLoadingCoverTargetChange({
  blocked,
  direction,
  fullscreen,
  onReachTarget,
  revealTarget,
  visualState
}: UseLoadingCoverTargetChangeProps): void {
  const previous = useRef({ direction, fullscreen })

  useLayoutEffect(() => {
    const directionChanged = previous.current.direction !== direction
    const placementChanged = previous.current.fullscreen !== fullscreen
    previous.current = { direction, fullscreen }

    if (!directionChanged && !placementChanged) return

    // A portal change remounts RevealAnimation at its target without a transition.
    // A direction change also reaches the target, but must remain silent.
    if (visualState === 'revealing' && revealTarget) {
      onReachTarget(true, !directionChanged)
    }

    if (visualState === 'unrevealing' && !revealTarget && !blocked) {
      onReachTarget(false, !directionChanged)
    }
  }, [blocked, direction, fullscreen, onReachTarget, revealTarget, visualState])
}
