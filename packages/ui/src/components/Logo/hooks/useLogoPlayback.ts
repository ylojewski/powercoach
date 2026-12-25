import { useLayoutEffect, useState, type AnimationEvent } from 'react'

interface UseLogoPlaybackResult {
  active: boolean
  onAnimationEnd: (event: Pick<AnimationEvent<SVGGElement>, 'currentTarget' | 'target'>) => void
}

export function useLogoPlayback(
  animationState: 'idle' | 'paused' | 'running'
): UseLogoPlaybackResult {
  const [phase, setPhase] = useState(animationState === 'running' ? 'playing' : 'ready')

  useLayoutEffect(() => {
    if (animationState === 'idle') setPhase('ready')
    if (animationState === 'running' && phase === 'ready') setPhase('playing')
  }, [animationState, phase])

  return {
    active: phase === 'playing',
    onAnimationEnd(event) {
      // Only the framing animation owns completion. Child effects finish independently.
      if (event.currentTarget === event.target) setPhase('complete')
    }
  }
}
