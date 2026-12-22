import { type ReactElement } from 'react'

import { LOGO_ICON_PATHS } from '../constants/logoIconPaths'

interface LogoIconFacesProps {
  fill: string
}

export function LogoIconFaces({ fill }: LogoIconFacesProps): ReactElement {
  return (
    <g>
      <path d={LOGO_ICON_PATHS.L1} fill={fill} fillRule="evenodd" />
      <path d={LOGO_ICON_PATHS.L2} fill={fill} fillRule="evenodd" />
      <path d={LOGO_ICON_PATHS.L3} fill={fill} fillRule="evenodd" />
      <path d={LOGO_ICON_PATHS.P} fill={fill} fillRule="evenodd" />
    </g>
  )
}
