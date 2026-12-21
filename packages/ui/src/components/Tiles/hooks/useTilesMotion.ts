import { useCallback, type RefObject } from 'react'

export function useTilesMotion(rootRef: RefObject<HTMLElement | null>): () => boolean {
  return useCallback(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return false
    }

    const rootStyle = getComputedStyle(rootRef.current as HTMLElement)
    let duration = rootStyle.transitionDuration

    // Some CSSOM implementations leave var() unresolved. Let the CSS parser simplify
    // the configured time, including calculations that combine seconds and milliseconds.
    if (duration.startsWith('var(')) {
      const style = document.createElement('div').style
      style.transitionDuration = rootStyle.getPropertyValue('--tiles-layout-duration') || '200ms'
      duration = style.transitionDuration
    }

    return Number.parseFloat(duration.replace('calc(', '')) > 0
  }, [rootRef])
}
