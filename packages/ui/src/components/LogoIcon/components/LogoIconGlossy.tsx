import { useId, type ReactElement } from 'react'

import { LOGO_ICON_PATHS } from '../constants/logoIconPaths'
import { LogoIconFaces } from './LogoIconFaces'
import { LogoIconOutline } from './LogoIconOutline'

export function LogoIconGlossy(): ReactElement {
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

        <clipPath id={`${id}-clip-P`}>
          <path clipRule="evenodd" d={LOGO_ICON_PATHS.P} />
        </clipPath>
        <pattern
          id={`${id}-lumiere`}
          x="0"
          y="0"
          width="852"
          height="852"
          patternUnits="userSpaceOnUse"
        >
          <use xlinkHref={`#${id}-dessin`} />
        </pattern>
      </defs>
      <g id={`${id}-dessin`}>
        <LogoIconOutline />
        <g>
          <g transform="translate(312.6660606 250)">
            <ellipse rx="53.720000000000006" ry="6.5" fill={`url(#${id}-gleam)`} opacity=".17" />
            <ellipse rx="46.61" ry="2.8" fill={`url(#${id}-reflection)`} opacity=".2" />
          </g>
        </g>

        <LogoIconFaces fill={`url(#${id}-gold)`} />
        <g clipPath={`url(#${id}-clip-P)`}>
          <g transform="translate(312.6660606 250)">
            <ellipse rx="79" ry="18" cy="0" fill={`url(#${id}-gleam)`} />
            <ellipse rx="79" ry="4.25" cy="1.25" fill={`url(#${id}-reflection)`} />
            <ellipse rx="47.4" ry="1.28" cy="1.26" fill={`url(#${id}-cold)`} />
          </g>
        </g>
      </g>
      <path d="M272 241H400V275H247Z" fill={`url(#${id}-lumiere) none`} />
    </>
  )
}
