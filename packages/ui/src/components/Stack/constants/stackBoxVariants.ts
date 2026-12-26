import { cva, type VariantProps } from 'class-variance-authority'

export type StackProfile = NonNullable<VariantProps<typeof stackBoxVariants>['profile']>

// prettier-ignore
export const stackBoxVariants = cva('', {
  variants: {
    orientation: {
      horizontal: `
        not-first:ms-[0.5rem]
        [&[data-stack-kind=card]+[data-stack-kind=card]]:ms-[0.75rem]
      `,
      vertical: `
        not-first:mt-[max(var(--stack-before),var(--stack-previous-after))]
        [&[data-stack-kind=card]+[data-stack-kind=card]]:mt-[0.75rem]
        [&[data-stack-kind=heading]+[data-stack-kind=text]]:[--stack-before:0.25rem]
      `
    },
    // Each box sets its own start preference and supplies its end preference to its next sibling.
    profile: {
      actions: '[--stack-before:1rem] [&+*]:[--stack-previous-after:0.5rem]',
      description: '[--stack-before:0.25rem] [&+*]:[--stack-previous-after:0.5rem]',
      field: '[--stack-before:0.75rem] [&+*]:[--stack-previous-after:1rem]',
      heading: '[--stack-before:1.5rem] [&+*]:[--stack-previous-after:0.25rem]',
      neutral: '[--stack-before:0.5rem] [&+*]:[--stack-previous-after:0.5rem]',
      paragraph: '[--stack-before:0.75rem] [&+*]:[--stack-previous-after:0.75rem]',
      section: '[--stack-before:2rem] [&+*]:[--stack-previous-after:2rem]'
    }
  }
})
