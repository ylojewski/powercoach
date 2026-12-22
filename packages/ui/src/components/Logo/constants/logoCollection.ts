// Un fond nul laisse voir le support. Les faces sans couleur unie utilisent les dégradés.
export const LOGO_COLLECTION = {
  'amber-on-black': { background: '#000000', coach: '#FFB400', power: '#FFB400' },
  'black-on-amber': { background: '#FFB400', coach: '#000000', power: '#000000' },
  'black-on-white': { background: '#FFFFFF', coach: '#000000', power: '#000000' },
  'current-color': { background: null, coach: 'currentColor', power: 'currentColor' },
  'flat-outlined': { background: null, coach: '#FFFFFF', power: '#FFB400' },
  glossy: { background: null, coach: null, power: null },
  'glossy-on-black': { background: '#000000', coach: null, power: null },
  'glossy-on-white': { background: '#FFFFFF', coach: null, power: null },
  'mono-amber': { background: null, coach: '#FFB400', power: '#FFB400' },
  'mono-black': { background: null, coach: '#000000', power: '#000000' },
  'mono-white': { background: null, coach: '#FFFFFF', power: '#FFFFFF' },
  'white-on-black': { background: '#000000', coach: '#FFFFFF', power: '#FFFFFF' }
} as const
