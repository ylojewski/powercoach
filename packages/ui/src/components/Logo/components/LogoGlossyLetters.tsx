import { type ReactElement } from 'react'

import { LOGO_PATHS } from '../constants/logoPaths'
import { LOGO_REFLECTIONS } from '../constants/logoReflections'
import { LogoFaces } from './LogoFaces'

interface LogoGlossyLettersProps {
  id: string
  segment: 'initial' | 'name' | 'all'
}

export function LogoGlossyLetters({ id, segment }: LogoGlossyLettersProps): ReactElement {
  const letters = LOGO_REFLECTIONS.filter(
    ({ letter }) => segment === 'all' || (segment === 'initial' ? letter === 'P' : letter !== 'P')
  )
  return (
    <>
      {letters.map(({ letter, transform, glowRadius, flashRadius, silver }) => (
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
      {segment === 'all' ? (
        <LogoFaces power={`url(#${id}-gold)`} coach={`url(#${id}-ice)`} />
      ) : (
        letters.map(({ letter, silver }) => (
          <path
            key={letter}
            d={LOGO_PATHS[letter]}
            fill={`url(#${id}-${silver ? 'ice' : 'gold'})`}
            fillRule="evenodd"
          />
        ))
      )}
      {letters.map(({ letter, transform, radius, coldRadius, silver }) => (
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
