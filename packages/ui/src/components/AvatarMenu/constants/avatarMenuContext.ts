import { createContext } from 'react'

import { type AvatarSize } from '../../Avatar'
import { type PopupSurfaceSize } from '../../PopupSurface'

export type AvatarMenuActivationDirection = 'down' | 'left' | 'right' | 'up' | null

export interface AvatarMenuPositioningAnchor {
  contextElement: HTMLButtonElement
  getBoundingClientRect: () => DOMRect
}

export interface AvatarMenuContextValue {
  activationDirection: AvatarMenuActivationDirection
  avatarSize: AvatarSize
  controlled: boolean
  disableTranslation: boolean
  orientation: 'horizontal' | 'vertical'
  popupSize: PopupSurfaceSize
  positioningAnchor: AvatarMenuPositioningAnchor | null
  positioningTriggerActive: boolean
  registerTrigger: (value: unknown, element: HTMLButtonElement | null) => void
  setPositioningTrigger: (element: HTMLButtonElement, active: boolean, open: boolean) => void
}

export const avatarMenuContext = createContext<AvatarMenuContextValue | undefined>(undefined)
