import { config } from '@powercoach/config/tsdown'

export default {
  ...config,
  entry: { index: 'src/lib/rtk/index.ts' },
  outDir: 'dist/rtk',
  platform: 'neutral',
  target: 'es2022'
} satisfies typeof config
