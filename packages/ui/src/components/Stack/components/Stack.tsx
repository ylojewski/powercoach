import { mergeProps } from '@base-ui/react/merge-props'
import {
  Children,
  Fragment,
  isValidElement,
  type ComponentPropsWithRef,
  type CSSProperties,
  type ReactElement,
  type ReactNode
} from 'react'

import { stackBoxVariants, type StackProfile } from '../constants/stackBoxVariants'
import { STACK_CHILDREN } from '../constants/stackChildren'

export interface StackProps extends ComponentPropsWithRef<'div'> {
  orientation?: 'vertical' | 'horizontal'
  profile?: StackProfile
  spacing?: 'auto' | number
}

export function Stack({
  children,
  orientation = 'vertical',
  profile: _profile,
  spacing = 'auto',
  ...props
}: StackProps): ReactElement {
  const rootProps = mergeProps<'div'>(
    { className: orientation === 'vertical' ? 'flex flex-col' : 'flex flex-row' },
    spacing === 'auto'
      ? {}
      : {
          className: 'gap-(--stack-spacing)',
          style: { '--stack-spacing': `${spacing}px` } as CSSProperties
        },
    props
  )

  const renderBox = (child: ReactNode): ReactNode => {
    const element = isValidElement<StackProps>(child) ? child : undefined
    // Children.map normalizes missing children to null. Portals also have no local box.
    if (!element && typeof child === 'object') {
      return child
    }
    if (element?.type === Fragment) {
      return Children.map(element.props.children, renderBox)
    }
    if (spacing !== 'auto') {
      return <div>{child}</div>
    }

    const match = STACK_CHILDREN.find(([component]) => component === element?.type)
    const profile = element?.type === Stack ? element.props.profile : match?.[1]

    return (
      <div
        className={stackBoxVariants({ orientation, profile: profile ?? 'neutral' })}
        data-stack-kind={match?.[2]}
      >
        {child}
      </div>
    )
  }

  return <div {...rootProps}>{Children.map(children, renderBox)}</div>
}
