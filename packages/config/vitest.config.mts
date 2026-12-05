import { defineConfig } from 'vitest/config'

import { buildConfig } from './src/vitest/buildConfig.ts'

export default defineConfig(
  buildConfig(import.meta.url, { exclude: ['src/**'], include: ['scripts/cli.ts'] })
)
