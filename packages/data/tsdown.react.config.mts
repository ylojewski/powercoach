import { config } from '@powercoach/config/tsdown'

export default {
  ...config,
  entry: { index: 'src/lib/react/index.ts' },
  outDir: 'dist/react',
  platform: 'neutral',
  target: 'es2022'
} satisfies typeof config
