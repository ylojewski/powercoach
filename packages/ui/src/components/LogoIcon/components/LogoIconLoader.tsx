import { useId, type ReactElement } from 'react'

import { LOGO_ICON_PATHS } from '../constants/logoIconPaths'
import { useLogoIconPlayback, type UseLogoIconPlaybackProps } from '../hooks/useLogoIconPlayback'
import '../LogoIcon.css'

export function LogoIconLoader(props: UseLogoIconPlaybackProps): ReactElement {
  const id = useId()
  const { active, focusRef, onAnimationEnd } = useLogoIconPlayback(props)

  return (
    <g fillRule="evenodd" className={active ? 'pc-loader-active' : undefined}>
      <defs>
        <clipPath id={`${id}-tip`}>
          <polygon points="-500,-100 677.9,-100 265.45,800 -500,800" />
        </clipPath>
        <clipPath id={`${id}-reset`}>
          <polygon points="249.3,-100 1000,-100 1000,800 -163.15,800" />
        </clipPath>
      </defs>
      <g
        ref={focusRef}
        className="pc-loader-focus"
        data-paused={props.animationState === 'paused' ? '' : undefined}
        data-loop={props.loop ? '' : undefined}
        onAnimationEnd={onAnimationEnd}
      >
        <g className="pc-loader-wipe">
          <g clipPath={`url(#${id}-reset)`}>
            <g className="pc-loader-keep">
              <path className="pc-loader-bar1" d={LOGO_ICON_PATHS.L1} />
              <path className="pc-loader-bar2" d={LOGO_ICON_PATHS.L2} />
              <path className="pc-loader-bar3" d={LOGO_ICON_PATHS.L3} />
              <g className="pc-loader-lift">
                <g className="pc-loader-uncover">
                  <g clipPath={`url(#${id}-tip)`}>
                    <path className="pc-loader-counter" d={LOGO_ICON_PATHS.P} />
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
