import { mergeProps } from '@base-ui/react/merge-props'
import { useContext, type ComponentPropsWithRef, type ReactElement } from 'react'

import { LogoIcon } from '../../LogoIcon'
import { loadingCoverPlaybackContext } from '../constants/loadingCoverPlaybackContext'

export type LoadingCoverLogoProps = ComponentPropsWithRef<'svg'>

export type LoadingCoverLogoState = Record<string, never>

export function LoadingCoverLogo(props: LoadingCoverLogoProps): ReactElement {
  const playback = useContext(loadingCoverPlaybackContext)
  return (
    <LogoIcon
      {...mergeProps<'svg'>(
        {
          className: 'pointer-events-none block select-none',
          height: '4rem',
          width: '4rem'
        },
        props,
        {
          'aria-hidden': 'true',
          'data-loading-cover-logo': '',
          focusable: 'false',
          tabIndex: -1
        } as ComponentPropsWithRef<'svg'>
      )}
      {...playback}
      variant="animated"
    />
  )
}

// Declaration merging exposes the documented LoadingCover.Logo.* consumer types.
// eslint-disable-next-line @typescript-eslint/no-namespace
export namespace LoadingCoverLogo {
  export type Props = LoadingCoverLogoProps
  export type State = LoadingCoverLogoState
}
