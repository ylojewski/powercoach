import { apiSlice } from '@powercoach/data-react/rtk'
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { type ReactElement } from 'react'
import { Provider } from 'react-redux'

import { type Store } from '@/app'
import { BackgroundLink, type ModuleRouteObject } from '@/core'
import { mockNotFoundLogs } from '@/test/utils/notFound'
import { mockRoster } from '@/test/utils/roster'

vi.mock('@/features/home', async (importOriginal) => {
  const home = await importOriginal<typeof import('@/features/home')>()

  function TestDrawer({
    onOpenChange,
    open
  }: {
    onOpenChange?: (open: boolean) => void
    open?: boolean
  }): ReactElement | null {
    return open ? (
      <div role="dialog">
        <button onClick={() => onOpenChange?.(false)}>Close</button>
      </div>
    ) : null
  }

  const testRoutes = [
    {
      children: [{ drawer: <TestDrawer />, fallback: '/fallback', path: 'details' }],
      element: <BackgroundLink to="details">Open details</BackgroundLink>,
      path: 'items'
    },
    { element: <p>Fallback page</p>, path: 'fallback' }
  ] satisfies ModuleRouteObject[]

  return { ...home, homeRoutes: [...home.homeRoutes, ...testRoutes] }
})

async function visit(path: string): Promise<void> {
  await act(async () => {
    window.history.replaceState({}, '', path)
    window.dispatchEvent(new PopStateEvent('popstate'))
  })
}

describe('Router', () => {
  let store: Store

  beforeEach(async () => {
    const { Router } = await import('./Router')
    const { createTestStore } = await import('@/test/utils/store')

    store = createTestStore()
    mockRoster().respond([])
    await visit('/')
    render(
      <Provider store={store}>
        <Router />
      </Provider>
    )
  })

  afterEach(() => {
    cleanup()
    store.dispatch(apiSlice.util.resetApiState())
    vi.unstubAllGlobals()
  })

  it('shows the home link and keeps the demo drawer absent', () => {
    expect(screen.queryByText('Hello world')).not.toBeInTheDocument()
    const link = screen.getByRole('link', { hidden: true })
    expect(link).toHaveAccessibleName('Accueil Powercoach')
    expect(link).toHaveAttribute('href', '/')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it.each(['/drawer', '/drawer/descendant'])('treats %s like any unknown URL', async (path) => {
    mockNotFoundLogs(path)
    await visit(path)

    expect(window.location.pathname).toBe(path)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(await screen.findByText('404 Not Found')).toBeInTheDocument()
  })

  it('keeps the original page behind a declared drawer and closes it through history', async () => {
    await visit('/items?filter=recent')
    const pageLink = screen.getByRole('link', { name: 'Open details' })

    fireEvent.click(pageLink)

    expect(await screen.findByRole('dialog')).toBeInTheDocument()
    expect(window.location.pathname).toBe('/items/details')
    expect(pageLink).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Close' }))

    await waitFor(() => expect(window.location.pathname).toBe('/items'))
    expect(window.location.search).toBe('?filter=recent')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('closes a directly opened drawer to the declared fallback', async () => {
    await visit('/items/details')
    expect(screen.getByRole('dialog')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Close' }))

    expect(await screen.findByText('Fallback page')).toBeInTheDocument()
    expect(window.location.pathname).toBe('/fallback')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})
