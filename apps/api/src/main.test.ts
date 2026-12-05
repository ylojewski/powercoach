import { startServer } from '@/app/startServer'

vi.mock('@/app/startServer', () => ({
  startServer: vi.fn()
}))

describe('main', () => {
  it('starts the server', async () => {
    await import('./main')
    expect(startServer).toHaveBeenCalledExactlyOnceWith()
  })
})
