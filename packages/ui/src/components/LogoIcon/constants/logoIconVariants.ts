import { cva } from 'class-variance-authority'

// Les nouveaux SVG portent leurs couleurs directement sur leurs tracés.
export const logoIconVariants = cva('', {
  defaultVariants: {
    variant: 'foreground'
  },
  variants: {
    variant: {
      'amber-on-black': null,
      background: '[&_.container]:fill-background',
      'black-on-amber': null,
      'black-on-white': null,
      'current-color': null,
      'flat-outlined': null,
      foreground: '[&_.container]:fill-foreground',
      glossy: null,
      'glossy-on-black': null,
      'glossy-on-white': null,
      'mono-amber': null,
      'mono-black': null,
      'mono-white': null,
      'white-on-black': null
    }
  }
})
