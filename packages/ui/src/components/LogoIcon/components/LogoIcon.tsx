import { mergeProps } from '@base-ui/react/merge-props'
import { type VariantProps } from 'class-variance-authority'
import { type ReactElement, type SVGProps } from 'react'

import HistoricalLogoIcon from '@/src/assets/logo-icon.svg?react'

import { LOGO_ICON_COLLECTION } from '../constants/logoIconCollection'
import { logoIconVariants } from '../constants/logoIconVariants'
import { LogoIconFaces } from './LogoIconFaces'
import { LogoIconGlossy } from './LogoIconGlossy'
import { LogoIconOutline } from './LogoIconOutline'

export interface LogoIconProps
  extends VariantProps<typeof logoIconVariants>, SVGProps<SVGSVGElement> {}

export function LogoIcon({ variant, ...props }: LogoIconProps): ReactElement {
  const svgProps = mergeProps<'svg'>(props, { className: logoIconVariants({ variant }) })

  if (
    variant === undefined ||
    variant === null ||
    variant === 'foreground' ||
    variant === 'background'
  ) {
    return <HistoricalLogoIcon data-testid="logo-icon" {...svgProps} />
  }

  const { background, fill } = LOGO_ICON_COLLECTION[variant]

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      xmlnsXlink="http://www.w3.org/1999/xlink"
      width="426"
      height="426"
      viewBox="29 172 426 426"
      {...svgProps}
    >
      {background && <rect x="29" y="172" width="426" height="426" fill={background} />}
      {variant === 'flat-outlined' && <LogoIconOutline />}
      {fill === null ? <LogoIconGlossy /> : <LogoIconFaces fill={fill} />}
    </svg>
  )
}
