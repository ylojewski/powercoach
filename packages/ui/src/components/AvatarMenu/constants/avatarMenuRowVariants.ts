import { cva } from 'class-variance-authority'

export const avatarMenuRowVariants = cva(undefined, {
  variants: {
    size: {
      md: 'min-h-[calc(2.25rem-2px)] ps-8 pe-2.5',
      xl: 'min-h-[calc(3rem-2px)] ps-9 pe-3',
      xs: 'min-h-[calc(1.75rem-2px)] ps-6 pe-2'
    }
  }
})
