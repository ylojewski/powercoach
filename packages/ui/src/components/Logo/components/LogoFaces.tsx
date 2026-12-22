import { type ReactElement } from 'react'

import { LOGO_PATHS } from '../constants/logoPaths'

interface LogoFacesProps {
  power: string
  coach: string
}

export function LogoFaces({ power, coach }: LogoFacesProps): ReactElement {
  return (
    <g>
      <path d={LOGO_PATHS.L1} fill={power} fillRule="evenodd" />
      <path d={LOGO_PATHS.L2} fill={power} fillRule="evenodd" />
      <path d={LOGO_PATHS.L3} fill={power} fillRule="evenodd" />
      <path d={LOGO_PATHS.P} fill={power} fillRule="evenodd" />
      <path d={LOGO_PATHS.O1} fill={power} fillRule="evenodd" />
      <path d={LOGO_PATHS.W} fill={power} fillRule="evenodd" />
      <path d={LOGO_PATHS.E} fill={power} fillRule="evenodd" />
      <path d={LOGO_PATHS.R} fill={power} fillRule="evenodd" />
      <path d={LOGO_PATHS.C1} fill={coach} fillRule="evenodd" />
      <path d={LOGO_PATHS.O2} fill={coach} fillRule="evenodd" />
      <path d={LOGO_PATHS.A} fill={coach} fillRule="evenodd" />
      <path d={LOGO_PATHS.C2} fill={coach} fillRule="evenodd" />
      <path d={LOGO_PATHS.H} fill={coach} fillRule="evenodd" />
      <path d={LOGO_PATHS.R3} fill={coach} fillRule="evenodd" />
      <path d={LOGO_PATHS.R2} fill={coach} fillRule="evenodd" />
      <path d={LOGO_PATHS.R1} fill={coach} fillRule="evenodd" />
    </g>
  )
}
