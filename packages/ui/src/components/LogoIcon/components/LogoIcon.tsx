import { mergeProps } from '@base-ui/react/merge-props'
import { type VariantProps } from 'class-variance-authority'
import { type ReactElement, type SVGProps } from 'react'

import { LOGO_ICON_COLLECTION } from '../constants/logoIconCollection'
import { logoIconVariants } from '../constants/logoIconVariants'
import { LogoIconFaces } from './LogoIconFaces'
import { LogoIconLoader } from './LogoIconLoader'
import { LogoIconOutline } from './LogoIconOutline'

export interface LogoIconProps
  extends VariantProps<typeof logoIconVariants>, SVGProps<SVGSVGElement> {
  animationState?: 'idle' | 'running' | 'paused'
  loop?: boolean
  onPlaybackComplete?: () => void
}

export function LogoIcon({
  animationState = 'idle',
  loop = false,
  onPlaybackComplete,
  variant = 'black-outline',
  ...props
}: LogoIconProps): ReactElement {
  const svgProps = mergeProps<'svg'>({ className: logoIconVariants({ variant }) }, props)
  const animated = variant === 'animated'
  const { fill, outline } = LOGO_ICON_COLLECTION[animated ? 'current-color' : variant]

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="426"
      height="426"
      viewBox={animated ? '0 0 426 426' : '29 172 426 426'}
      {...svgProps}
    >
      {outline && <LogoIconOutline color={outline} />}
      {animated ? (
        <g transform="translate(-29 -172)" fill="currentColor">
          {animationState === 'idle' ? (
            <LogoIconFaces fill={fill} />
          ) : (
            <LogoIconLoader
              animationState={animationState}
              loop={loop}
              onPlaybackComplete={onPlaybackComplete}
            />
          )}
        </g>
      ) : (
        <LogoIconFaces fill={fill} />
      )}
    </svg>
  )
}
