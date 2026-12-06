import helmet from '@fastify/helmet'
import { NodeEnv } from '@powercoach/util-env'
import { type MockedFunction } from 'vitest'

import { buildDummyApp } from '@/test/utils'

import { helmetPlugin } from './helmet.plugin'

vi.mock('@fastify/helmet', () => ({
  default: vi.fn()
}))

const helmetMock = helmet as MockedFunction<typeof helmet>

describe('helmetPlugin', () => {
  beforeEach(async () => {
    vi.clearAllMocks()
  })

  it('registers helmet with relaxed CSP outside production', async () => {
    const app = await buildDummyApp({
      plugins: [helmetPlugin],
      withEnv: NodeEnv.development
    })

    expect(app.hasPlugin('powercoach.helmet.plugin')).toBe(true)
    expect(helmetMock).toHaveBeenCalledOnce()
    expect(helmetMock.mock.calls[0]?.[1]).toStrictEqual({
      contentSecurityPolicy: false,
      crossOriginEmbedderPolicy: false
    })

    await app.close()
  })

  it('registers helmet without overriding CSP in production', async () => {
    const app = await buildDummyApp({
      plugins: [helmetPlugin],
      withEnv: NodeEnv.production
    })

    expect(helmetMock).toHaveBeenCalledOnce()
    expect(helmetMock.mock.calls[0]?.[1]).toStrictEqual({
      crossOriginEmbedderPolicy: false
    })
    expect(helmetMock.mock.calls[0]?.[1]).not.toContain({
      contentSecurityPolicy: false
    })

    await app.close()
  })
})
