import { mergeProps } from '@base-ui/react/merge-props'
import { type ComponentPropsWithRef, type ReactElement } from 'react'

import {
  loadingCoverPlaybackContext,
  type LoadingCoverPlaybackContextValue
} from '../constants/loadingCoverPlaybackContext'

interface LoadingCoverSurfaceProps extends ComponentPropsWithRef<'div'> {
  playback: LoadingCoverPlaybackContextValue
  'data-reveal-overlay-surface'?: string
}

export function LoadingCoverSurface({
  playback,
  children,
  ...props
}: LoadingCoverSurfaceProps): ReactElement {
  const overlay = props['data-reveal-overlay-surface'] !== undefined

  return (
    <div
      {...mergeProps<'div'>(
        { className: 'pointer-events-none flex size-full items-center justify-center select-none' },
        props,
        {
          'aria-hidden': 'true',
          className: overlay
            ? 'bg-background text-foreground [&_[data-reveal-copy]]:flex'
            : 'invisible bg-transparent',
          inert: true
        }
      )}
    >
      <loadingCoverPlaybackContext.Provider value={overlay ? playback : {}}>
        {children}
      </loadingCoverPlaybackContext.Provider>
    </div>
  )
}
