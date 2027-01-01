import { apiSlice, type Athlete } from '@powercoach/data-react/rtk'
import { AvatarMenu, type LogoIconProps, Rails, Tiles } from '@powercoach/ui'
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { ChartLine, Dumbbell, Home, MessagesSquare, MonitorPlay, NotebookPen } from 'lucide-react'
import { Provider } from 'react-redux'
import { createMemoryRouter, RouterProvider } from 'react-router'

import { type Store } from '@/app'
import { SystemTheme } from '@/app/components/SystemTheme'
import { mountRoutes } from '@/core'
import { mockNotFoundLogs } from '@/test/utils/notFound'
import { mockRoster } from '@/test/utils/roster'
import { createTestStore } from '@/test/utils/store'

import { homeRoutes } from '../constants'

vi.mock('@powercoach/ui', async (importOriginal) => {
  const ui = await importOriginal<typeof import('@powercoach/ui')>()
  const AvatarMenuLink = vi.fn(ui.AvatarMenu.Link)
  const AvatarMenuRoot = vi.fn(ui.AvatarMenu.Root)
  const List = vi.fn(ui.Rails.List)
  const Root = vi.fn(ui.Tiles.Root)

  return {
    ...ui,
    AvatarMenu: { ...ui.AvatarMenu, Link: AvatarMenuLink, Root: AvatarMenuRoot },
    AvatarMenuLink,
    AvatarMenuRoot,
    LogoIcon: (props: LogoIconProps) => (
      <ui.LogoIcon {...props} data-testid="powercoach-mark" data-variant={props.variant} />
    ),
    Rails: { ...ui.Rails, List },
    RailsList: List,
    Tiles: { ...ui.Tiles, Root },
    TilesRoot: Root
  }
})

const sections = ['programs', 'reviews', 'messages', 'notes', 'stats'] as const
type Section = (typeof sections)[number]

const menuIcons = {
  home: Home,
  messages: MessagesSquare,
  notes: NotebookPen,
  programs: Dumbbell,
  reviews: MonitorPlay,
  stats: ChartLine
}

const athletes: Athlete[] = [
  {
    email: 'lea42@example.org',
    firstName: 'Léa',
    id: 42,
    lastName: 'Martin',
    organizationId: 7,
    slug: 'lea-le-gall-42'
  },
  {
    email: 'lea57@example.org',
    firstName: 'Léa',
    id: 57,
    lastName: 'Martin',
    organizationId: 7,
    slug: 'lea-martin-57'
  },
  {
    email: 'alice@example.org',
    firstName: 'alice',
    id: 68,
    lastName: 'durand',
    organizationId: 7,
    slug: 'alice-durand-68'
  }
]

const coach = { index: 0, name: 'Alex Roy', prefix: '' }
const lea = { index: 1, name: 'Léa Martin', prefix: '/lea-le-gall-42' }
const namesake = { index: 2, name: 'Léa Martin', prefix: '/lea-martin-57' }
type Person = typeof coach

function getAvatars(): HTMLElement[] {
  return within(getSidebar(document.body)).getAllByRole('button')
}

function getAvatar(person: Person, buttons = getAvatars()): HTMLElement {
  const avatar = buttons[person.index]
  assert.isDefined(avatar)
  expect(avatar).toHaveAccessibleName('Navigation de ' + person.name)
  return avatar
}

function expectActiveAvatar(person?: Person): void {
  const buttons = getAvatars()
  expect(buttons.filter((button) => button.hasAttribute('data-active'))).toEqual(
    person ? [getAvatar(person, buttons)] : []
  )
}

async function openMenu(person: Person, active?: Section, activate = click): Promise<HTMLElement> {
  await activate(getAvatar(person))
  const group = await screen.findByRole('group', { name: person.name })
  expect(within(group).getByText(person.name)).toBeVisible()
  const links = within(group).getAllByRole('link')
  expect(links).toHaveLength(6)
  const labels = ['home', ...sections] as const
  labels.forEach((label, index) => {
    const link = links[index]
    expect(link).toHaveAccessibleName(label)
    const calls = vi
      .mocked(AvatarMenu.Link)
      .mock.calls.filter(([props]) => props.children === label)
    expect(calls.length).toBeGreaterThan(0)
    for (const [{ icon }] of calls) expect(icon.type).toBe(menuIcons[label])
    const destination = label === 'home' ? person.prefix || '/' : person.prefix + '/' + label
    expect(link).toHaveAttribute('href', destination)
    if (label === active) expect(link).toHaveAttribute('data-active')
    else expect(link).not.toHaveAttribute('data-active')
  })
  return group
}

