import { LOGO_PATHS } from './logoPaths'

export const LOGO_BARS = {
  left: [
    { enter: 'pc-intro-load0-in', move: 'pc-intro-load0', path: LOGO_PATHS.L1 },
    { enter: 'pc-intro-load1-in', move: 'pc-intro-load1', path: LOGO_PATHS.L2 },
    { enter: 'pc-intro-load2-in', move: 'pc-intro-load2', path: LOGO_PATHS.L3 }
  ],
  right: [
    { enter: 'pc-intro-lock0-in', move: 'pc-intro-lock0', path: LOGO_PATHS.R3 },
    { enter: 'pc-intro-lock1-in', move: 'pc-intro-lock1', path: LOGO_PATHS.R2 },
    { enter: 'pc-intro-lock2-in', move: 'pc-intro-lock2', path: LOGO_PATHS.R1 }
  ]
} as const
