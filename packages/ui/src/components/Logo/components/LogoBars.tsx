import { type ReactElement } from 'react'

import { LOGO_BARS } from '../constants/logoBars'

interface LogoBarsProps {
  side: 'left' | 'right'
  fill?: string
}

export function LogoBars({ side, fill }: LogoBarsProps): ReactElement {
  return (
    <>
      {LOGO_BARS[side].map(({ path, enter, move }) => (
        <g key={path} className={enter}>
          <g className={move}>
            <path d={path} fill={fill} />
          </g>
        </g>
      ))}
    </>
  )
}
