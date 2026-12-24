import { createRequire } from 'node:module'
import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

import { type ViteUserConfig } from 'vitest/config'

type Setup = boolean | 'postgres'

export interface Config {
  exclude?: string[]
  globalSetup?: Setup
  include?: string[]
  setup?: Setup
}

export function buildConfig(importUrl: string, config?: Config): ViteUserConfig {
  const { exclude, globalSetup, include, setup } = config ?? {}
  const root = dirname(fileURLToPath(importUrl))

  const { resolve } = createRequire(importUrl)

  return {
    resolve: {
      tsconfigPaths: true
    },
    root,
    test: {
      clearMocks: false,
      coverage: {
        exclude: [
          'src/**/index.{ts,tsx}',
          'src/**/*.test.{ts,tsx}',
          'src/**/*.d.ts',
          'test/**',
          ...(exclude ?? [])
        ],
        include: ['src/**/*.{ts,tsx}', ...(include ?? [])],
        provider: 'v8',
        reporter: ['text', 'json', 'lcov'],
        reportsDirectory: 'coverage',
        thresholds: {
          branches: 100,
          functions: 100,
          lines: 100,
          statements: 100
        }
      },
      globals: true,
      ...(globalSetup && {
        globalSetup: [
          globalSetup === 'postgres'
            ? resolve('@powercoach/util-test/postgres/globalSetup')
            : 'test/globalSetup.ts'
        ]
      }),
      ...(setup && {
        setupFiles: [
          setup === 'postgres' ? resolve('@powercoach/util-test/postgres/setup') : 'test/setup.ts'
        ]
      })
    }
  }
}
