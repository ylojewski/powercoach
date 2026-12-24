import { config } from '@powercoach/config/tsdown'

export default {
  ...config,
  entry: {
    index: 'src/index.ts',
    'postgres/globalSetup': 'src/lib/postgres/globalSetup.ts',
    'postgres/index': 'src/lib/postgres/index.ts',
    'postgres/setup': 'src/lib/postgres/setup.ts',
    'react/index': 'src/lib/react/index.ts'
  }
} satisfies typeof config
