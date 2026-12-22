import { buildConfig } from '@powercoach/config/vitest'
import { defineConfig } from 'vitest/config'

const testFiles = 'scripts/**/*.test.ts'
const config = buildConfig(import.meta.url, {
  exclude: [testFiles, 'scripts/changeset/config.ts'],
  include: ['scripts/**/*.ts']
})

export default defineConfig({
  ...config,
  test: { ...config.test, include: [testFiles] }
})
