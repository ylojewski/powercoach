import { apiSlice, type GetHealthStatusApiResponse } from '@powercoach/data/react'

import { createStore } from './store'

describe('createStore', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('wires the core reducer into a fresh store', () => {
    const store = createStore()
    expect(store.getState()).toMatchObject({
      [apiSlice.reducerPath]: expect.any(Object),
      navigation: {
        homeDrawer: '/drawer',
        homeIndex: '/',
        index: '/'
      }
    })
  })

  it('returns isolated store instances', () => {
    const firstStore = createStore()
    const secondStore = createStore()
    expect(firstStore).not.toBe(secondStore)
  })

  it('dispatches a generated query from the shared API slice', async () => {
    const health: GetHealthStatusApiResponse = {
      database: true,
      live: true,
      ready: true,
      uptime: 1
    }
    const fetch = vi.fn<typeof globalThis.fetch>().mockResolvedValue(Response.json(health))
    vi.stubGlobal('fetch', fetch)

    const store = createStore()
    const query = store.dispatch(apiSlice.endpoints.getHealthStatus.initiate())
    try {
      await expect(query.unwrap()).resolves.toStrictEqual(health)
      expect(fetch).toHaveBeenCalledExactlyOnceWith(
        expect.objectContaining({
          url: new URL('/api/v1/health/', window.location.origin).toString()
        })
      )
    } finally {
      query.unsubscribe()
      store.dispatch(apiSlice.util.resetApiState())
    }
  })
})
