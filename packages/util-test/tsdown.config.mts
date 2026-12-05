import { config } from '@powercoach/config/tsdown'

export default {
  ...config,
  entry: {
    index: 'src/index.ts',
    'react/index': 'src/lib/react/index.ts'
  }
} satisfies typeof config