async function followLink(group: HTMLElement, name: 'home' | Section): Promise<void> {
  await click(within(group).getByRole('link', { name }))
  await waitFor(() => expect(group).not.toBeVisible())
}

function createRouter(path: string) {
  return createMemoryRouter(mountRoutes('/', homeRoutes), { initialEntries: [path] })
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

function getContent() {
  const content = document.querySelectorAll<HTMLElement>('[data-area="content"]').item(0)
  return within(content)
}

function expectSelection(selected?: Section): void {
  const content = getContent()
  const rails = content.getAllByRole('button')
  expect(rails).toHaveLength(sections.length)
  sections.forEach((section, index) => {
    expect(rails[index]).toHaveAccessibleName(section)
    expect(rails[index]).toHaveAttribute('aria-expanded', String(section === selected))
  })
  if (selected) {
    expect(content.getByRole('region', { name: selected })).toBeEmptyDOMElement()
  }
}

function getSidebar(container: HTMLElement): HTMLElement {
  return container.querySelectorAll<HTMLElement>('[data-area="sidebar"]').item(0)
}

function expectHomeLink(
  sidebar: HTMLElement,
  variant: LogoIconProps['variant'] = 'black-outline'
): void {
  const link = within(sidebar).getByRole('link')
  expect(link).toHaveAccessibleName('Accueil Powercoach')
  expect(link).toHaveAttribute('href', '/')
  expect(link.tabIndex).toBeGreaterThanOrEqual(0)
  const mark = within(link).getByTestId('powercoach-mark')
  expect(mark).toBeVisible()
  expect(mark).not.toBeEmptyDOMElement()
  expect(mark).toHaveAttribute('data-variant', variant)
  for (const label of within(link).queryAllByText(/\S/)) {
    if (!mark.contains(label)) expect(label).not.toBeVisible()
  }
}

function getRail(section: Section): HTMLElement {
  return getContent().getByRole('button', { name: section })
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
  let store: Store
  let roster: ReturnType<typeof mockRoster>

  function renderHome(path = '/') {
    const router = createRouter(path)
    const { container } = render(
      <Provider store={store}>
        <RouterProvider router={router} />
      </Provider>
    )
    return { container, router }
  }

  beforeEach(() => {
    store = createTestStore()
    roster = mockRoster()
    vi.mocked(AvatarMenu.Link).mockClear()
    vi.mocked(AvatarMenu.Root).mockClear()
    vi.mocked(Rails.List).mockClear()
    vi.mocked(Tiles.Root).mockClear()
  })

  afterEach(() => {
    cleanup()
    store.dispatch(apiSlice.util.resetApiState())
    roster.respond([])
    vi.unstubAllGlobals()
  })

  describe('when loading the roster', () => {
    it('keeps coach navigation usable and then shows the unfiltered roster in response order', async () => {
      const { container, router } = renderHome()
      const sidebar = getSidebar(container)
      expect(within(sidebar).queryByRole('button')).not.toBeInTheDocument()
      await click(getRail('messages'))
      expectSelection('messages')
      await pressEnter(screen.getByRole('link', { name: 'Accueil Powercoach' }))
      expect(router.state.location.pathname).toBe('/')
      expectSelection()
      expect(within(sidebar).queryByRole('button')).not.toBeInTheDocument()
      await click(getRail('reviews'))
      const request = roster.fetch.mock.calls[0]?.[0]
      assert.instanceOf(request, Request)
      expect(request.method).toBe('GET')
      expect(new URL(request.url)).toMatchObject({
        origin: window.location.origin,
        pathname: '/api/v1/coach/roster',
        search: ''
      })

      roster.respond(athletes)
      const people = await within(sidebar).findAllByRole('button')
      expect(people).toHaveLength(4)
      const expected = [
        ['Alex Roy', 'AR'],
        ['Léa Martin', 'LM'],
        ['Léa Martin', 'LM'],
        ['alice durand', 'AD']
      ] as const
      expected.forEach(([name, initials], index) => {
        expect(people[index]).toHaveAccessibleName('Navigation de ' + name)
        expect(people[index]).toHaveTextContent(initials)
      })
      expectActiveAvatar(coach)
      expectSelection('reviews')
    })

    it('keeps the combining accent and the full surname initial in the avatar', async () => {
      roster.respond([
        {
          email: 'elise@example.org',
          firstName: 'e\u0301lise',
          id: 76,
          lastName: '𠮷田',
          organizationId: 7,
          slug: 'elise-yoshida-76'
        }
      ])
      renderHome()
      const avatar = await screen.findByRole('button', { name: /^Navigation de .*𠮷田$/ })
      expect(avatar).toBeVisible()
      expect(avatar.textContent?.normalize('NFC')).toContain('É𠮷')
    })

    it('keeps only the coach when the organization has no athletes', async () => {
      roster.respond([])
      const { container } = renderHome()
      const sidebar = getSidebar(container)
      const avatar = await within(sidebar).findByRole('button')
      expect(avatar).toHaveAccessibleName('Navigation de Alex Roy')
      expect(avatar).toHaveTextContent('AR')
      expectActiveAvatar()
      expectSelection()
    })

    it.each(['', ...sections.map((section) => '/' + section)])(
      'retains a bookmarked /lea-le-gall-42%s until the renamed athlete can be identified',
      async (suffix) => {
        const path = lea.prefix + suffix
        const { router } = renderHome(path + '?annee=2026#bilan')
        const initial = router.state.location
        expect(initial).toMatchObject({ hash: '#bilan', pathname: path, search: '?annee=2026' })
        expect(screen.queryByText('404 Not Found')).not.toBeInTheDocument()
        expect(screen.queryByRole('button', { name: /^Navigation de / })).not.toBeInTheDocument()
        roster.respond(athletes)
        await screen.findByRole('button', { name: 'Navigation de Alex Roy' })
        expect(router.state.location).toEqual(initial)
        const section = sections.find((label) => '/' + label === suffix)
        expectSelection(section)
        expectActiveAvatar(section ? lea : undefined)
        expect(getAvatar(lea)).toHaveTextContent('LM')
        if (section) {
          await pressEnter(getRail(section))
          expect(router.state.location).toEqual(initial)
        }
        await openMenu(lea, section)
        expect(router.state.location).toEqual(initial)
      }
    )

    it.each(['/lea-martin-42', '/lea-roy-42/notes'])(
      'waits for the roster before rejecting %s',
      async (path) => {
        mockNotFoundLogs(path)
        const { router } = renderHome(path)
        expect(screen.queryByText('404 Not Found')).not.toBeInTheDocument()
        roster.respond(athletes)
        expect(await screen.findByText('404 Not Found')).toBeInTheDocument()
        expect(router.state.location.pathname).toBe(path)
        expect(screen.queryByRole('button', { name: 'notes' })).not.toBeInTheDocument()
      }
    )

    it.each(['/lea-martin-57/unknown', '/lea-le-gall-42/stats/detail'])(
      'keeps the usual 404 for %s',
      async (path) => {
        mockNotFoundLogs(path)
        roster.respond(athletes)
        const { router } = renderHome(path)
        expect(await screen.findByText('404 Not Found')).toBeInTheDocument()
        expect(router.state.location.pathname).toBe(path)
      }
    )
  })

  describe('when the roster is available', () => {
    async function renderRoster(path = '/') {
      roster.respond(athletes)
      const view = renderHome(path)
      await within(getSidebar(view.container)).findByRole('button', {
        name: 'Navigation de Alex Roy'
      })
      return view
    }

    it('keeps the avatars centered and the menu aligned with the sidebar across 48rem', async () => {
      const resize = observeTilesSize()
      const { container, router } = await renderRoster('/lea-martin-57/notes')
      const tiles = container.querySelectorAll('[data-layout]').item(0)
      const list = container.querySelector('[data-rails-list]')
      const initial = router.state.location
      for (const width of [390, 768, 767]) {
        await resize(tiles, width)
        const menu = vi.mocked(AvatarMenu.Root).mock.lastCall?.[0]
        expect(menu?.disableTranslation).toBe(true)
        expect(menu?.orientation ?? 'vertical').toBe(width < 768 ? 'horizontal' : 'vertical')
        expect(router.state.location).toEqual(initial)
        expect(list).toBeInTheDocument()
        expectActiveAvatar(namesake)
        expectSelection('notes')
      }
    })

    it.each([390, 1200])(
      'keeps xl avatars and md menus when navigating between athlete and coach at %ipx',
      async (width) => {
        const resize = observeTilesSize()
        const { container, router } = await renderRoster()
        await resize(container.querySelectorAll('[data-layout]').item(0), width)

        await followLink(await openMenu(lea), 'notes')
        expect(router.state.location.pathname).toBe(lea.prefix + '/notes')
        expectActiveAvatar(lea)
        await followLink(await openMenu(coach), 'home')
        expect(router.state.location.pathname).toBe('/')
        expectActiveAvatar()

        const menus = vi.mocked(AvatarMenu.Root).mock.calls
        expect(menus.length).toBeGreaterThan(0)
        for (const [{ size = 'md', disableTranslation }] of menus) {
          const sizes = typeof size === 'string' ? { avatar: size, popup: size } : size
          expect(sizes.avatar).toBe('xl')
          expect(sizes.popup ?? 'md').toBe('md')
          expect(disableTranslation).toBe(true)
        }
      }
    )

    it('opens and dismisses another menu without changing selection or history', async () => {
      const { router } = await renderRoster()
      const initial = router.state.location
      await click(getRail('reviews'))
      const reviews = router.state.location
      const group = await openMenu(lea, undefined, pressEnter)
      expect(router.state.location).toEqual(reviews)
      expectActiveAvatar(coach)
      expectSelection('reviews')
      fireEvent.keyDown(within(group).getByRole('link', { name: 'home' }), { key: 'Escape' })
      await waitFor(() => expect(group).not.toBeVisible())
      expect(router.state.location).toEqual(reviews)
      expectActiveAvatar(coach)
      await act(() => router.navigate(-1))
      expect(router.state.location).toEqual(initial)
      expectActiveAvatar()
    })

    it('retains the person through rail changes and restores each home and section with history', async () => {
      const { container, router } = await renderRoster('/reviews')
      const list = container.querySelector('[data-rails-list]')
      const reviews = router.state.location
      const group = await openMenu(lea)
      expect(router.state.location).toEqual(reviews)
      expectActiveAvatar(coach)
      await followLink(group, 'home')
      const home = router.state.location
      expect(home.pathname).toBe(lea.prefix)
      expectActiveAvatar()
      expectSelection()

      await click(getRail('notes'))
      const notes = router.state.location
      expect(notes.pathname).toBe(lea.prefix + '/notes')
      expectActiveAvatar(lea)
      expectSelection('notes')
      await pressEnter(getRail('stats'))
      expect(router.state.location.pathname).toBe(lea.prefix + '/stats')
      expectActiveAvatar(lea)
      expectSelection('stats')
      await followLink(await openMenu(coach), 'home')
      expect(router.state.location.pathname).toBe('/')
      expectActiveAvatar()
      expectSelection()
      await click(getRail('messages'))
      expect(router.state.location.pathname).toBe('/messages')
      expectActiveAvatar(coach)
      expect(list).toBeInTheDocument()

      await act(() => router.navigate(-3))
      expect(router.state.location).toEqual(notes)
      expectActiveAvatar(lea)
      expectSelection('notes')
      await act(() => router.navigate(-1))
      expect(router.state.location).toEqual(home)
      expectActiveAvatar()
      expectSelection()
      await act(() => router.navigate(-1))
      expect(router.state.location).toEqual(reviews)
      expectActiveAvatar(coach)
      expectSelection('reviews')
      await act(() => router.navigate(2))
      expect(router.state.location).toEqual(notes)
      expectActiveAvatar(lea)
      expectSelection('notes')
      expect(list).toBeInTheDocument()
    })

    it.each(sections)('switches %s between homonyms and the coach by menu', async (section) => {
      const { container, router } = await renderRoster()
      const list = container.querySelector('[data-rails-list]')
      for (const person of [lea, namesake, coach]) {
        const initial = router.state.location
        const group = await openMenu(person)
        expect(router.state.location).toEqual(initial)
        await followLink(group, section)
        expect(router.state.location.pathname).toBe(person.prefix + '/' + section)
        expectActiveAvatar(person)
        expectSelection(section)
        expect(list).toBeInTheDocument()
      }
      await openMenu(coach, section)
    })

    it.each([
      { activate: click, suffix: '' },
      { activate: pressEnter, suffix: '/stats' }
    ])(
      'returns from an athlete$suffix through the P in one history step',
      async ({ activate, suffix }) => {
        const { container, router } = await renderRoster(
          namesake.prefix + suffix + '?periode=7#detail'
        )
        const list = container.querySelector('[data-rails-list]')
        const initial = router.state.location
        await activate(screen.getByRole('link', { name: 'Accueil Powercoach' }))
        expect(router.state.location).toMatchObject({ hash: '', pathname: '/', search: '' })
        expectActiveAvatar()
        expectSelection()
        await act(() => router.navigate(-1))
        expect(router.state.location).toEqual(initial)
        expectSelection(suffix ? 'stats' : undefined)
        expectActiveAvatar(suffix ? namesake : undefined)
        expect(list).toBeInTheDocument()
      }
    )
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

  describe('when the theme changes', () => {
    function mockSystemTheme(dark: boolean) {
      const media = '(prefers-color-scheme: dark)'
      const scheme = Object.assign(new EventTarget(), { matches: dark, media })
      vi.stubGlobal('matchMedia', (query: string) =>
        query === media
          ? scheme
          : Object.assign(new EventTarget(), { matches: false, media: query })
      )
      return scheme
    }

    afterEach(() => {
      cleanup()
      document.documentElement.classList.remove('dark')
      document.body.classList.remove('dark', 'light')
    })

    it.each([
      { path: '/', systemDark: false, theme: 'dark', width: 390 },
      { path: '/reviews', systemDark: false, theme: 'dark', width: 1200 },
      { path: '/reviews', systemDark: true, theme: 'light', width: 1200 }
    ])(
      'honors the $theme body theme on $path without changing the active avatar',
      async ({ path, width, theme, systemDark }) => {
        mockSystemTheme(systemDark)
        const resize = observeTilesSize()
        render(<SystemTheme />)
        roster.respond(athletes)
        const { container } = renderHome(path)
        await screen.findByRole('button', { name: 'Navigation de Alex Roy' })
        await resize(container.querySelectorAll('[data-layout]').item(0), width)
        const fallback = systemDark ? 'white-outline' : 'black-outline'
        const selected = path === '/' ? undefined : coach
        expectHomeLink(getSidebar(container), fallback)
        expectActiveAvatar(selected)
        await act(async () => {
          document.body.classList.add(theme)
        })
        expectHomeLink(getSidebar(container), theme === 'dark' ? 'white-outline' : 'black-outline')
        expectActiveAvatar(selected)
        await act(async () => {
          document.body.classList.remove(theme)
        })
        expectHomeLink(getSidebar(container), fallback)
        expectActiveAvatar(selected)
      }
    )

    it.each(
      [coach, lea].flatMap(({ prefix }) => [
        prefix || '/',
        ...sections.map((section) => prefix + '/' + section)
      ])
    )('switches the home mark in both orientations on %s', async (path) => {
      const scheme = mockSystemTheme(false)
      const resize = observeTilesSize()
      render(<SystemTheme />)
      roster.respond(athletes)
      const { container } = renderHome(path)
      await screen.findByRole('button', { name: 'Navigation de Alex Roy' })
      const tiles = container.querySelectorAll('[data-layout]').item(0)
      for (const width of [390, 1200]) {
        await resize(tiles, width)
        expectHomeLink(getSidebar(container))
        for (const matches of [true, false]) {
          await act(async () => {
            scheme.matches = matches
            scheme.dispatchEvent(
              Object.assign(new Event('change'), { matches, media: scheme.media })
            )
          })
          expectHomeLink(getSidebar(container), matches ? 'white-outline' : 'black-outline')
        }
      }
    })
  })

  it('reserves 72px above content below 3xl and 72px to its left from 3xl', () => {
    renderHome()
    const props = vi.mocked(Tiles.Root).mock.lastCall?.[0]
    expect(props?.layout).toEqual({
      '3xl': [['sidebar', 'content']],
      base: [['sidebar'], ['content']]
    })
    expect(props?.tracks?.base?.rows).toEqual([72, 'fill'])
    expect(props?.tracks?.['3xl']?.columns).toEqual([72, 'fill'])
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
