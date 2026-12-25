import { cva } from 'class-variance-authority'
import { type ClassProp } from 'class-variance-authority/types'

import { type LOGO_COLLECTION } from './logoCollection'

export const logoVariants: (
  props?: ClassProp & { variant?: keyof typeof LOGO_COLLECTION | 'animated' }
) => string = cva('stroke-none', {
  defaultVariants: { variant: 'black-outline' },
  variants: {
    variant: {
      animated: 'fill-none',
      'black-outline': 'fill-[#FFB400]',
      'current-color': 'fill-current',
      'white-outline': 'fill-[#FFB400]'
    }
  }
})
