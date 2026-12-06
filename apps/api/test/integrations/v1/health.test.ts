import { HEALTH_FEATURE_NAME, type HealthResponse } from '@/features'
import { appTest } from '@/test/utils'

describe('/v1/health', () => {
  appTest('is ok', async ({ app }) => {
    const response = await app.inject({ method: 'GET', url: '/v1/health' })
    const payload = response.json<HealthResponse>()

    expect(response.statusCode).toBe(200)
    expect(response.headers['x-feature-name']).toBe(HEALTH_FEATURE_NAME)
    expect(payload).toStrictEqual<HealthResponse>({
      database: true,
      live: true,
      ready: true,
      uptime: expect.any(Number)
    })
    expect(payload.uptime).toBeGreaterThanOrEqual(0)
  })
})
