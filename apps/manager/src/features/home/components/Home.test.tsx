import { type LogoIconProps, Rails, Tiles } from '@powercoach/ui'
import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { Provider } from 'react-redux'
import { createMemoryRouter, RouterProvider } from 'react-router'

import { mountRoutes } from '@/core'
import { createTestStore } from '@/test/utils/store'

import { homeRoutes } from '../constants'

vi.mock('@powercoach/ui', async (importOriginal) => {
  const ui = await importOriginal<typeof import('@powercoach/ui')>()
  const List = vi.fn(ui.Rails.List)
  const Root = vi.fn(ui.Tiles.Root)

  return {
    ...ui,
    LogoIcon: (props: LogoIconProps) => (
      <span data-testid="powercoach-mark" data-variant={props.variant}>
        <ui.LogoIcon {...props} />
      </span>
    ),
    Rails: { ...ui.Rails, List },
    RailsList: List,
    Tiles: { ...ui.Tiles, Root },
    TilesRoot: Root
  }
})

const sections = ['programs', 'reviews', 'messages', 'notes', 'stats'] as const
type Section = (typeof sections)[number]

function createRouter(path: string) {
  return createMemoryRouter(mountRoutes('/', homeRoutes), { initialEntries: [path] })
}

function renderHome(path = '/') {
  const router = createRouter(path)
  const { container } = render(
    <Provider store={createTestStore()}>
      <RouterProvider router={router} />
    </Provider>
  )

  return { container, router }
}

function expectHomeBorders(): void {
  const tiles = vi.mocked(Tiles.Root).mock.lastCall?.[0]
  const list = vi.mocked(Rails.List).mock.lastCall?.[0]
  expect({
    hidePerimeter: tiles?.hidePerimeter,
    railBorders: list?.railBorders,
    separator: tiles?.border ?? 1
  }).toEqual({ hidePerimeter: true, railBorders: 'parallel', separator: 1 })
}

function expectSelection(selected?: Section): void {
  const rails = screen.getAllByRole('button')
  expect(rails).toHaveLength(sections.length)
  sections.forEach((section, index) => {
    expect(rails[index]).toHaveAccessibleName(section)
    expect(rails[index]).toHaveAttribute('aria-expanded', String(section === selected))
  })
  if (selected) {
    expect(screen.getByRole('region', { name: selected })).toBeEmptyDOMElement()
  }
}

function getSidebar(container: HTMLElement): HTMLElement {
  return container.querySelectorAll<HTMLElement>('[data-area="sidebar"]').item(0)
}

function expectHomeLink(sidebar: HTMLElement): void {
  const link = within(sidebar).getByRole('link')
  expect(link).toHaveAccessibleName('Accueil Powercoach')
  expect(link).toHaveAttribute('href', '/')
  expect(link.tabIndex).toBeGreaterThanOrEqual(0)
  const mark = within(link).getByTestId('powercoach-mark')
  expect(mark).toBeVisible()
  expect(mark).not.toBeEmptyDOMElement()
  expect(mark).toHaveAttribute('data-variant', 'foreground')
  for (const label of within(sidebar).queryAllByText(/\S/)) {
    if (!mark.contains(label)) expect(label).not.toBeVisible()
  }
}

function getRail(section: Section): HTMLElement {
  return screen.getByRole('button', { name: section })
}

async function click(target: HTMLElement): Promise<void> {
  await act(async () => {
    fireEvent.click(target, { detail: 1 })
  })
}

async function pressEnter(target: HTMLElement): Promise<void> {
  await act(async () => {
    target.focus()
    expect(target).toHaveFocus()
    const key = { code: 'Enter', key: 'Enter' }
    // jsdom does not dispatch the browser's default click on Enter.
    if (fireEvent.keyDown(target, key)) {
      fireEvent.click(target, { detail: 0 })
    }
    fireEvent.keyUp(target, key)
  })
}

function observeTilesSize() {
  const observers = new Map<ResizeObserver, ResizeObserverCallback>()
  vi.stubGlobal(
    'ResizeObserver',
    class extends ResizeObserver {
      constructor(private readonly callback: ResizeObserverCallback) {
        super(callback)
      }

      override observe(target: Element): void {
        if (target.hasAttribute('data-layout')) observers.set(this, this.callback)
      }

      override disconnect(): void {
        observers.delete(this)
      }

      override unobserve(target: Element): void {
        if (target.hasAttribute('data-layout')) observers.delete(this)
      }
    }
  )

  return async (target: Element, width: number, height = 800): Promise<void> => {
    const size = { blockSize: height, inlineSize: width }
    const entry: ResizeObserverEntry = {
      borderBoxSize: [size],
      contentBoxSize: [size],
      contentRect: new DOMRectReadOnly(0, 0, width, height),
      devicePixelContentBoxSize: [size],
      target
    }
    await act(async () => {
      observers.forEach((callback, observer) => callback([entry], observer))
    })
  }
}

