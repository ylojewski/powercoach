import { type V1CoachRosterGetApiResponse } from '@powercoach/data-react/rtk'

export function mockRoster() {
  let respond!: (athletes: V1CoachRosterGetApiResponse['athletes']) => void
  const response = new Promise<V1CoachRosterGetApiResponse>((resolve) => {
    respond = (athletes) =>
      resolve({
        athletes,
        coach: { email: 'alex@example.org', firstName: 'Alex', id: 3, lastName: 'Roy' },
        organizations: [{ id: 7, name: 'Club Nord' }]
      })
  })
  const fetch = vi.fn<typeof globalThis.fetch>(async () => Response.json(await response))
  vi.stubGlobal('fetch', fetch)
  return { fetch, respond }
}
