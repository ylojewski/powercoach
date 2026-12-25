import { useLayoutEffect, useRef, useState, type AnimationEvent, type RefObject } from 'react'

export interface UseLogoIconPlaybackProps {
  animationState: 'paused' | 'running'
  loop: boolean
  onPlaybackComplete?: () => void
}

export interface UseLogoIconPlaybackResult {
  active: boolean
  focusRef: RefObject<SVGGElement | null>
  onAnimationEnd: (event: Pick<AnimationEvent<SVGGElement>, 'currentTarget' | 'target'>) => void
}

export function useLogoIconPlayback({
  animationState,
  loop,
  onPlaybackComplete
}: UseLogoIconPlaybackProps): UseLogoIconPlaybackResult {
  const focusRef = useRef<SVGGElement>(null)
  const [phase, setPhase] = useState(animationState === 'running' ? 'playing' : 'ready')
  const active = phase === 'playing'

  useLayoutEffect(() => {
    if (animationState === 'running' && phase === 'ready') {
      setPhase('playing')
    }
  }, [animationState, phase])

  useLayoutEffect(() => {
    const focus = focusRef.current
    if (!active || !focus) return

    // Read the CSS timeline before narrowing the repeat count. It excludes time spent paused.
    const iteration = focus.getAnimations?.()[0]?.effect?.getComputedTiming().currentIteration ?? 0
    focus.style.setProperty('--pc-loader-turns', loop ? 'infinite' : String(iteration + 1))
  }, [active, loop])

  return {
    active,
    focusRef,
    onAnimationEnd(event) {
      if (event.target !== event.currentTarget || !active || loop || animationState === 'paused')
        return

      setPhase('complete')
      onPlaybackComplete?.()
    }
  }
}
