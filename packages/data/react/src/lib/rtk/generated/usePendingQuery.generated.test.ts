import { apiSlice } from './endpoints.generated'
import * as pending from './usePendingQuery.generated'

// Expose the argument of each wrapper without mounting React or issuing requests.
vi.mock('@/lib/rtk/hooks/usePendingQuery', () => ({
  usePendingQuery: (hook: unknown) => ({ hook })
}))

describe('generated pending hooks', () => {
  it('wraps exactly the eager query hooks under their corresponding names', () => {
    const expected: Record<string, unknown> = {}
    for (const [id, endpoint] of Object.entries(apiSlice.endpoints)) {
      if (!('useQuery' in endpoint)) continue
      const name = id.charAt(0).toUpperCase() + id.slice(1)
      expected[`usePending${name}Query`] = { hook: endpoint.useQuery }
    }
    expect({ ...pending }).toStrictEqual(expected)
  })
})
