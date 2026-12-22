import { mergeProps } from '@base-ui/react/merge-props'
import { type VariantProps } from 'class-variance-authority'
import { type ReactElement, type SVGProps } from 'react'

import HistoricalLogo from '@/src/assets/logo.svg?react'

import { LOGO_COLLECTION } from '../constants/logoCollection'
import { logoVariants } from '../constants/logoVariants'
import { LogoFaces } from './LogoFaces'
import { LogoGlossy } from './LogoGlossy'
import { LogoOutline } from './LogoOutline'

export interface LogoProps extends VariantProps<typeof logoVariants>, SVGProps<SVGSVGElement> {}

export function Logo({ variant, ...props }: LogoProps): ReactElement {
  const svgProps = mergeProps<'svg'>(props, { className: logoVariants({ variant }) })

  if (variant === undefined || variant === null || variant === 'black' || variant === 'white') {
    return <HistoricalLogo {...svgProps} />
  }

  const { background, power, coach } = LOGO_COLLECTION[variant]

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="2172"
      height="724"
      viewBox="0 0 2172 724"
      {...svgProps}
    >
      {background && <rect x="0" y="0" width="2172" height="724" fill={background} />}
      {variant === 'flat-outlined' && <LogoOutline />}
      {power === null ? <LogoGlossy /> : <LogoFaces power={power} coach={coach} />}
    </svg>
  )
}
