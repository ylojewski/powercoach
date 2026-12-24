import { buildConfig } from '@powercoach/config/vitest'
import { defineConfig } from 'vitest/config'

export default defineConfig(
  buildConfig(import.meta.url, {
    exclude: ['src/lib/schema/**', 'src/lib/seeds/**'],
    globalSetup: 'postgres',
    include: ['scripts'],
    setup: 'postgres'
  })
)
