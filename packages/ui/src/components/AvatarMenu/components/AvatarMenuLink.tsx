import { NavigationMenu as BaseUiNavigationMenu } from '@base-ui/react/navigation-menu'
import { useContext, type ComponentPropsWithRef, type ReactElement } from 'react'
import { twMerge } from 'tailwind-merge'

import { PopupSurfaceItem, type PopupSurfaceItemIcon } from '../../PopupSurface'
import { avatarMenuContext, type AvatarMenuContextValue } from '../constants/avatarMenuContext'
import { avatarMenuRowVariants } from '../constants/avatarMenuRowVariants'

export type AvatarMenuLinkState = BaseUiNavigationMenu.Link.State
export type AvatarMenuLinkProps = BaseUiNavigationMenu.Link.Props & {
  icon: PopupSurfaceItemIcon
}

export function AvatarMenuLink({
  children,
  className,
  closeOnClick = true,
  icon,
  render,
  style,
  ...props
}: AvatarMenuLinkProps): ReactElement {
  const { popupSize } = useContext(avatarMenuContext) as AvatarMenuContextValue

  return (
    <BaseUiNavigationMenu.Link
      {...props}
      className={(state) =>
        twMerge(
          `w-max min-w-full outline-none data-[popup-surface-item]:min-h-0 data-[popup-surface-item]:p-0`,
          avatarMenuRowVariants({ size: popupSize }),
          typeof className === 'function' ? className(state) : className
        )
      }
      closeOnClick={closeOnClick}
      render={(elementProps, state) => (
        <PopupSurfaceItem
          {...(elementProps as ComponentPropsWithRef<'div'>)}
          contentInset="start"
          icon={icon}
          iconPosition="start"
          render={
            typeof render === 'function'
              ? (surfaceProps) => render(surfaceProps as ComponentPropsWithRef<'a'>, state)
              : (render ?? <a />)
          }
          reveal={state.active ? true : undefined}
          size={popupSize}
        >
          {children}
        </PopupSurfaceItem>
      )}
      style={style}
    >
      {children}
    </BaseUiNavigationMenu.Link>
  )
}
