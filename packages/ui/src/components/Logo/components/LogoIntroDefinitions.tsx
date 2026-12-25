import { type ReactElement } from 'react'

import { LOGO_PATHS } from '../constants/logoPaths'
import { LOGO_REFLECTIONS } from '../constants/logoReflections'

export function LogoIntroDefinitions({ id }: { id: string }): ReactElement {
  return (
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
      <clipPath id={`${id}-gate`} clipPathUnits="userSpaceOnUse">
        <path d="M-4000 -400 H342.777 L-390.43 1200 H-4000Z" />
      </clipPath>

      <clipPath id={`${id}-badge`}>
        <path d={LOGO_PATHS.L1} clipRule="evenodd" />
        <path d={LOGO_PATHS.L2} clipRule="evenodd" />
        <path d={LOGO_PATHS.L3} clipRule="evenodd" />
        <path d={LOGO_PATHS.P} clipRule="evenodd" />
      </clipPath>
      <clipPath id={`${id}-paint`}>
        {Object.entries(LOGO_PATHS).map(([name, path]) => (
          <path key={name} d={path} clipRule="evenodd" />
        ))}
      </clipPath>
      <linearGradient id={`${id}-sheen`} x1="0%" x2="100%" y1="0%" y2="0%">
        <stop stopColor="#fff" stopOpacity="0" />
        <stop offset=".17" stopColor="#fff" stopOpacity=".12" />
        <stop offset=".36" stopColor="#fff" stopOpacity=".55" />
        <stop offset=".37" stopColor="#ffed95" stopOpacity="0" />
        <stop offset=".415" stopColor="#fff" stopOpacity="0" />
        <stop offset=".42" stopColor="#fff" stopOpacity=".75" />
        <stop offset=".5" stopColor="#fff" stopOpacity=".26" />
        <stop offset=".78" stopColor="#ffa80a" stopOpacity=".095" />
        <stop offset="1" stopColor="#ffa80a" stopOpacity="0" />
      </linearGradient>
      <linearGradient id={`${id}-satin`} x1="0%" x2="100%" y1="0%" y2="0%">
        <stop stopColor="#4f5c74" stopOpacity="0" />
        <stop offset=".35" stopColor="#677186" stopOpacity=".23" />
        <stop offset=".36" stopColor="white" stopOpacity=".03" />
        <stop offset=".415" stopColor="white" stopOpacity=".02" />
        <stop offset=".42" stopColor="#47536b" stopOpacity=".17" />
        <stop offset=".89" stopColor="#8294a7" stopOpacity="0" />
      </linearGradient>
      <clipPath id={`${id}-cool-mask`}>
        <rect x="1088" y="214" width="1040" height="270" />
      </clipPath>
    </defs>
  )
}