describe('Home', () => {
  beforeEach(() => {
    vi.mocked(Rails.List).mockClear()
    vi.mocked(Tiles.Root).mockClear()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('shows the home link and one collapsed Rails without a Tiles perimeter on /', async () => {
    const resize = observeTilesSize()
    const { container, router } = renderHome()
    const roots = container.querySelectorAll('[data-layout]')
    expect(roots).toHaveLength(1)
    await resize(roots.item(0), 390)
    const tiles = Array.from(roots.item(0).querySelectorAll('[data-area]'))
    expect(tiles.map((tile) => tile.getAttribute('data-area')).sort()).toEqual([
      'content',
      'sidebar'
    ])
    const sidebar = getSidebar(container)
    const content = container.querySelectorAll<HTMLElement>('[data-area="content"]').item(0)
    expectHomeLink(sidebar)
    expect(sidebar.tabIndex).toBeLessThan(0)
    expect(container.querySelectorAll('[data-rails-list]')).toHaveLength(1)
    const list = content.querySelector('[data-rails-list]')
    expect(list?.closest('[data-orientation]')).toHaveAttribute('data-orientation', 'horizontal')
    expectHomeBorders()
    expect(within(content).getAllByRole('button')).toHaveLength(sections.length)
    expect(screen.queryByText(/^(sidebar|content)$/)).not.toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/')
    expectSelection()

    const location = router.state.location
    await click(sidebar)
    expect(router.state.location).toEqual(location)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expectSelection()
  })

  it('reserves 48px above content below 3xl and 48px to its left from 3xl', () => {
    renderHome()
    const props = vi.mocked(Tiles.Root).mock.lastCall?.[0]
    expect(props?.layout).toEqual({
      '3xl': [['sidebar', 'content']],
      base: [['sidebar'], ['content']]
    })
    expect(props?.tracks?.base?.rows).toEqual([48, 'fill'])
    expect(props?.tracks?.['3xl']?.columns).toEqual([48, 'fill'])
    expect(props?.frozen).not.toBe(true)
    expect(props?.style ?? {}).not.toHaveProperty('--tiles-layout-duration')
    expect(props?.style ?? {}).not.toHaveProperty('--tiles-layout-easing')
  })

  it('keeps all rails collapsed on / with search and hash', () => {
    const { router } = renderHome('/?section=reviews#notes')
    expect(router.state.location).toMatchObject({
      hash: '#notes',
      pathname: '/',
      search: '?section=reviews'
    })
    expectSelection()
  })

  it('keeps the horizontal Rails on portrait height changes and on returning home', async () => {
    const resize = observeTilesSize()
    const { container, router } = renderHome()
    const tiles = container.querySelectorAll('[data-layout]').item(0)
    const list = container.querySelectorAll('[data-rails-list]').item(0)
    const home = router.state.location

    await resize(tiles, 430, 735)
    expectSelection()
    await click(getRail('reviews'))
    await resize(tiles, 430, 932)
    expectSelection('reviews')
    await act(() => router.navigate(-1))
    await resize(tiles, 430, 735)

    expect(router.state.location).toEqual(home)
    expect(list).toBeInTheDocument()
    expect(list.closest('[data-orientation]')).toHaveAttribute('data-orientation', 'horizontal')
    expectSelection()
  })

  it('keeps the home link and parallel borders on the same Rails across 48rem both ways', async () => {
    const resize = observeTilesSize()
    const { container, router } = renderHome('/reviews')
    const location = router.state.location
    const tiles = container.querySelectorAll('[data-layout]').item(0)
    const list = container.querySelectorAll('[data-rails-list]').item(0)
    const panel = screen.getByRole('region', { name: 'reviews' })
    for (const [width, orientation] of [
      [390, 'horizontal'],
      [768, 'vertical'],
      [1200, 'vertical'],
      [767, 'horizontal']
    ] as const) {
      await resize(tiles, width)
      expect(list).toBeInTheDocument()
      expect(list.closest('[data-orientation]')).toHaveAttribute('data-orientation', orientation)
      expectHomeBorders()
      const sidebar = getSidebar(container)
      expectHomeLink(sidebar)
      await click(sidebar)
      expect(panel).toBeInTheDocument()
      expectSelection('reviews')
      expect(router.state.location).toEqual(location)
    }
  })

  describe.each([
    { activate: click, input: 'click', suffix: '?periode=7#detail' },
    { activate: pressEnter, input: 'Enter', suffix: '' }
  ])('when activating Accueil Powercoach with $input', ({ activate, suffix }) => {
    it.each(sections)('returns from %s in one step even after reactivation', async (section) => {
      const { container, router } = renderHome('/' + section + suffix)
      const initial = router.state.location
      const list = container.querySelector('[data-rails-list]')
      expectSelection(section)
      expectHomeLink(getSidebar(container))
      await activate(screen.getByRole('link', { name: 'Accueil Powercoach' }))

      const home = router.state.location
      expect(home).toMatchObject({ hash: '', pathname: '/', search: '' })
      expect(list).toBeInTheDocument()
      expectSelection()
      await activate(screen.getByRole('link', { name: 'Accueil Powercoach' }))
      expect(router.state.location).toEqual(home)
      expectSelection()

      await act(() => router.navigate(-1))
      expect(router.state.location).toEqual(initial)
      expect(list).toBeInTheDocument()
      expectSelection(section)
    })
  })

  it.each(['/?periode=7', '/#detail', '/?periode=7#detail'])(
    'clears search and hash from %s through the home link',
    async (path) => {
      const { router } = renderHome(path)
      await click(screen.getByRole('link', { name: 'Accueil Powercoach' }))
      expect(router.state.location).toMatchObject({ hash: '', pathname: '/', search: '' })
      expectSelection()
    }
  )

  it.each(sections)('opens just the empty %s panel on direct entry', (section) => {
    const { router } = renderHome('/' + section)
    expect(router.state.location.pathname).toBe('/' + section)
    expectSelection(section)
  })

  it.each(sections)('keeps /%s with search and hash intact on reactivation', async (section) => {
    const { router } = renderHome('/' + section + '?periode=7#detail')
    const location = router.state.location
    expect(location).toMatchObject({
      hash: '#detail',
      pathname: '/' + section,
      search: '?periode=7'
    })
    expectSelection(section)
    await click(getRail(section))
    expect(router.state.location).toEqual(location)
    expectSelection(section)
    await pressEnter(getRail(section))
    expect(router.state.location).toEqual(location)
    expectSelection(section)
  })

  it.each(sections)('treats an undeclared subpath of /%s as a 404', (section) => {
    const router = createRouter('/' + section + '/detail')
    expect(Object.values(router.state.errors ?? {})).toContainEqual(
      expect.objectContaining({ status: 404 })
    )
  })

  it.each(sections)('opens %s from / in a single click and history step', async (section) => {
    const { router } = renderHome()
    const home = router.state.location
    await click(getRail(section))
    expect(router.state.location.pathname).toBe('/' + section)
    expectSelection(section)
    await act(() => router.navigate(-1))
    expect(router.state.location).toEqual(home)
    expectSelection()
  })

  it.each(sections)(
    'opens %s from another section with Enter in one history step',
    async (section) => {
      const previous = section === 'messages' ? 'reviews' : 'messages'
      const { router } = renderHome('/' + previous)
      const initial = router.state.location
      await pressEnter(getRail(section))
      expect(router.state.location.pathname).toBe('/' + section)
      expectSelection(section)
      await act(() => router.navigate(-1))
      expect(router.state.location).toEqual(initial)
      expectSelection(previous)
    }
  )

  it('keeps the same Rails through section changes, Back to / and Forward', async () => {
    const { container, router } = renderHome()
    const list = container.querySelector('[data-rails-list]')
    const home = router.state.location
    await click(getRail('messages'))
    expect(list).toBeInTheDocument()
    expectSelection('messages')
    const messages = router.state.location
    expect(messages.pathname).toBe('/messages')

    await click(getRail('notes'))
    expect(list).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/notes')
    expectSelection('notes')

    await act(() => router.navigate(-1))
    expect(list).toBeInTheDocument()
    expect(router.state.location).toEqual(messages)
    expectSelection('messages')

    await act(() => router.navigate(-1))
    expect(list).toBeInTheDocument()
    expect(router.state.location).toEqual(home)
    expectSelection()

    await act(() => router.navigate(1))
    expect(list).toBeInTheDocument()
    expect(router.state.location).toEqual(messages)
    expectSelection('messages')
  })
})
