import { useLayoutEffect, useMemo, useRef, useState } from 'react'

import { type LoadingCoverPlaybackContextValue } from '../constants/loadingCoverPlaybackContext'

interface UseLoadingCoverPlaybackProps {
  animationState: 'idle' | 'paused' | 'running'
  fullscreen: boolean
  onExit: () => void
  ready: boolean
  withdrawing: boolean
}

export function useLoadingCoverPlayback({
  animationState,
  fullscreen,
  onExit,
  ready,
  withdrawing
}: UseLoadingCoverPlaybackProps): LoadingCoverPlaybackContextValue {
  const [preference] = useState(() => window.matchMedia?.('(prefers-reduced-motion: reduce)'))
  const [reducedMotion, setReducedMotion] = useState(preference?.matches ?? false)
  const waiting = ready && animationState === 'running' && !reducedMotion
  // A new placement mounts a new visible icon, invalidating the previous completion.
  const request = useMemo(
    () => (waiting ? Symbol(fullscreen ? 'fullscreen' : 'local') : null),
    [fullscreen, waiting]
  )
  const activeRequest = useRef<symbol | null>(null)

  useLayoutEffect(() => {
    if (!preference) return
    const update = () => setReducedMotion(preference.matches)
    preference.addEventListener('change', update)
    return () => preference.removeEventListener('change', update)
  }, [preference])

  useLayoutEffect(() => {
    activeRequest.current = request
    if (ready && !waiting) onExit()
    return () => {
      activeRequest.current = null
    }
  }, [onExit, ready, request, waiting])

  if (withdrawing || reducedMotion) return { animationState: 'idle' }
  if (!request) return { animationState, loop: true }

  return {
    animationState,
    loop: false,
    onPlaybackComplete() {
      if (activeRequest.current !== request) return
      activeRequest.current = null
      onExit()
    }
  }
}
