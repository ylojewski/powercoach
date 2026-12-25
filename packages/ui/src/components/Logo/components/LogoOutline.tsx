import { type ReactElement } from 'react'

import { LOGO_PATHS } from '../constants/logoPaths'
import { LogoBars } from './LogoBars'

interface LogoOutlineProps {
  color: string
  gate?: string
}

export function LogoOutline({ color, gate }: LogoOutlineProps): ReactElement {
  const initial = (
    <path d="M250.5009092 270L279.6660606 250L421.6660606 250L428.3339394 266L382.5081825 366L347.5100008 390L250.5100008 390L228.5136375 438L148.3094712 493Z" />
  )
  const name = (
    <>
      <path d="M434.8348486 278L464 258L594 258L600.6678789 274L536.5118192 414L501.5136375 438L361.5136375 438Z" />
      <path d={LOGO_PATHS.W} />
      <path d={LOGO_PATHS.E} />
      <path d="M986 258L1136 258L1142.6678789 274L1099.1334098 369L1068.5100008 390L1108.5690062 486.1241344L988.5100008 390L980.5100008 390L958.5136375 438L903.5136375 438Z" />
      <path d="M1152.8348486 278L1182 258L1310 258L1227.5136375 438L1100.5136375 438L1090.5118192 414Z" />
      <path d="M1312.8348486 278L1342 258L1472 258L1478.6678789 274L1414.5118192 414L1379.5136375 438L1239.5136375 438Z" />
      <path d="M1488.8348486 278L1518 258L1662 258L1579.5136375 438L1524.5136375 438L1547.426516 388L1493.426516 388L1470.5136375 438L1415.5136375 438Z" />
      <path d="M1664.8348486 278L1694 258L1822 258L1739.5136375 438L1612.5136375 438L1602.5118192 414Z" />
      <path d="M1834 258L1889 258L1859.213258 323L1909.213258 323L1942.6660606 250L1997.6660606 250L1911.5136375 438L1831.3094712 493L1875.7604554 396L1825.7604554 396L1806.5136375 438L1751.5136375 438Z" />
    </>
  )
  const initialJoin = (
    <path stroke="none" d="M228.5399241 235L302.5399241 235L281.0018183 282L207.0018183 282Z" />
  )
  const joins = (
    <>
      <path
        stroke="none"
        d="M1290.8738635 243L1364.8738635 243L1343.3357578 290L1269.3357578 290Z"
      />
      <path
        stroke="none"
        d="M1642.8738635 243L1716.8738635 243L1695.3357578 290L1621.3357578 290Z"
      />
      <path
        stroke="none"
        d="M1392.1778797 406L1466.1778797 406L1444.6397739 453L1370.6397739 453Z"
      />
      <path stroke="none" d="M514.1778797 406L588.1778797 406L566.6397739 453L492.6397739 453Z" />
      <path
        stroke="none"
        d="M1568.1778797 406L1642.1778797 406L1620.6397739 453L1546.6397739 453Z"
      />
    </>
  )

  return (
    <g fill={color} stroke={color} strokeWidth="30" strokeLinejoin="miter" strokeMiterlimit="4.5">
      {gate ? (
        <>
          <LogoBars side="left" />
          <g className="pc-intro-letter-in">
            <g className="pc-intro-initial">
              <g className="pc-intro-emblem-open">
                <g clipPath={gate}>
                  <g className="pc-intro-emblem-pin">
                    {initial}
                    {initialJoin}
                  </g>
                </g>
              </g>
            </g>
          </g>
          <g className="pc-intro-name-open">
            <g clipPath={gate}>
              <g className="pc-intro-name-pin">
                {name}
                {joins}
              </g>
            </g>
          </g>
          <LogoBars side="right" />
        </>
      ) : (
        <>
          <path d={LOGO_PATHS.L1} />
          <path d={LOGO_PATHS.L2} />
          <path d={LOGO_PATHS.L3} />
          {initial}
          {name}
          <path d={LOGO_PATHS.R3} />
          <path d={LOGO_PATHS.R2} />
          <path d={LOGO_PATHS.R1} />
          {initialJoin}
          {joins}
        </>
      )}
    </g>
  )
}
