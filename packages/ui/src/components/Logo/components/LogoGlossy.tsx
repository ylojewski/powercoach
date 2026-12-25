import { useId, type ReactElement } from 'react'

import { useLogoPlayback } from '../hooks/useLogoPlayback'
import { LogoBars } from './LogoBars'
import { LogoGlossyLetters } from './LogoGlossyLetters'
import { LogoIntroDefinitions } from './LogoIntroDefinitions'
import { LogoOutline } from './LogoOutline'
import '../Logo.css'

interface LogoGlossyProps {
  animationState: 'idle' | 'paused' | 'running'
  loop: boolean
}

export function LogoGlossy({ animationState, loop }: LogoGlossyProps): ReactElement {
  const id = useId()
  const { active, onAnimationEnd } = useLogoPlayback(animationState)

  return (
    <g
      transform="translate(194 358)"
      className={active ? 'pc-intro-active' : undefined}
      data-paused={animationState === 'paused' ? '' : undefined}
      data-loop={loop ? '' : undefined}
    >
      <LogoIntroDefinitions id={id} />
      <g className="pc-intro-focus" onAnimationEnd={onAnimationEnd}>
        <g className="pc-intro-build" opacity="0">
          <g className="pc-intro-name-open">
            <g transform="translate(-7.4637126 277)">
              <g className="pc-intro-rush0-on">
                <g className="pc-intro-rush0">
                  <path fill="#ffb400" d="M0 10 L0 0 H226 L216 10Z" />
                </g>
              </g>
            </g>
            <g transform="translate(-15.2540912 294)">
              <g className="pc-intro-rush1-on">
                <g className="pc-intro-rush1">
                  <path fill="#010103" d="M0 5 L0 0 H112 L107 5Z" />
                </g>
              </g>
            </g>
            <g transform="translate(-51.9146968 374)">
              <g className="pc-intro-rush2-on">
                <g className="pc-intro-rush2">
                  <path fill="#010103" d="M0 12 L0 0 H167 L155 12Z" />
                </g>
              </g>
            </g>
            <g transform="translate(-64.2876512 401)">
              <g className="pc-intro-rush3-on">
                <g className="pc-intro-rush3">
                  <path fill="#ffb400" d="M0 8 L0 0 H261 L253 8Z" />
                </g>
              </g>
            </g>
            <g transform="translate(-73.4528026 421)">
              <g className="pc-intro-rush4-on">
                <g className="pc-intro-rush4">
                  <path fill="#010103" d="M0 6 L0 0 H84 L78 6Z" />
                </g>
              </g>
            </g>
          </g>
          <LogoOutline color="#010103" gate={`url(#${id}-gate)`} />
          <g className="pc-intro-letter-in">
            <g className="pc-intro-initial">
              <g className="pc-intro-enamel-open">
                <g clipPath={`url(#${id}-gate)`}>
                  <g className="pc-intro-enamel-pin">
                    <LogoGlossyLetters id={id} segment="initial" />
                  </g>
                </g>
              </g>
            </g>
          </g>
          <LogoBars side="left" fill={`url(#${id}-gold)`} />
          <g className="pc-intro-colour-open">
            <g clipPath={`url(#${id}-gate)`}>
              <g className="pc-intro-colour-pin">
                <LogoGlossyLetters id={id} segment="name" />
              </g>
            </g>
          </g>
          <LogoBars side="right" fill={`url(#${id}-ice)`} />
          <g className="pc-intro-blink">
            <g clipPath={`url(#${id}-badge)`}>
              <g className="pc-intro-glint">
                <g transform="translate(0 348) skewX(-40)">
                  <rect x="-62.5" y="-170" width="125" height="355" fill={`url(#${id}-sheen)`} />
                </g>
              </g>
            </g>
          </g>
        </g>
        <g className="pc-intro-still">
          <LogoOutline color="#010103" />
          <LogoGlossyLetters id={id} segment="all" />
        </g>
        <g className="pc-intro-light" opacity="0">
          <g className="pc-intro-beam">
            <g clipPath={`url(#${id}-paint)`}>
              <g className="pc-intro-glide">
                <g transform="translate(0 348) skewX(-40)">
                  <rect x="-218" y="-170" width="436" height="355" fill={`url(#${id}-sheen)`} />
                </g>
              </g>
              <g clipPath={`url(#${id}-cool-mask)`}>
                <g className="pc-intro-glide">
                  <g transform="translate(0 348) skewX(-40)">
                    <rect x="-218" y="-170" width="436" height="355" fill={`url(#${id}-satin)`} />
                  </g>
                </g>
              </g>
            </g>
          </g>
        </g>
      </g>
    </g>
  )
}
