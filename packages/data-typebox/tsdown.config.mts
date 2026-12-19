import { config } from '@powercoach/config/tsdown'

export default {
  ...config,
  entry: { index: 'src/lib/index.ts' },
  outDir: 'dist',
  platform: 'neutral',
  target: 'es2022'
} satisfies typeof config
