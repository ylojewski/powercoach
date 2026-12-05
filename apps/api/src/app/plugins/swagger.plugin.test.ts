import swagger from '@fastify/swagger'
import { type MockedFunction } from 'vitest'

import {
  EXERCISES_FEATURE_TAG,
  HEALTH_FEATURE_TAG,
  REFERENCES_FEATURE_TAG,
  ROSTER_FEATURE_TAG,
  SETTINGS_FEATURE_TAG
} from '@/features'
import { buildDummyApp } from '@/test/utils'

import packageJson from '../../../package.json'
import { SWAGGER_PLUGIN_NAME, swaggerPlugin } from './swagger.plugin'

vi.mock('@fastify/swagger', () => ({
  default: vi.fn()
}))

const swaggerMock = swagger as MockedFunction<typeof swagger>

describe('swaggerPlugin', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('exposes a custom name', () => {
    expect(SWAGGER_PLUGIN_NAME).toBe('powercoach.swagger.plugin')
  })

  it('registers swagger with the package version and documented tags', async () => {
    const app = await buildDummyApp({
      plugins: [swaggerPlugin]
    })

    expect(swaggerMock).toHaveBeenCalledOnce()
    expect(swaggerMock.mock.calls[0]?.[1]).toStrictEqual({
      openapi: {
        info: {
          title: 'Powercoach API',
          version: packageJson.version
        },
        tags: [
          { description: 'Exercise catalog endpoints', name: EXERCISES_FEATURE_TAG },
          { description: 'Reference data endpoints', name: REFERENCES_FEATURE_TAG },
          { description: 'Roster endpoints', name: ROSTER_FEATURE_TAG },
          { description: 'Coach settings endpoints', name: SETTINGS_FEATURE_TAG },
          { description: 'Application health endpoints', name: HEALTH_FEATURE_TAG }
        ]
      }
    })

    await app.close()
  })

  it('throws when npm_package_version is missing', async () => {
    vi.resetModules()
    vi.stubEnv('npm_package_version', '')

    await expect(import('./swagger.plugin')).rejects.toThrowError(
      'Missing process.env.npm_package_version'
    )
  })
})
