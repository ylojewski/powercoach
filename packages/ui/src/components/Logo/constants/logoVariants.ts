import { cva } from 'class-variance-authority'

// Les nouveaux SVG portent leurs couleurs directement sur leurs tracés.
export const logoVariants = cva(
  '[&_.extrusion]:fill-black [&_.plate-left]:fill-amber-500 [&_.power]:fill-amber-500',
  {
    defaultVariants: {
      variant: 'black'
    },
    variants: {
      variant: {
        'amber-on-black': null,
        black: [
          '[&_.coach]:fill-black',
          '[&_.plate-right]:fill-black',
          'dark:[&_.coach]:fill-white',
          'dark:[&_.plate-right]:fill-white'
        ],
        'black-on-amber': null,
        'black-on-white': null,
        'current-color': null,
        'flat-outlined': null,
        glossy: null,
        'glossy-on-black': null,
        'glossy-on-white': null,
        'mono-amber': null,
        'mono-black': null,
        'mono-white': null,
        white: [
          '[&_.coach]:fill-white',
          '[&_.plate-right]:fill-white',
          'dark:[&_.coach]:fill-black',
          'dark:[&_.plate-right]:fill-black'
        ],
        'white-on-black': null
      }
    }
  }
)
