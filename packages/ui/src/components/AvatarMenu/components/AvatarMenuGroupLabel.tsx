import {
  useContext,
  type ComponentPropsWithRef,
  type CSSProperties,
  type ReactElement,
  type ReactNode
} from 'react'
import { twMerge } from 'tailwind-merge'

import { Heading } from '../../Heading'
import { PopupSurfaceGroupLabel, type PopupSurfaceGroupLabelProps } from '../../PopupSurface'
import { avatarMenuContext, type AvatarMenuContextValue } from '../constants/avatarMenuContext'
import { avatarMenuGroupContext } from '../constants/avatarMenuGroupContext'
import { avatarMenuRowVariants } from '../constants/avatarMenuRowVariants'

export type AvatarMenuGroupLabelState = Record<string, never>

export type AvatarMenuGroupLabelProps = Omit<
  PopupSurfaceGroupLabelProps,
  'children' | 'className' | 'render' | 'style'
> & {
  children: ReactNode
  className?: string | ((state: AvatarMenuGroupLabelState) => string | undefined)
  render?:
    | ReactElement
    | ((props: ComponentPropsWithRef<'div'>, state: AvatarMenuGroupLabelState) => ReactElement)
  style?: CSSProperties | ((state: AvatarMenuGroupLabelState) => CSSProperties | undefined)
}

export function AvatarMenuGroupLabel({
  children,
  className,
  id,
  render,
  style,
  ...props
}: AvatarMenuGroupLabelProps): ReactElement {
  const { popupSize } = useContext(avatarMenuContext) as AvatarMenuContextValue
  const groupContext = useContext(avatarMenuGroupContext)
  const groupLabelId = id ?? groupContext?.groupLabelId
  const consumerClassName = typeof className === 'function' ? className({}) : className
  const consumerStyle = typeof style === 'function' ? style({}) : style

  return (
    <Heading
      {...(props as ComponentPropsWithRef<'span'>)}
      className={twMerge(
        'flex items-center py-0',
        avatarMenuRowVariants({ size: popupSize }),
        consumerClassName
      )}
      id={groupLabelId}
      render={(headingProps) => (
        <PopupSurfaceGroupLabel
          {...(headingProps as ComponentPropsWithRef<'div'>)}
          render={
            typeof render === 'function'
              ? (surfaceProps) => render(surfaceProps, {})
              : (render ?? <div />)
          }
        />
      )}
      size={popupSize}
      style={consumerStyle}
      tone="muted"
    >
      {children}
    </Heading>
  )
}
