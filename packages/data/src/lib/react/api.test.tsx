// @vitest-environment jsdom

import { configureStore } from '@reduxjs/toolkit'
import { renderHook, waitFor } from '@testing-library/react'
import { type PropsWithChildren } from 'react'
import { Provider } from 'react-redux'

import {
  apiSlice,
  useLazyV1CoachRosterGetQuery,
  usePendingV1CoachRosterGetQuery,
  usePendingV1CoachSettingsGetQuery,
  usePendingV1ExercisesCodeGetQuery,
  usePendingV1HealthGetQuery,
  usePendingV1ReferencesGetQuery,
  useV1CoachRosterGetQuery,
  type V1CoachRosterGetApiArg,
  type V1CoachRosterGetApiResponse,
  type V1CoachSettingsGetApiArg,
  type V1CoachSettingsGetApiResponse,
  type V1ExercisesCodeGetApiArg,
  type V1ExercisesCodeGetApiResponse,
  type V1HealthGetApiArg,
  type V1HealthGetApiResponse,
  type V1ReferencesGetApiArg,
  type V1ReferencesGetApiResponse
} from './index'

const roster: V1CoachRosterGetApiResponse = {
  athletes: [],
  coach: { email: 'coach@example.test', firstName: 'Astra', id: 1, lastName: 'Quill' },
  organizations: []
}
const settings: V1CoachSettingsGetApiResponse = { defaultOrganizationId: 4 }
const exercise: V1ExercisesCodeGetApiResponse = { code: 'squat', exercise: null }
const health: V1HealthGetApiResponse = { database: true, live: true, ready: true, uptime: 1 }
const references: V1ReferencesGetApiResponse = {
  disciplineMovements: [],
  disciplines: [],
  exerciseMuscles: [],
  exerciseRelationships: [],
  exerciseRoles: [],
  exercises: [],
  loadingTypes: [],
  muscleRoles: [],
  muscles: [],
  patterns: []
}

function setup() {
  const store = configureStore({
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(apiSlice.middleware),
    reducer: { [apiSlice.reducerPath]: apiSlice.reducer }
  })
  const responses = new Map<string, unknown>([
    ['/api/v1/coach/roster', roster],
    ['/api/v1/coach/settings', settings],
    ['/api/v1/exercises/code', exercise],
    ['/api/v1/health/', health],
    ['/api/v1/references/', references]
  ])
  const fetch = vi.fn(async (request: Request) =>
    Response.json(responses.get(new URL(request.url).pathname))
  )
  vi.stubGlobal('fetch', fetch)

  function wrapper({ children }: PropsWithChildren) {
    return <Provider store={store}>{children}</Provider>
  }
  onTestFinished(() => {
    store.dispatch(apiSlice.util.resetApiState())
    vi.unstubAllGlobals()
  })
  return { fetch, store, wrapper }
}

describe('Powercoach RTK Query API', () => {
  it('exports the typed generated operations and eager and lazy hooks', () => {
    expectTypeOf<V1ExercisesCodeGetApiArg>().toEqualTypeOf<{ title: string }>()
    expectTypeOf<V1CoachRosterGetApiArg>().toEqualTypeOf<{ organizationId?: string }>()
    expectTypeOf<V1CoachSettingsGetApiArg>().toBeVoid()
    expectTypeOf<V1HealthGetApiArg>().toBeVoid()
    expectTypeOf<V1ReferencesGetApiArg>().toBeVoid()
    expect(useV1CoachRosterGetQuery).toBe(apiSlice.endpoints.v1CoachRosterGet.useQuery)
    expect(useLazyV1CoachRosterGetQuery).toBe(apiSlice.endpoints.v1CoachRosterGet.useLazyQuery)
  })

  it('runs the five public pending hooks through their corresponding endpoints', async () => {
    const { fetch, wrapper } = setup()
    const { result, unmount } = renderHook(
      () => ({
        exercise: usePendingV1ExercisesCodeGetQuery({ title: 'Barbell squat' }).data,
        health: usePendingV1HealthGetQuery(undefined).data,
        references: usePendingV1ReferencesGetQuery(undefined).data,
        roster: usePendingV1CoachRosterGetQuery({ organizationId: '4' }).data,
        settings: usePendingV1CoachSettingsGetQuery(undefined).data
      }),
      { wrapper }
    )
    try {
      await waitFor(() =>
        expect(result.current).toEqual({ exercise, health, references, roster, settings })
      )
      const requests = fetch.mock.calls.map(([request]) => {
        expect(request.method).toBe('GET')
        expect(Object.fromEntries(request.headers)).toEqual({ accept: 'application/json' })
        const url = new URL(request.url)
        return url.pathname + url.search
      })
      expect(requests.sort()).toEqual([
        '/api/v1/coach/roster?organizationId=4',
        '/api/v1/coach/settings',
        '/api/v1/exercises/code?title=Barbell+squat',
        '/api/v1/health/',
        '/api/v1/references/'
      ])
    } finally {
      unmount()
    }
  })

  it('shares an unfiltered roster query between imperative RTK calls and a React subscriber', async () => {
    const { fetch, store, wrapper } = setup()
    const getRoster = apiSlice.endpoints.v1CoachRosterGet
    const response = store.dispatch(getRoster.initiate({}, { subscribe: false })).unwrap()
    expectTypeOf(response).toEqualTypeOf<Promise<V1CoachRosterGetApiResponse>>()
    await expect(response).resolves.toEqual(roster)
    const { result, unmount } = renderHook(() => useV1CoachRosterGetQuery({}), { wrapper })
    try {
      await waitFor(() => expect(result.current.data).toEqual(roster))
      expect(fetch).toHaveBeenCalledTimes(1)
      await store
        .dispatch(getRoster.initiate({ organizationId: '2' }, { subscribe: false }))
        .unwrap()
      expect(fetch).toHaveBeenCalledTimes(2)
    } finally {
      unmount()
    }
  })

  it('preserves the error returned by RTK unwrap', async () => {
    const { fetch, store } = setup()
    fetch.mockResolvedValueOnce(Response.json({ message: 'unavailable' }, { status: 503 }))
    const healthRequest = store.dispatch(
      apiSlice.endpoints.v1HealthGet.initiate(undefined, { subscribe: false })
    )
    await expect(healthRequest.unwrap()).rejects.toEqual({
      data: { message: 'unavailable' },
      status: 503
    })
  })
})
