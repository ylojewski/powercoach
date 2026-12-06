// @vitest-environment jsdom

import { configureStore } from '@reduxjs/toolkit'

const PROBE_RESPONSE = { ok: true }

async function runProbe() {
  const { apiSlice } = await import('./apiSlice')
  const api = apiSlice.injectEndpoints({
    endpoints: (build) => ({
      getProbe: build.query<typeof PROBE_RESPONSE, undefined>({
        query: () => '/v1/probe'
      })
    })
  })
  const store = configureStore({
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(api.middleware),
    reducer: { [api.reducerPath]: api.reducer }
  })
  const query = store.dispatch(api.endpoints.getProbe.initiate(undefined))

  try {
    const response = await query.unwrap()
    return response
  } finally {
    query.unsubscribe()
    store.dispatch(api.util.resetApiState())
  }
}

describe('apiSlice', () => {
  const mockFetch = () => {
    const fetch = vi.fn<typeof globalThis.fetch>().mockResolvedValue(Response.json(PROBE_RESPONSE))
    vi.stubGlobal('fetch', fetch)
    return fetch
  }

  beforeEach(() => {
    vi.resetModules()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('prefixes requests with /api on the browser origin', async () => {
    const fetch = mockFetch()

    expect(await runProbe()).toStrictEqual(PROBE_RESPONSE)
    expect(fetch).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ url: new URL('/api/v1/probe', window.location.origin).toString() })
    )
  })

  it('uses localhost when window is unavailable', async () => {
    vi.stubGlobal('window', undefined)
    const fetch = mockFetch()

    expect(await runProbe()).toStrictEqual(PROBE_RESPONSE)
    expect(fetch).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ url: 'http://localhost/api/v1/probe' })
    )
  })
})
