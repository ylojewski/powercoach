import { defineConfig } from 'tsdown'

import { config } from './src/tsdown/index.ts'

export default defineConfig({
  ...config,
  copy: [
    { from: 'src/changeset/config.json', to: 'dist/changeset' },
    { from: 'src/ts/test.json', to: 'dist/ts' }
  ],
  dts: {
    entry: [
      'src/oxfmt/index.ts',
      'src/oxlint/index.ts',
      'src/prettier/index.ts',
      'src/tsdown/index.ts'
    ]
  },
  entry: {
    cli: 'scripts/cli.ts',
    'commitlint/index': 'src/commitlint/index.ts',
    'drizzle/index': 'src/drizzle/index.ts',
    'oxfmt/index': 'src/oxfmt/index.ts',
    'oxlint/index': 'src/oxlint/index.ts',
    'prettier/index': 'src/prettier/index.ts',
    'tsdown/index': 'src/tsdown/index.ts',
    'vite/index': 'src/vite/index.ts',
    'vitest/index': 'src/vitest/index.ts'
  },
  sourcemap: false
})
