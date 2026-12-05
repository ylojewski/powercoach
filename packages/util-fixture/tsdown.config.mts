import { config } from '@powercoach/config/tsdown'

export default {
  ...config,
  entry: {
    'constants/index': 'src/lib/constants/index.ts',
    index: 'src/index.ts'
  }
} satisfies typeof config
