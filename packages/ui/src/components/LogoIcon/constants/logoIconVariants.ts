import { cva } from 'class-variance-authority'
import { type ClassProp } from 'class-variance-authority/types'

import { type LOGO_ICON_COLLECTION } from './logoIconCollection'

export const logoIconVariants: (
  props?: ClassProp & { variant?: keyof typeof LOGO_ICON_COLLECTION | 'animated' }
) => string = cva('stroke-none', {
  defaultVariants: { variant: 'black-outline' },
  variants: {
    variant: {
      animated: 'fill-current',
      'black-outline': 'fill-[#FFB400]',
      'current-color': 'fill-current',
      'white-outline': 'fill-[#FFB400]'
    }
  }
})
