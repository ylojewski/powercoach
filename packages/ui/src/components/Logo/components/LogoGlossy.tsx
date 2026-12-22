import { useId, type ReactElement } from 'react'

import { LOGO_PATHS } from '../constants/logoPaths'
import { LOGO_REFLECTIONS } from '../constants/logoReflections'
import { LogoFaces } from './LogoFaces'
import { LogoOutline } from './LogoOutline'

export function LogoGlossy(): ReactElement {
  const id = useId()
  return (
    <>
      <defs>
        <linearGradient
          id={`${id}-gold`}
          x1="0"
          y1="218"
          x2="0"
          y2="498"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#ffb900" stopOpacity="1" />
          <stop offset="0.11" stopColor="#ffad00" stopOpacity="1" />
          <stop offset="0.32" stopColor="#ffb106" stopOpacity="1" />
          <stop offset="0.47" stopColor="#ffac00" stopOpacity="1" />
          <stop offset="0.53" stopColor="#ffab00" stopOpacity="1" />
          <stop offset="0.76" stopColor="#ffb204" stopOpacity="1" />
          <stop offset="0.88" stopColor="#ffab00" stopOpacity="1" />
          <stop offset="1" stopColor="#ffbc0b" stopOpacity="1" />
        </linearGradient>
        <linearGradient
          id={`${id}-ice`}
          x1="0"
          y1="218"
          x2="0"
          y2="498"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#ffffff" stopOpacity="1" />
          <stop offset="0.2" stopColor="#ffffff" stopOpacity="1" />
          <stop offset="0.44" stopColor="#ffffff" stopOpacity="1" />
          <stop offset="0.55" stopColor="#ffffff" stopOpacity="1" />
          <stop offset="0.77" stopColor="#ffffff" stopOpacity="1" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="1" />
        </linearGradient>
        <radialGradient id={`${id}-reflection`}>
          <stop offset="0" stopColor="#fff" stopOpacity="1" />
          <stop offset="0.22" stopColor="#fff" stopOpacity="0.98" />
          <stop offset="0.4" stopColor="#ffffb3" stopOpacity="0.9" />
          <stop offset="0.58" stopColor="#ffed34" stopOpacity="0.64" />
          <stop offset="0.79" stopColor="#ffdb00" stopOpacity="0.33" />
          <stop offset="1" stopColor="#ffcd08" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-gleam`}>
          <stop offset="0" stopColor="#fffb68" stopOpacity="0.72" />
          <stop offset="0.28" stopColor="#ffe317" stopOpacity="0.5" />
          <stop offset="0.6" stopColor="#ffd400" stopOpacity="0.24" />
          <stop offset="1" stopColor="#ffc500" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-cold`}>
          <stop offset="0" stopColor="#ffffff" stopOpacity="1" />
          <stop offset="0.28" stopColor="#ffffff" stopOpacity="1" />
          <stop offset="1" stopColor="#fcfeff" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-silver`}>
          <stop offset="0" stopColor="#fff" stopOpacity="0.65" />
          <stop offset="0.38" stopColor="#f8faff" stopOpacity="0.28" />
          <stop offset="1" stopColor="#eef5ff" stopOpacity="0" />
        </radialGradient>

        {LOGO_REFLECTIONS.map(({ letter }) => (
          <clipPath id={`${id}-clip-${letter}`} key={letter}>
            <path clipRule="evenodd" d={LOGO_PATHS[letter]} />
          </clipPath>
        ))}
      </defs>
      <LogoOutline />
      {LOGO_REFLECTIONS.map(({ letter, transform, glowRadius, flashRadius, silver }) => (
        <g key={letter} transform={transform}>
          <ellipse
            rx={glowRadius}
            ry="6.5"
            fill={`url(#${id}-${silver ? 'silver' : 'gleam'})`}
            opacity=".17"
          />
          <ellipse
            rx={flashRadius}
            ry="2.8"
            fill={`url(#${id}-${silver ? 'silver' : 'reflection'})`}
            opacity=".2"
          />
        </g>
      ))}
      <LogoFaces power={`url(#${id}-gold)`} coach={`url(#${id}-ice)`} />
      {LOGO_REFLECTIONS.map(({ letter, transform, radius, coldRadius, silver }) => (
        <g key={letter} clipPath={`url(#${id}-clip-${letter})`}>
          <g transform={transform}>
            <ellipse
              rx={radius}
              ry="18"
              cy="0"
              fill={`url(#${id}-${silver ? 'silver' : 'gleam'})`}
            />
            <ellipse
              rx={radius}
              ry="4.25"
              cy="1.25"
              fill={`url(#${id}-${silver ? 'cold' : 'reflection'})`}
            />
            <ellipse rx={coldRadius} ry="1.28" cy="1.26" fill={`url(#${id}-cold)`} />
          </g>
          {letter === 'W' && (
            <g transform="translate(777.14 234.3) rotate(-44.48)">
              <ellipse rx="54" ry="14" fill={`url(#${id}-gleam)`} />
              <ellipse rx="43" ry="3.3" cy="1" fill={`url(#${id}-reflection)`} />
            </g>
          )}
        </g>
      ))}
    </>
  )
}
