import {
  apiSlice,
  useV1HealthGetQuery,
  type V1HealthGetApiResponse
} from '@powercoach/data-react/rtk'
import { renderHook, waitFor } from '@testing-library/react'
import { Provider } from 'react-redux'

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
        homeIndex: '/',
        index: '/'
      }
    })
    expect(Object.values(store.getState().navigation)).not.toContain('/drawer')
  })

  it('returns isolated store instances', () => {
    const firstStore = createStore()
    const secondStore = createStore()
    expect(firstStore).not.toBe(secondStore)
  })

  it('loads health with the generated query hook and the manager store', async () => {
    const health: V1HealthGetApiResponse = {
      database: true,
      live: true,
      ready: true,
      uptime: 1
    }
    const fetch = vi.fn<typeof globalThis.fetch>().mockResolvedValue(Response.json(health))
    vi.stubGlobal('fetch', fetch)

    const store = createStore()
    const { result, unmount } = renderHook(() => useV1HealthGetQuery(), {
      wrapper: ({ children }) => <Provider store={store}>{children}</Provider>
    })
    try {
      await waitFor(() => expect(result.current.data).toStrictEqual(health))
      const cached = await store.dispatch(
        apiSlice.endpoints.v1HealthGet.initiate(undefined, { subscribe: false })
      )
      expect(cached.data).toBe(result.current.data)
      expect(fetch).toHaveBeenCalledExactlyOnceWith(
        expect.objectContaining({
          method: 'GET',
          url: new URL('/api/v1/health/', window.location.origin).toString()
        })
      )
    } finally {
      unmount()
      store.dispatch(apiSlice.util.resetApiState())
    }
  })
})
