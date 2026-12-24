import { type HealthResponse } from '@/features'
import { appTest } from '@/test/utils'

const test = appTest.at('create_metadata')

describe('/v1/health', () => {
  test('is ok', async ({ app }) => {
    const response = await app.inject({ method: 'GET', url: '/v1/health' })
    const payload = response.json<HealthResponse>()

    expect(response.statusCode).toBe(200)
    expect(response.headers['x-feature-name']).toBe('powercoach.v1.health.feature')
    expect(payload).toStrictEqual<HealthResponse>({
      database: true,
      live: true,
      ready: true,
      uptime: expect.any(Number)
    })
    expect(payload.uptime).toBeGreaterThanOrEqual(0)
  })
})
