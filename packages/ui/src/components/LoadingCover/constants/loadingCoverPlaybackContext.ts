import { createContext } from 'react'

import { type LogoIconProps } from '../../LogoIcon'

export type LoadingCoverPlaybackContextValue = Pick<
  LogoIconProps,
  'animationState' | 'loop' | 'onPlaybackComplete'
>

export const loadingCoverPlaybackContext = createContext<LoadingCoverPlaybackContextValue>({})
