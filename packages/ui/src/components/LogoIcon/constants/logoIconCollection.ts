// Un fond nul laisse voir le support. Les faces sans couleur unie utilisent les dégradés.
export const LOGO_ICON_COLLECTION = {
  'amber-on-black': { background: '#000000', fill: '#FFB400' },
  'black-on-amber': { background: '#FFB400', fill: '#000000' },
  'black-on-white': { background: '#FFFFFF', fill: '#000000' },
  'current-color': { background: null, fill: 'currentColor' },
  'flat-outlined': { background: null, fill: '#FFB400' },
  glossy: { background: null, fill: null },
  'glossy-on-black': { background: '#000000', fill: null },
  'glossy-on-white': { background: '#FFFFFF', fill: null },
  'mono-amber': { background: null, fill: '#FFB400' },
  'mono-black': { background: null, fill: '#000000' },
  'mono-white': { background: null, fill: '#FFFFFF' },
  'white-on-black': { background: '#000000', fill: '#FFFFFF' }
} as const
