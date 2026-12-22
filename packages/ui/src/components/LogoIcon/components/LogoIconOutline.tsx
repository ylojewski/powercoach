import { type ReactElement } from 'react'

import { LOGO_ICON_PATHS } from '../constants/logoIconPaths'

export function LogoIconOutline(): ReactElement {
  return (
    <g
      fill="#010103"
      stroke="#010103"
      strokeWidth="30"
      strokeLinejoin="miter"
      strokeMiterlimit="4.5"
    >
      <path d={LOGO_ICON_PATHS.L1} />
      <path d={LOGO_ICON_PATHS.L2} />
      <path d={LOGO_ICON_PATHS.L3} />
      <path d="M250.5009092 270L279.6660606 250L421.6660606 250L428.3339394 266L382.5081825 366L347.5100008 390L250.5100008 390L228.5136375 438L148.3094712 493Z" />
      <path stroke="none" d="M228.5399241 235L302.5399241 235L281.0018183 282L207.0018183 282Z" />
    </g>
  )
}
