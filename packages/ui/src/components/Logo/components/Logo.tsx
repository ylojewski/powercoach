import { mergeProps } from '@base-ui/react/merge-props'
import { type VariantProps } from 'class-variance-authority'
import { type ReactElement, type SVGProps } from 'react'

import { LOGO_COLLECTION } from '../constants/logoCollection'
import { logoVariants } from '../constants/logoVariants'
import { LogoFaces } from './LogoFaces'
import { LogoGlossy } from './LogoGlossy'
import { LogoOutline } from './LogoOutline'

export interface LogoProps extends VariantProps<typeof logoVariants>, SVGProps<SVGSVGElement> {
  animationState?: 'idle' | 'running' | 'paused'
  loop?: boolean
}

export function Logo({
  animationState = 'idle',
  loop = false,
  variant = 'black-outline',
  ...props
}: LogoProps): ReactElement {
  const svgProps = mergeProps<'svg'>({ className: logoVariants({ variant }) }, props)

  if (variant === 'animated') {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="1920"
        height="1080"
        viewBox="0 0 2560 1440"
        {...svgProps}
      >
        <LogoGlossy animationState={animationState} loop={loop} />
      </svg>
    )
  }

  const { coach, outline, power } = LOGO_COLLECTION[variant]

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="2172"
      height="724"
      viewBox="0 0 2172 724"
      {...svgProps}
    >
      {outline && <LogoOutline color={outline} />}
      <LogoFaces power={power} coach={coach} />
    </svg>
  )
}
