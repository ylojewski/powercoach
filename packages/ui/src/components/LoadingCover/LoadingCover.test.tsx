import { type useRender } from '@base-ui/react/use-render'
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import {
  createRef,
  type ComponentPropsWithRef,
  type ComponentType,
  type CSSProperties,
  type MouseEvent,
  type Ref,
  type SVGProps
} from 'react'
import { afterEach, assert, describe, expect, expectTypeOf, it, vi } from 'vitest'

import * as PackageExports from '../..'
import {
  type LoadingCover as PublicLoadingCover,
  type LoadingCoverCascadeProps,
  type LoadingCoverCascadeState,
  type LoadingCoverLogoProps,
  type LoadingCoverLogoState,
  type LoadingCoverNamespace,
  type LoadingCoverRevealAnimationProps,
  type LoadingCoverRootProps,
  type LoadingCoverRootState,
  type LoadingCoverVisualState,
  type LogoIconProps,
  type RevealAnimationProps
} from '../..'
import { RevealAnimation } from '../../animations/RevealAnimation/RevealAnimation'

vi.mock('../../animations/RevealAnimation/RevealAnimation', { spy: true })

vi.mock('../LogoIcon/LogoIcon', async (importActual) => {
  const actual = await importActual<typeof import('../LogoIcon/LogoIcon')>()
  return {
    ...actual,
    LogoIcon: (props: LogoIconProps) => (
      <actual.LogoIcon
        {...props}
        ref={(svg) => {
          if (svg) ICON_PROPS.set(svg, props)
          if (typeof props.ref === 'function') return props.ref(svg)
          if (props.ref) props.ref.current = svg
        }}
      />
    )
  }
})

interface LoadingCoverNamespaceContract {
  Cascade: ComponentType<LoadingCoverCascadeProps>
  Logo: ComponentType<LoadingCoverLogoProps>
  Root: ComponentType<LoadingCoverRootProps>
}

interface LoadingCoverPackageContract {
  Components: typeof PackageExports.Components & {
    LoadingCover: LoadingCoverNamespaceContract
  }
  LoadingCover: LoadingCoverNamespaceContract
  LoadingCoverCascade: LoadingCoverNamespaceContract['Cascade']
  LoadingCoverLogo: LoadingCoverNamespaceContract['Logo']
  LoadingCoverRoot: LoadingCoverNamespaceContract['Root']
  Ui: typeof PackageExports.Ui & {
    Components: typeof PackageExports.Components & {
      LoadingCover: LoadingCoverNamespaceContract
    }
  }
}

interface LoadingCoverCssProperties extends CSSProperties {
  '--consumer-loading-state'?: string
}

type ExpectedLoadingCoverCascadeProps = Omit<
  useRender.ComponentProps<'div', LoadingCoverCascadeState>,
  'className' | 'style' | 'ref'
> & {
  className?: string | ((state: LoadingCoverCascadeState) => string | undefined)
  ref?: Ref<HTMLElement>
  style?: CSSProperties | ((state: LoadingCoverCascadeState) => CSSProperties | undefined)
}

type ExpectedLoadingCoverRootProps = Omit<
  useRender.ComponentProps<'div', LoadingCoverRootState>,
  'className' | 'style' | 'ref'
> & {
  animationState?: 'idle' | 'paused' | 'running'
  'aria-label'?: string
  className?: string | ((state: LoadingCoverRootState) => string | undefined)
  fullscreen?: boolean
  loading: boolean
  ref?: Ref<HTMLElement>
  revealAnimationProps?: LoadingCoverRevealAnimationProps
  style?: CSSProperties | ((state: LoadingCoverRootState) => CSSProperties | undefined)
}

const ICON_PROPS = new WeakMap<SVGSVGElement, LogoIconProps>()
const LOADING_COVER_FALLBACK: LoadingCoverNamespaceContract = {
  Cascade: () => null,
  Logo: () => null,
  Root: () => null
}

const PACKAGE_EXPORTS = PackageExports as typeof PackageExports & LoadingCoverPackageContract
const LoadingCover =
  (PackageExports as unknown as Partial<LoadingCoverPackageContract>).LoadingCover ??
  LOADING_COVER_FALLBACK
const REVEAL_TRANSITION_PROPERTY = 'clip-path'

function getRequiredElement<TElement extends Element>(
  element: TElement | null | undefined,
  message: string
): TElement {
  if (element == null) {
    throw new Error(message)
  }

  return element
}

function getLoadingRoot(testId: string): HTMLElement {
  return getRequiredElement(screen.queryByTestId(testId), `Expected LoadingCover Root ${testId}`)
}

function getDirectLoadingContent(root: HTMLElement): HTMLElement {
  return getRequiredElement(
    Array.from(root.children).find((element) => element.hasAttribute('data-loading-cover-content')),
    'Expected Root to own a direct application-content wrapper'
  ) as HTMLElement
}

function getDirectLoadingLayer(root: HTMLElement): HTMLElement {
  return getRequiredElement(
    Array.from(root.children).find((element) => element.hasAttribute('data-loading-cover-layer')),
    'Expected Root to own a direct local loading layer'
  ) as HTMLElement
}

function getLayerFromStatusText(text: string): HTMLElement {
  return getRequiredElement(
    screen.getByText(text).closest<HTMLElement>('[data-loading-cover-layer]'),
    `Expected ${text} status to belong to a loading layer`
  )
}

function getRevealRoot(layer: HTMLElement): HTMLElement {
  return getRequiredElement(
    layer.querySelector<HTMLElement>('[data-motion="reveal"]'),
    'Expected LoadingCover layer to compose RevealAnimation'
  )
}

function getRevealOverlay(layer: HTMLElement): HTMLElement {
  return getRequiredElement(
    layer.querySelector<HTMLElement>('[data-reveal-overlay]'),
    'Expected LoadingCover layer to contain the RevealAnimation overlay'
  )
}

function completeCurrentRevealTarget(layer: HTMLElement) {
  fireEvent.transitionEnd(getRevealOverlay(layer), {
    propertyName: REVEAL_TRANSITION_PROPERTY
  })
}

function expectOrderedStates(
  observedStates: LoadingCoverVisualState[],
  expectedStates: LoadingCoverVisualState[]
) {
  let previousIndex = -1

  for (const expectedState of expectedStates) {
    const nextIndex = observedStates.findIndex(
      (observedState, index) => index > previousIndex && observedState === expectedState
    )

    expect(nextIndex).toBeGreaterThan(previousIndex)
    previousIndex = nextIndex
  }
}

function createMatchMedia(reducedMotion: boolean) {
  return vi.fn().mockImplementation((query: string) => ({
    addEventListener: vi.fn(),
    addListener: vi.fn(),
    dispatchEvent: vi.fn(() => true),
    matches: reducedMotion && query === '(prefers-reduced-motion: reduce)',
    media: query,
    onchange: null,
    removeEventListener: vi.fn(),
    removeListener: vi.fn()
  }))
}

afterEach(() => {
  document.body.className = ''
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

describe('LoadingCover', () => {
  function playback(
    layer: HTMLElement,
    surface: 'data-reveal-overlay-surface' | 'data-reveal-source' = 'data-reveal-overlay-surface'
  ) {
    const svg = getRequiredElement(
      layer.querySelector<SVGSVGElement>(`[${surface}] [data-loading-cover-logo]`),
      'Expected a loading icon on the reveal surface'
    )
    const props = ICON_PROPS.get(svg)
    assert.isDefined(props)
    return props
  }

  async function completeVisiblePlayback(layer: HTMLElement) {
    await waitFor(() => expect(playback(layer).loop ?? false).toBe(false))
    const { animationState, onPlaybackComplete } = playback(layer)
    expect(animationState).toBe('running')
    assert(
      typeof onPlaybackComplete === 'function',
      'Expected a visible playback completion handler'
    )
    await act(async () => {
      onPlaybackComplete()
    })
  }

  async function completeEntrance(layer: HTMLElement) {
    const overlay = getRevealOverlay(layer)
    await waitFor(() => expect(getComputedStyle(overlay).clipPath).toBe('inset(0 0 0 0)'))
    completeCurrentRevealTarget(layer)
  }

  it('UC-001 / UC-019 / EX-007 - exposes the public namespace, corrected Base UI prop aliases, and package assemblies', () => {
    expect(PACKAGE_EXPORTS.LoadingCover).toBeDefined()
    expect(Object.keys(PACKAGE_EXPORTS.LoadingCover).sort()).toEqual(['Cascade', 'Logo', 'Root'])
    expect(PACKAGE_EXPORTS.LoadingCoverCascade).toBe(PACKAGE_EXPORTS.LoadingCover.Cascade)
    expect(PACKAGE_EXPORTS.LoadingCoverLogo).toBe(PACKAGE_EXPORTS.LoadingCover.Logo)
    expect(PACKAGE_EXPORTS.LoadingCoverRoot).toBe(PACKAGE_EXPORTS.LoadingCover.Root)
    expect(PACKAGE_EXPORTS.Components.LoadingCover).toBe(PACKAGE_EXPORTS.LoadingCover)
    expect(PACKAGE_EXPORTS.Ui.Components.LoadingCover).toBe(PACKAGE_EXPORTS.LoadingCover)

    expectTypeOf<LoadingCoverNamespace['Cascade']>().toEqualTypeOf<
      typeof PACKAGE_EXPORTS.LoadingCoverCascade
    >()
    expectTypeOf<PublicLoadingCover.Cascade.Props>().toEqualTypeOf<LoadingCoverCascadeProps>()
    expectTypeOf<PublicLoadingCover.Cascade.State>().toEqualTypeOf<LoadingCoverCascadeState>()
    expectTypeOf<PublicLoadingCover.Root.Props>().toEqualTypeOf<LoadingCoverRootProps>()
    expectTypeOf<PublicLoadingCover.Root.State>().toEqualTypeOf<LoadingCoverRootState>()
    expectTypeOf<PublicLoadingCover.Logo.Props>().toEqualTypeOf<LoadingCoverLogoProps>()
    expectTypeOf<PublicLoadingCover.Logo.State>().toEqualTypeOf<LoadingCoverLogoState>()
    expectTypeOf<LoadingCoverCascadeProps>().toEqualTypeOf<ExpectedLoadingCoverCascadeProps>()
    expectTypeOf<LoadingCoverRootProps>().toEqualTypeOf<ExpectedLoadingCoverRootProps>()
    expectTypeOf<SVGProps<SVGSVGElement>>().toExtend<LoadingCoverLogoProps>()
    expectTypeOf<
      Extract<
        'variant' | 'animationState' | 'loop' | 'onPlaybackComplete',
        keyof LoadingCoverLogoProps
      >
    >().toBeNever()
    expectTypeOf<Extract<'logo', keyof LoadingCoverRootProps>>().toBeNever()
    expectTypeOf<LoadingCoverLogoProps['ref']>().toEqualTypeOf<Ref<SVGSVGElement> | undefined>()
    expectTypeOf<LoadingCoverCascadeState>().toEqualTypeOf<{ resolved: boolean }>()
    expectTypeOf<LoadingCoverRootState>().toEqualTypeOf<{
      busy: boolean
      fullscreen: boolean
      loading: boolean
      visualState: LoadingCoverVisualState
    }>()
    expectTypeOf<LoadingCoverVisualState>().toEqualTypeOf<
      'hidden' | 'revealing' | 'revealed' | 'unrevealing'
    >()
    expectTypeOf<LoadingCoverRevealAnimationProps>().toEqualTypeOf<
      Omit<
        RevealAnimationProps,
        'children' | 'contentMode' | 'render' | 'reveal' | 'scale' | 'unrevealBehavior'
      >
    >()
    expectTypeOf<LoadingCoverRootProps['loading']>().toEqualTypeOf<boolean>()
  })

  it('UC-001 / UC-018 - renders stable default elements, refs, native props, and the initial public state', () => {
    const cascadeRef = createRef<HTMLElement>()
    const logoRef = createRef<SVGSVGElement>()
    const rootRef = createRef<HTMLElement>()

    render(
      <LoadingCover.Cascade data-testid="cascade" ref={cascadeRef}>
        <LoadingCover.Root
          data-consumer-root="preserved"
          data-testid="root"
          fullscreen
          loading={false}
          ref={rootRef}
        >
          application content
        </LoadingCover.Root>
        <LoadingCover.Logo data-consumer-logo="preserved" ref={logoRef} />
      </LoadingCover.Cascade>
    )

    const cascade = screen.getByTestId('cascade')
    const root = getLoadingRoot('root')
    const content = getDirectLoadingContent(root)
    const logo = getRequiredElement(
      document.querySelector<SVGSVGElement>('[data-consumer-logo="preserved"]'),
      'Expected direct LoadingCover Logo'
    )

    expect(cascade.tagName).toBe('DIV')
    expect(cascadeRef.current).toBe(cascade)
    expect(cascade).toHaveAttribute('data-loading-cover-cascade')
    expect(cascade).toHaveAttribute('data-loading-cover-cascade-state', 'resolved')
    expect(root.tagName).toBe('DIV')
    expect(rootRef.current).toBe(root)
    expect(root).toHaveAttribute('data-consumer-root', 'preserved')
    expect(root).toHaveAttribute('data-loading-cover-root')
    expect(root).toHaveAttribute('data-loading-cover-state', 'hidden')
    expect(root).toHaveAttribute('data-fullscreen')
    expect(root).not.toHaveAttribute('data-loading')
    expect(content).toHaveTextContent('application content')
    expect(content).not.toHaveAttribute('inert')
    expect(content).not.toHaveAttribute('aria-hidden')
    expect(content).not.toHaveAttribute('aria-busy')
    expect(root.querySelector('[data-loading-cover-layer]')).not.toBeInTheDocument()
    expect(root.querySelector('[data-loading-cover-status]')).not.toBeInTheDocument()
    expect(logo.tagName.toLowerCase()).toBe('svg')
    expect(logoRef.current).toBe(logo)
    expect(logo).toHaveAttribute('data-loading-cover-logo')
    expect(logo).toHaveAttribute('data-consumer-logo', 'preserved')
    expect(root).not.toHaveAttribute('data-loading-cover-depth')
    expect(cascade).not.toHaveAttribute('data-loading-cover-member-count')
  })

  it('UC-002 / UC-003 / UC-004 / UC-005 / UC-016 / UC-018 / EX-001 / CR-002 - finishes entrance and the current icon turn before exiting and releases content when unreveal starts', async () => {
    const onRevealChange = vi.fn()
    const onRevealComplete = vi.fn()
    const onRevealStart = vi.fn()
    const observedStates: LoadingCoverVisualState[] = []
    const renderRoot = (loading: boolean) => (
      <LoadingCover.Cascade data-testid="cascade">
        <LoadingCover.Root
          aria-label="Loading training plan"
          className={(state: LoadingCoverRootState) => {
            observedStates.push(state.visualState)
            return undefined
          }}
          data-testid="root"
          loading={loading}
          revealAnimationProps={{ onRevealChange, onRevealComplete, onRevealStart }}
        >
          <button type="button">edit training plan</button>
        </LoadingCover.Root>
      </LoadingCover.Cascade>
    )
    const view = render(renderRoot(false))
    const root = getLoadingRoot('root')
    const content = getDirectLoadingContent(root)
    const applicationButton = screen.getByRole('button', { name: 'edit training plan' })

    expect(applicationButton).toBeInTheDocument()
    expect(root).toHaveAttribute('data-loading-cover-state', 'hidden')

    view.rerender(renderRoot(true))

    await waitFor(() => expect(root).toHaveAttribute('data-loading-cover-state', 'revealing'))

    const layer = getDirectLoadingLayer(root)
    const revealRoot = getRevealRoot(layer)
    const status = screen.getByRole('status')

    expect(root).toHaveAttribute('data-loading')
    expect(applicationButton).toBeInTheDocument()
    expect(content).toContainElement(applicationButton)
    expect(screen.queryByRole('button', { name: 'edit training plan' })).not.toBeInTheDocument()
    expect(content).toHaveAttribute('inert')
    expect(content).toHaveAttribute('aria-hidden', 'true')
    expect(content).toHaveAttribute('aria-busy', 'true')
    expect(status).toHaveAttribute('aria-live', 'polite')
    expect(status).toHaveAttribute('aria-atomic', 'true')
    expect(status).toHaveAttribute('data-loading-cover-status')
    expect(status).toHaveTextContent('Loading training plan')
    expect(root).not.toHaveAttribute('aria-label')
    expect(revealRoot).toHaveAttribute('data-motion', 'reveal')
    expect(revealRoot).toHaveAttribute('data-content-mode', 'flow')
    expect(revealRoot).toHaveAttribute('data-unreveal-behavior', 'continue')
    expect(layer.querySelectorAll('[data-loading-cover-logo]')).toHaveLength(2)
    await waitFor(() => expect(onRevealStart).toHaveBeenCalledWith(true))
    expect(onRevealChange).toHaveBeenCalledWith(true)

    view.rerender(renderRoot(false))

    expect(root).toHaveAttribute('data-loading-cover-state', 'revealing')
    expect(root).not.toHaveAttribute('data-loading')
    expect(applicationButton).toBeInTheDocument()
    expect(content).toContainElement(applicationButton)
    expect(screen.queryByRole('button', { name: 'edit training plan' })).not.toBeInTheDocument()
    expect(onRevealChange).not.toHaveBeenCalledWith(false)

    await completeEntrance(layer)

    expect(root).toHaveAttribute('data-loading-cover-state', 'revealed')
    expect(content).toContainElement(applicationButton)
    expect(content).toHaveAttribute('inert')
    expect(screen.getByRole('status')).toHaveTextContent('Loading training plan')
    expect(onRevealChange).not.toHaveBeenCalledWith(false)
    expect(onRevealStart).not.toHaveBeenCalledWith(false)
    await completeVisiblePlayback(layer)
    await waitFor(() => expect(root).toHaveAttribute('data-loading-cover-state', 'unrevealing'))

    expect(revealRoot).toHaveAttribute('data-active-unreveal-behavior', 'continue')
    expect(onRevealComplete).toHaveBeenCalledWith(true)
    expect(onRevealChange).toHaveBeenCalledWith(false)
    expect(onRevealStart).toHaveBeenCalledWith(false)
    expect(screen.getByRole('button', { name: 'edit training plan' })).toBe(applicationButton)
    expect(content).toContainElement(applicationButton)
    expect(content).not.toHaveAttribute('inert')
    expect(content).not.toHaveAttribute('aria-hidden')
    expect(content).not.toHaveAttribute('aria-busy')
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
    expect(screen.getByTestId('cascade')).toHaveAttribute(
      'data-loading-cover-cascade-state',
      'pending'
    )

    completeCurrentRevealTarget(layer)

    await waitFor(() => expect(root).toHaveAttribute('data-loading-cover-state', 'hidden'))

    expect(onRevealComplete.mock.calls.map(([revealed]) => revealed)).toEqual([true, false])
    expect(root.querySelector('[data-loading-cover-layer]')).not.toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: 'edit training plan' })).toHaveLength(1)
    expect(screen.getByTestId('cascade')).toHaveAttribute(
      'data-loading-cover-cascade-state',
      'resolved'
    )
    expectOrderedStates(observedStates, [
      'hidden',
      'revealing',
      'revealed',
      'unrevealing',
      'hidden'
    ])
  })

  it('UC-003 / EX-001 - mounts the cover with the hidden Reveal target before requesting entry', async () => {
    const reveal = vi.mocked(RevealAnimation)
    reveal.mockClear()
    const onRevealStart = vi.fn()
    render(
      <LoadingCover.Root loading revealAnimationProps={{ onRevealStart }}>
        Programme
      </LoadingCover.Root>
    )

    await waitFor(() => expect(onRevealStart).toHaveBeenCalledWith(true))
    expect(reveal.mock.calls[0]?.[0].reveal).toBe(false)
    expect(reveal.mock.calls.at(-1)?.[0].reveal).toBe(true)
  })

  it('UC-003 / UC-010 - unmounts mounted application children only after loading reaches complete coverage', async () => {
    const onRevealComplete = vi.fn()
    const renderRoot = (loading: boolean) => (
      <LoadingCover.Root
        data-testid="coverage-root"
        loading={loading}
        revealAnimationProps={{ onRevealComplete }}
      >
        <button type="button">covered application action</button>
      </LoadingCover.Root>
    )
    const view = render(renderRoot(false))
    const root = getLoadingRoot('coverage-root')
    const content = getDirectLoadingContent(root)
    const applicationButton = screen.getByRole('button', {
      name: 'covered application action'
    })

    view.rerender(renderRoot(true))

    await waitFor(() => expect(root).toHaveAttribute('data-loading-cover-state', 'revealing'))

    const layer = getDirectLoadingLayer(root)

    expect(applicationButton).toBeInTheDocument()
    expect(content).toContainElement(applicationButton)
    expect(getRevealRoot(layer)).not.toHaveTextContent('covered application action')
    expect(screen.queryByRole('button', { name: 'covered application action' })).toBeNull()

    await completeEntrance(layer)

    await waitFor(() => expect(root).toHaveAttribute('data-loading-cover-state', 'revealed'))

    expect(onRevealComplete).toHaveBeenCalledWith(true)
    expect(applicationButton).not.toBeInTheDocument()
    expect(content).not.toHaveTextContent('covered application action')
  })

  it('UC-006 / EX-003 - passes allowed RevealAnimation configuration while owned controls remain fixed', async () => {
    const onRevealChange = vi.fn()
    const onRevealComplete = vi.fn()
    const onRevealStart = vi.fn()
    const unsafeRevealProps = {
      alignX: 'start',
      alignY: 'end',
      children: 'unsafe animation children',
      contentMode: 'phrasing',
      direction: 'top-to-bottom',
      offsetX: 8,
      offsetY: -3,
      onRevealChange,
      onRevealComplete,
      onRevealStart,
      render: <button type="button">unsafe render</button>,
      reveal: false,
      scale: 4,
      unrevealBehavior: 'return'
    } as unknown as LoadingCoverRevealAnimationProps
    const view = render(
      <LoadingCover.Root
        data-testid="configured-root"
        loading
        revealAnimationProps={unsafeRevealProps}
      />
    )
    const root = getLoadingRoot('configured-root')

    await waitFor(() => expect(root).toHaveAttribute('data-loading-cover-state', 'revealing'))

    const layer = getDirectLoadingLayer(root)
    const revealRoot = getRevealRoot(layer)
    const copy = getRequiredElement(
      layer.querySelector<HTMLElement>('[data-reveal-copy]'),
      'Expected RevealAnimation copy'
    )
    const copyScale = getRequiredElement(
      layer.querySelector<HTMLElement>('[data-reveal-copy-scale]'),
      'Expected RevealAnimation scale wrapper'
    )

    expect(revealRoot).toHaveAttribute('data-content-mode', 'flow')
    expect(revealRoot).toHaveAttribute('data-unreveal-behavior', 'continue')
    expect(copy).toHaveStyle({ '--reveal-offset-x': '8px', '--reveal-offset-y': '-3px' })
    expect(copyScale).toHaveStyle({ '--reveal-origin': 'left bottom' })
    expect(copyScale.style.transform).toContain('scale(1)')
    expect(layer).not.toHaveTextContent('unsafe animation children')
    expect(screen.queryByRole('button', { name: 'unsafe render' })).not.toBeInTheDocument()
    await waitFor(() => expect(onRevealStart).toHaveBeenCalledWith(true))
    expect(onRevealChange).toHaveBeenCalledTimes(1)
    expect(onRevealChange).toHaveBeenLastCalledWith(true)
    expect(onRevealStart).toHaveBeenCalledTimes(1)
    expect(onRevealStart).toHaveBeenLastCalledWith(true)

    completeCurrentRevealTarget(layer)

    expect(onRevealComplete).toHaveBeenCalledTimes(1)
    expect(onRevealComplete).toHaveBeenCalledWith(true)

    view.rerender(
      <LoadingCover.Root
        data-testid="configured-root"
        loading={false}
        revealAnimationProps={unsafeRevealProps}
      />
    )

    await completeVisiblePlayback(layer)
    await waitFor(() => expect(root).toHaveAttribute('data-loading-cover-state', 'unrevealing'))

    expect(onRevealChange).toHaveBeenLastCalledWith(false)
    expect(onRevealStart).toHaveBeenLastCalledWith(false)

    completeCurrentRevealTarget(layer)

    await waitFor(() => expect(root).toHaveAttribute('data-loading-cover-state', 'hidden'))

    expect(onRevealComplete.mock.calls.map(([revealed]) => revealed)).toEqual([true, false])
  })

  it('UC-007 / EX-008 - preserves the complete logical state and callback order under reduced motion', async () => {
    vi.stubGlobal('matchMedia', createMatchMedia(true))

    const observedStates: LoadingCoverVisualState[] = []
    const completedTargets: boolean[] = []
    const renderRoot = (loading: boolean) => (
      <LoadingCover.Root
        className={(state: LoadingCoverRootState) => {
          observedStates.push(state.visualState)
          return undefined
        }}
        data-testid="reduced-root"
        loading={loading}
        revealAnimationProps={{
          onRevealComplete: (revealed: boolean) => completedTargets.push(revealed)
        }}
      >
        reduced-motion content
      </LoadingCover.Root>
    )
    const view = render(renderRoot(false))
    const root = getLoadingRoot('reduced-root')

    view.rerender(renderRoot(true))

    await waitFor(() => expect(root).toHaveAttribute('data-loading-cover-state', 'revealed'))

    expect(screen.queryByText('reduced-motion content')).not.toBeInTheDocument()

    view.rerender(renderRoot(false))

    await waitFor(() => expect(root).toHaveAttribute('data-loading-cover-state', 'hidden'))

    expect(screen.getByText('reduced-motion content')).toBeInTheDocument()
    expect(completedTargets).toEqual([true, false])
    expectOrderedStates(observedStates, [
      'hidden',
      'revealing',
      'revealed',
      'unrevealing',
      'hidden'
    ])
  })

  it('UC-008 / UC-015 / UC-017 / EX-006 - presents one coordinated fullscreen cycle after local entrance', async () => {
    const onDialogRevealStart = vi.fn()
    const renderTree = (pageLoading: boolean, dialogLoading: boolean) => (
      <div>
        <button data-testid="outside-content" type="button">
          unrelated content
        </button>
        <LoadingCover.Cascade>
          <LoadingCover.Root
            aria-label="Loading page"
            data-testid="page-root"
            loading={pageLoading}
          >
            <main>
              <LoadingCover.Root
                aria-label="Loading workout editor"
                data-testid="dialog-root"
                fullscreen
                loading={dialogLoading}
                revealAnimationProps={{ onRevealStart: onDialogRevealStart }}
              >
                workout editor
              </LoadingCover.Root>
            </main>
          </LoadingCover.Root>
        </LoadingCover.Cascade>
      </div>
    )
    const view = render(renderTree(true, false))
    const pageRoot = getLoadingRoot('page-root')
    const pageLayer = getDirectLoadingLayer(pageRoot)
    const pageContent = getDirectLoadingContent(pageRoot)
    const initialDialogRoot = getLoadingRoot('dialog-root')

    await waitFor(() => expect(pageRoot).toHaveAttribute('data-loading-cover-state', 'revealing'))

    expect(initialDialogRoot).toHaveAttribute('data-loading-cover-state', 'hidden')
    expect(
      document.body.querySelector(':scope > [data-loading-cover-layer]')
    ).not.toBeInTheDocument()
    expect(screen.getAllByRole('status')).toHaveLength(1)
    expect(screen.getByRole('status')).toHaveTextContent('Loading page')
    expect(onDialogRevealStart).not.toHaveBeenCalled()

    await completeEntrance(pageLayer)

    await waitFor(() => expect(pageRoot).toHaveAttribute('data-loading-cover-state', 'revealed'))

    expect(onDialogRevealStart).not.toHaveBeenCalled()

    view.rerender(renderTree(false, true))

    await waitFor(() =>
      expect(getLoadingRoot('dialog-root')).toHaveAttribute('data-loading-cover-state', 'revealing')
    )

    const dialogRoot = getLoadingRoot('dialog-root')
    const fullscreenLayer = getLayerFromStatusText('Loading workout editor')
    const dialogContent = getDirectLoadingContent(dialogRoot)

    expect(pageRoot).toHaveAttribute('data-loading-cover-state', 'revealed')
    expect(pageContent).toHaveAttribute('inert')
    expect(pageContent).toHaveAttribute('aria-hidden', 'true')
    expect(pageLayer.parentElement).toBe(pageRoot)
    expect(fullscreenLayer.parentElement).toBe(document.body)
    expect(dialogRoot.parentElement).not.toBe(document.body)
    expect(dialogRoot).toHaveAttribute('data-fullscreen')
    expect(pageRoot).not.toHaveAttribute('data-fullscreen')
    expect(screen.getByTestId('outside-content')).not.toHaveAttribute('inert')
    expect(screen.getByTestId('outside-content')).not.toHaveAttribute('aria-hidden')
    expect(dialogContent).toHaveTextContent('workout editor')
    expect(dialogContent).toHaveAttribute('inert')
    expect(dialogContent).toHaveAttribute('aria-hidden', 'true')
    expect(screen.getAllByRole('status')).toHaveLength(1)
    expect(screen.getByRole('status')).toHaveTextContent('Loading workout editor')
    await waitFor(() =>
      expect(onDialogRevealStart.mock.calls.map(([revealed]) => revealed)).toEqual([true])
    )
    expect(fullscreenLayer).not.toHaveAttribute('data-loading-cover-stack-rank')
    expect(pageLayer).not.toHaveAttribute('data-loading-cover-stack-rank')

    await completeEntrance(fullscreenLayer)
    view.rerender(renderTree(false, false))

    await completeVisiblePlayback(fullscreenLayer)
    await waitFor(() =>
      expect(dialogRoot).toHaveAttribute('data-loading-cover-state', 'unrevealing')
    )

    expect(screen.getAllByRole('status')).toHaveLength(1)
    expect(screen.getByRole('status')).toHaveTextContent('Loading page')
    expect(onDialogRevealStart.mock.calls.map(([revealed]) => revealed)).toEqual([true, false])

    completeCurrentRevealTarget(fullscreenLayer)

    await completeVisiblePlayback(pageLayer)
    await waitFor(() => expect(pageRoot).toHaveAttribute('data-loading-cover-state', 'unrevealing'))

    completeCurrentRevealTarget(pageLayer)

    await waitFor(() => expect(pageRoot).toHaveAttribute('data-loading-cover-state', 'hidden'))

    expect(onDialogRevealStart.mock.calls.map(([revealed]) => revealed)).toEqual([true, false])
  })

  it.each([
    ['revealing', false],
    ['revealing', true],
    ['unrevealing', false],
    ['unrevealing', true]
  ] as const)(
    'UC-003 / UC-005 / UC-008 / UC-017 / CR-006 - completes one cycle after switching placement while %s from fullscreen=%s',
    async (phase, initiallyFullscreen) => {
      const onRevealChange = vi.fn()
      const onRevealStart = vi.fn()
      const onRevealComplete = vi.fn()
      const tree = (loading: boolean, fullscreen: boolean) => (
        <LoadingCover.Cascade data-testid="cascade">
          <LoadingCover.Root
            animationState="idle"
            aria-label="Chargement de la séance"
            data-testid="page"
            fullscreen={fullscreen}
            loading={loading}
            revealAnimationProps={{ onRevealChange, onRevealComplete, onRevealStart }}
          >
            <button type="button">Consulter la séance</button>
          </LoadingCover.Root>
        </LoadingCover.Cascade>
      )
      const view = render(tree(true, initiallyFullscreen))
      const page = getLoadingRoot('page')
      const cascade = screen.getByTestId('cascade')
      const content = getDirectLoadingContent(page)
      await waitFor(() => expect(onRevealStart).toHaveBeenCalledWith(true))
      expect(content).toHaveAttribute('inert')
      expect(screen.getByRole('status')).toHaveTextContent('Chargement de la séance')
      expect(getLayerFromStatusText('Chargement de la séance').parentElement).toBe(
        initiallyFullscreen ? document.body : page
      )

      if (phase === 'revealing') {
        view.rerender(tree(true, !initiallyFullscreen))
        expect(screen.getByRole('status')).toHaveTextContent('Chargement de la séance')
        expect(getLayerFromStatusText('Chargement de la séance').parentElement).toBe(
          initiallyFullscreen ? page : document.body
        )
        expect(content).toHaveAttribute('inert')
      }

      if (page.dataset.loadingCoverState === 'revealing') {
        await completeEntrance(getLayerFromStatusText('Chargement de la séance'))
      }
      await waitFor(() => expect(page).toHaveAttribute('data-loading-cover-state', 'revealed'))
      view.rerender(tree(false, phase === 'revealing' ? !initiallyFullscreen : initiallyFullscreen))
      await waitFor(() => expect(onRevealStart).toHaveBeenCalledWith(false))
      expect(page).toHaveAttribute('data-loading-cover-state', 'unrevealing')
      expect(cascade).toHaveAttribute('data-loading-cover-cascade-state', 'pending')
      expect(screen.queryByRole('status')).not.toBeInTheDocument()
      const action = screen.getByRole('button', { name: 'Consulter la séance' })

      if (phase === 'unrevealing') view.rerender(tree(false, !initiallyFullscreen))
      if (page.dataset.loadingCoverState === 'unrevealing') {
        const layer = getRequiredElement(
          document.querySelector<HTMLElement>('[data-loading-cover-layer]'),
          'Expected the active exit layer'
        )
        expect(layer.parentElement).toBe(initiallyFullscreen ? page : document.body)
        completeCurrentRevealTarget(layer)
      }
      await waitFor(() => expect(page).toHaveAttribute('data-loading-cover-state', 'hidden'))
      expect(cascade).toHaveAttribute('data-loading-cover-cascade-state', 'resolved')
      expect(document.querySelector('[data-loading-cover-layer]')).not.toBeInTheDocument()
      expect(screen.queryByRole('status')).not.toBeInTheDocument()
      expect(content).not.toHaveAttribute('inert')
      expect(screen.getByRole('button', { name: 'Consulter la séance' })).toBe(action)
      expect(onRevealChange.mock.calls).toEqual([[true], [false]])
      expect(onRevealStart.mock.calls).toEqual([[true], [false]])
      expect(onRevealComplete.mock.calls).toEqual([[true], [false]])
    }
  )

  it('UC-009 / UC-010 / UC-020 / EX-002 - duplicates only the decorative animated icon and follows the parent command', async () => {
    const renderOptions = (
      loading: boolean,
      commands?: { animationState: 'idle' | 'running' | 'paused' }
    ) => (
      <LoadingCover.Root data-testid="default-root" loading={loading} {...commands}>
        <button type="button">application action</button>
      </LoadingCover.Root>
    )
    const view = render(renderOptions(true))
    const defaultRoot = getLoadingRoot('default-root')
    const defaultLayer = getDirectLoadingLayer(defaultRoot)
    const marks = defaultLayer.querySelectorAll('[data-loading-cover-logo]')

    expect(marks).toHaveLength(2)
    for (const mark of marks) {
      expect(mark).toBeInstanceOf(SVGSVGElement)
      expect(mark).toHaveAttribute('aria-hidden', 'true')
    }
    expect(defaultLayer.querySelectorAll('[data-reveal-source]')).toHaveLength(1)
    expect(defaultLayer.querySelectorAll('[data-reveal-overlay-surface]')).toHaveLength(1)
    expect(playback(defaultLayer, 'data-reveal-source').variant).toBe('animated')
    expect(playback(defaultLayer)).toMatchObject({
      animationState: 'running',
      loop: true,
      variant: 'animated'
    })
    expect(screen.queryByRole('button', { name: 'application action' })).not.toBeInTheDocument()
    expect(getRevealRoot(defaultLayer)).not.toHaveTextContent('application action')

    await completeEntrance(defaultLayer)
    for (const animationState of ['paused', 'running', 'idle', 'running'] as const) {
      view.rerender(renderOptions(true, { animationState }))
      expect(playback(defaultLayer).animationState ?? 'idle').toBe(animationState)
      if (animationState === 'running') expect(playback(defaultLayer).loop).toBe(true)
    }
    view.rerender(renderOptions(false))

    await completeVisiblePlayback(defaultLayer)
    await waitFor(() =>
      expect(defaultRoot).toHaveAttribute('data-loading-cover-state', 'unrevealing')
    )

    expect(screen.getAllByRole('button', { name: 'application action' })).toHaveLength(1)
    expect(getRevealRoot(defaultLayer)).not.toHaveTextContent('application action')
    expect(getDirectLoadingContent(defaultRoot)).toContainElement(
      screen.getByRole('button', { name: 'application action' })
    )
  })

  it('UC-011 / UC-017 / EX-004 - waits for a nested Root and suppresses its same-tier announcement', async () => {
    const renderTree = (pageLoading: boolean, panelLoading: boolean) => (
      <LoadingCover.Cascade>
        <LoadingCover.Root aria-label="Loading page" data-testid="page-root" loading={pageLoading}>
          <LoadingCover.Root
            aria-label="Loading panel"
            data-testid="panel-root"
            loading={panelLoading}
          >
            panel data
          </LoadingCover.Root>
        </LoadingCover.Root>
      </LoadingCover.Cascade>
    )
    const view = render(renderTree(true, true))
    const pageRoot = getLoadingRoot('page-root')
    const pageLayer = getDirectLoadingLayer(pageRoot)
    const panelRoot = getLoadingRoot('panel-root')

    await waitFor(() => expect(panelRoot).toHaveAttribute('data-loading-cover-state', 'revealing'))

    const panelLayer = getDirectLoadingLayer(panelRoot)

    view.rerender(renderTree(false, true))

    expect(pageRoot).toHaveAttribute('data-loading-cover-state', 'revealing')
    expect(getLoadingRoot('panel-root')).toBe(panelRoot)

    await completeEntrance(pageLayer)

    await waitFor(() => expect(pageRoot).toHaveAttribute('data-loading-cover-state', 'revealed'))

    expect(getLoadingRoot('panel-root')).toBe(panelRoot)
    expect(pageRoot).toHaveAttribute('data-loading-cover-state', 'revealed')
    expect(screen.getAllByRole('status')).toHaveLength(1)
    expect(screen.getByRole('status')).toHaveTextContent('Loading page')

    await completeEntrance(panelLayer)
    view.rerender(renderTree(false, false))

    await completeVisiblePlayback(panelLayer)
    await waitFor(() =>
      expect(panelRoot).toHaveAttribute('data-loading-cover-state', 'unrevealing')
    )

    expect(pageRoot).toHaveAttribute('data-loading-cover-state', 'revealed')
    expect(playback(pageLayer).loop).toBe(true)

    completeCurrentRevealTarget(panelLayer)

    await completeVisiblePlayback(pageLayer)
    await waitFor(() => expect(pageRoot).toHaveAttribute('data-loading-cover-state', 'unrevealing'))
  })

  it('UC-005 / UC-011 / EX-004 / CR-001 - waits for an unresolved descendant remounted after sustained complete coverage', async () => {
    const onPageRevealChange = vi.fn()
    const renderTree = (pageLoading: boolean, panelLoading: boolean) => (
      <LoadingCover.Cascade>
        <LoadingCover.Root
          data-testid="remount-page-root"
          loading={pageLoading}
          revealAnimationProps={{ onRevealChange: onPageRevealChange }}
        >
          <LoadingCover.Root data-testid="remount-panel-root" loading={panelLoading}>
            panel data
          </LoadingCover.Root>
        </LoadingCover.Root>
      </LoadingCover.Cascade>
    )
    const view = render(renderTree(true, true))
    const pageRoot = getLoadingRoot('remount-page-root')
    const pageLayer = getDirectLoadingLayer(pageRoot)
    const initialPanelRoot = getLoadingRoot('remount-panel-root')

    await waitFor(() =>
      expect(initialPanelRoot).toHaveAttribute('data-loading-cover-state', 'revealing')
    )

    await completeEntrance(pageLayer)

    await waitFor(() => expect(pageRoot).toHaveAttribute('data-loading-cover-state', 'revealed'))

    expect(initialPanelRoot).not.toBeInTheDocument()

    view.rerender(renderTree(false, true))

    const remountedPanelRoot = await screen.findByTestId('remount-panel-root')

    await waitFor(() =>
      expect(remountedPanelRoot).toHaveAttribute('data-loading-cover-state', 'revealing')
    )

    const panelLayer = getDirectLoadingLayer(remountedPanelRoot)

    expect(remountedPanelRoot).not.toBe(initialPanelRoot)
    expect(pageRoot).toHaveAttribute('data-loading-cover-state', 'revealed')
    expect(onPageRevealChange.mock.calls.map(([revealed]) => revealed)).toEqual([true])

    await completeEntrance(panelLayer)

    await waitFor(() =>
      expect(remountedPanelRoot).toHaveAttribute('data-loading-cover-state', 'revealed')
    )

    view.rerender(renderTree(false, false))

    await completeVisiblePlayback(panelLayer)
    await waitFor(() =>
      expect(remountedPanelRoot).toHaveAttribute('data-loading-cover-state', 'unrevealing')
    )

    expect(pageRoot).toHaveAttribute('data-loading-cover-state', 'revealed')
    expect(onPageRevealChange.mock.calls.map(([revealed]) => revealed)).toEqual([true])

    completeCurrentRevealTarget(panelLayer)

    await waitFor(() =>
      expect(remountedPanelRoot).toHaveAttribute('data-loading-cover-state', 'hidden')
    )
    await completeVisiblePlayback(pageLayer)
    await waitFor(() => expect(pageRoot).toHaveAttribute('data-loading-cover-state', 'unrevealing'))

    expect(onPageRevealChange.mock.calls.map(([revealed]) => revealed)).toEqual([true, false])
  })

  it.each(['idle', 'paused', 'reduced motion'] as const)(
    'UC-005 / UC-007 / UC-011 / UC-012 / UC-024 / CR-004 - waits for the remounted nested panel in %s',
    async (mode) => {
      const reduced = mode === 'reduced motion'
      if (reduced) vi.stubGlobal('matchMedia', createMatchMedia(true))
      const animationState = reduced ? 'running' : mode
      const onRevealChange = vi.fn()
      const onRevealComplete = vi.fn()
      const onRevealStart = vi.fn()
      const exits: string[] = []
      const tree = (pageLoading: boolean, panelLoading: boolean) => {
        const panel = (
          <LoadingCover.Root
            animationState={animationState}
            data-testid="panel"
            loading={panelLoading}
            revealAnimationProps={{
              onRevealComplete: (visible) => {
                if (!visible) exits.push('panel hidden')
              }
            }}
          >
            Données du panneau
          </LoadingCover.Root>
        )
        return (
          <LoadingCover.Cascade data-testid="outer">
            <LoadingCover.Root
              animationState={animationState}
              data-testid="page"
              loading={pageLoading}
              revealAnimationProps={{
                onRevealChange,
                onRevealComplete,
                onRevealStart: (visible) => {
                  onRevealStart(visible)
                  if (!visible) exits.push('page exiting')
                }
              }}
            >
              <LoadingCover.Cascade data-testid="inner">
                {reduced ? <LoadingCover.Cascade>{panel}</LoadingCover.Cascade> : panel}
              </LoadingCover.Cascade>
            </LoadingCover.Root>
          </LoadingCover.Cascade>
        )
      }
      const view = render(tree(true, true))
      const page = getLoadingRoot('page')
      const layer = getDirectLoadingLayer(page)
      const content = getDirectLoadingContent(page)
      if (!reduced) await completeEntrance(layer)
      await waitFor(() => expect(page).toHaveAttribute('data-loading-cover-state', 'revealed'))
      expect(screen.queryByTestId('panel')).not.toBeInTheDocument()

      view.rerender(tree(false, true))
      const panel = await screen.findByTestId('panel')
      const panelLayer = getDirectLoadingLayer(panel)
      if (!reduced) await completeEntrance(panelLayer)
      await waitFor(() => expect(panel).toHaveAttribute('data-loading-cover-state', 'revealed'))
      expect(screen.getByTestId('inner')).toHaveAttribute(
        'data-loading-cover-cascade-state',
        'pending'
      )
      expect(page).toHaveAttribute('data-loading-cover-state', 'revealed')
      expect(content).toHaveAttribute('inert')
      expect(content).toHaveAttribute('aria-busy', 'true')
      expect(onRevealChange.mock.calls).toEqual([[true]])
      expect(onRevealStart.mock.calls).toEqual([[true]])

      view.rerender(tree(false, false))
      if (!reduced) {
        await waitFor(() =>
          expect(panel).toHaveAttribute('data-loading-cover-state', 'unrevealing')
        )
        expect(page).toHaveAttribute('data-loading-cover-state', 'revealed')
        expect(content).toHaveAttribute('inert')
        expect(onRevealChange.mock.calls).toEqual([[true]])
        expect(onRevealStart.mock.calls).toEqual([[true]])
        completeCurrentRevealTarget(panelLayer)
        await waitFor(() => expect(page).toHaveAttribute('data-loading-cover-state', 'unrevealing'))
        completeCurrentRevealTarget(layer)
      }
      await waitFor(() => expect(page).toHaveAttribute('data-loading-cover-state', 'hidden'))
      expect(panel).toHaveAttribute('data-loading-cover-state', 'hidden')
      expect(exits).toEqual(['panel hidden', 'page exiting'])
      expect(content).not.toHaveAttribute('inert')
      expect(screen.getByTestId('outer')).toHaveAttribute(
        'data-loading-cover-cascade-state',
        'resolved'
      )
      expect(onRevealChange.mock.calls).toEqual([[true], [false]])
      expect(onRevealStart.mock.calls).toEqual([[true], [false]])
      expect(onRevealComplete.mock.calls).toEqual([[true], [false]])
    }
  )

  it('UC-012 / EX-005 - recursively aggregates current Root and Cascade membership and resolves removal or emptiness', async () => {
    const renderTree = (showMember: boolean, loading: boolean) => (
      <LoadingCover.Cascade data-testid="outer-cascade">
        <LoadingCover.Cascade data-testid="inner-cascade">
          {showMember ? (
            <LoadingCover.Root data-testid="member-root" loading={loading}>
              member content
            </LoadingCover.Root>
          ) : null}
        </LoadingCover.Cascade>
      </LoadingCover.Cascade>
    )
    const view = render(renderTree(false, false))
    const outerCascade = screen.getByTestId('outer-cascade')
    const innerCascade = screen.getByTestId('inner-cascade')

    expect(innerCascade).toHaveAttribute('data-loading-cover-cascade-state', 'resolved')
    expect(outerCascade).toHaveAttribute('data-loading-cover-cascade-state', 'resolved')

    view.rerender(renderTree(true, true))

    await waitFor(() =>
      expect(innerCascade).toHaveAttribute('data-loading-cover-cascade-state', 'pending')
    )

    expect(outerCascade).toHaveAttribute('data-loading-cover-cascade-state', 'pending')
    expect(getLoadingRoot('member-root')).toHaveAttribute('data-loading-cover-state', 'revealing')

    view.rerender(renderTree(false, true))

    await waitFor(() =>
      expect(innerCascade).toHaveAttribute('data-loading-cover-cascade-state', 'resolved')
    )

    expect(outerCascade).toHaveAttribute('data-loading-cover-cascade-state', 'resolved')

    view.rerender(renderTree(true, false))

    await waitFor(() =>
      expect(innerCascade).toHaveAttribute('data-loading-cover-cascade-state', 'resolved')
    )

    expect(getLoadingRoot('member-root')).toHaveAttribute('data-loading-cover-state', 'hidden')
  })

  it('UC-013 / EX-005 - leaves nested Roots independent outside Cascade and keeps hidden Roots as propagation boundaries', async () => {
    const renderTree = (parentLoading: boolean, childLoading: boolean) => (
      <LoadingCover.Root data-testid="parent-root" loading={parentLoading}>
        <LoadingCover.Root data-testid="child-root" loading={childLoading}>
          child content
        </LoadingCover.Root>
      </LoadingCover.Root>
    )
    const view = render(renderTree(true, true))
    const parentRoot = getLoadingRoot('parent-root')
    const parentLayer = getDirectLoadingLayer(parentRoot)

    await completeEntrance(parentLayer)
    view.rerender(renderTree(false, true))

    const childRoot = await screen.findByTestId('child-root')

    await completeVisiblePlayback(parentLayer)
    await waitFor(() =>
      expect(parentRoot).toHaveAttribute('data-loading-cover-state', 'unrevealing')
    )

    expect(childRoot).toHaveAttribute('data-loading-cover-state', 'revealing')

    completeCurrentRevealTarget(parentLayer)

    await waitFor(() => expect(parentRoot).toHaveAttribute('data-loading-cover-state', 'hidden'))

    expect(childRoot).toHaveAttribute('data-loading-cover-state', 'revealing')

    view.rerender(renderTree(false, false))

    expect(parentRoot).toHaveAttribute('data-loading-cover-state', 'hidden')
  })

  it('UC-014 / EX-004 - keeps a coordinated tree mounted and reaches complete recovery before a resolved descendant permits another exit', async () => {
    const renderTree = (parentLoading: boolean, childLoading: boolean) => (
      <LoadingCover.Cascade>
        <LoadingCover.Root data-testid="parent-root" loading={parentLoading}>
          <LoadingCover.Root data-testid="child-root" loading={childLoading}>
            child content
          </LoadingCover.Root>
        </LoadingCover.Root>
      </LoadingCover.Cascade>
    )
    const view = render(renderTree(true, false))
    const parentRoot = getLoadingRoot('parent-root')
    const parentLayer = getDirectLoadingLayer(parentRoot)

    await completeEntrance(parentLayer)
    view.rerender(renderTree(false, false))

    const childRoot = await screen.findByTestId('child-root')

    await completeVisiblePlayback(parentLayer)
    await waitFor(() =>
      expect(parentRoot).toHaveAttribute('data-loading-cover-state', 'unrevealing')
    )

    view.rerender(renderTree(false, true))

    await waitFor(() => expect(parentRoot).toHaveAttribute('data-loading-cover-state', 'revealing'))

    const childLayer = getDirectLoadingLayer(childRoot)

    expect(playback(parentLayer)).toMatchObject({ animationState: 'running', loop: true })
    expect(childRoot).toBeInTheDocument()
    expect(childRoot).toHaveAttribute('data-loading-cover-state', 'revealing')
    expect(getDirectLoadingContent(parentRoot)).toHaveAttribute('inert')
    expect(getDirectLoadingContent(parentRoot)).toHaveAttribute('aria-hidden', 'true')
    expect(getDirectLoadingContent(parentRoot)).toHaveAttribute('aria-busy', 'true')

    view.rerender(renderTree(false, false))

    expect(parentRoot).toHaveAttribute('data-loading-cover-state', 'revealing')
    expect(childRoot).toBeInTheDocument()
    expect(childRoot).toHaveAttribute('data-loading-cover-state', 'revealing')

    await completeEntrance(childLayer)

    await completeVisiblePlayback(childLayer)
    await waitFor(() =>
      expect(childRoot).toHaveAttribute('data-loading-cover-state', 'unrevealing')
    )

    completeCurrentRevealTarget(childLayer)

    await waitFor(() => expect(childRoot).toHaveAttribute('data-loading-cover-state', 'hidden'))

    expect(parentRoot).toHaveAttribute('data-loading-cover-state', 'revealing')
    expect(childRoot).toBeInTheDocument()

    completeCurrentRevealTarget(parentLayer)

    await completeVisiblePlayback(parentLayer)
    await waitFor(() =>
      expect(parentRoot).toHaveAttribute('data-loading-cover-state', 'unrevealing')
    )

    expect(childRoot).toBeInTheDocument()
  })

  it('UC-004 / UC-014 - keeps application content mounted through interrupted recovery and completes coverage before resuming exit', async () => {
    const onRevealChange = vi.fn()
    const onRevealComplete = vi.fn()
    const onRevealStart = vi.fn()
    const renderRoot = (loading: boolean) => (
      <LoadingCover.Root
        data-testid="root"
        loading={loading}
        revealAnimationProps={{ onRevealChange, onRevealComplete, onRevealStart }}
      >
        <button type="button">application action</button>
      </LoadingCover.Root>
    )
    const view = render(renderRoot(true))
    const root = getLoadingRoot('root')
    const layer = getDirectLoadingLayer(root)
    const initiallyMountedButton = screen.getByText('application action')

    await waitFor(() => expect(root).toHaveAttribute('data-loading-cover-state', 'revealing'))

    expect(initiallyMountedButton).toBeInTheDocument()

    await completeEntrance(layer)

    await waitFor(() => expect(root).toHaveAttribute('data-loading-cover-state', 'revealed'))

    expect(initiallyMountedButton).not.toBeInTheDocument()

    view.rerender(renderRoot(false))

    await completeVisiblePlayback(layer)
    await waitFor(() => expect(root).toHaveAttribute('data-loading-cover-state', 'unrevealing'))

    const applicationButton = screen.getByRole('button', { name: 'application action' })

    expect(applicationButton).toBeInTheDocument()

    view.rerender(renderRoot(true))

    await waitFor(() => expect(root).toHaveAttribute('data-loading-cover-state', 'revealing'))

    expect(applicationButton).toBeInTheDocument()
    expect(playback(layer)).toMatchObject({ animationState: 'running', loop: true })
    expect(getDirectLoadingContent(root)).toContainElement(applicationButton)
    expect(screen.queryByRole('button', { name: 'application action' })).not.toBeInTheDocument()
    expect(getDirectLoadingContent(root)).toHaveAttribute('inert')
    expect(onRevealChange.mock.calls.map(([revealed]) => revealed)).toEqual([true, false, true])

    view.rerender(renderRoot(false))

    expect(root).toHaveAttribute('data-loading-cover-state', 'revealing')
    expect(applicationButton).toBeInTheDocument()
    expect(onRevealChange.mock.calls.map(([revealed]) => revealed)).toEqual([true, false, true])
    expect(onRevealStart.mock.calls.map(([revealed]) => revealed)).toEqual([true, false, true])

    await completeEntrance(layer)

    await completeVisiblePlayback(layer)
    await waitFor(() => expect(root).toHaveAttribute('data-loading-cover-state', 'unrevealing'))

    expect(applicationButton).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'application action' })).toBe(applicationButton)
    expect(getDirectLoadingContent(root)).not.toHaveAttribute('inert')
    expect(onRevealChange.mock.calls.map(([revealed]) => revealed)).toEqual([
      true,
      false,
      true,
      false
    ])
    expect(onRevealComplete.mock.calls.map(([revealed]) => revealed)).toEqual([true, true])

    completeCurrentRevealTarget(layer)

    await waitFor(() => expect(root).toHaveAttribute('data-loading-cover-state', 'hidden'))

    expect(onRevealComplete.mock.calls.map(([revealed]) => revealed)).toEqual([true, true, false])
  })

  it('UC-017 - preserves independent sibling announcements', async () => {
    render(
      <div>
        <LoadingCover.Root aria-label="Loading summary" loading />
        <LoadingCover.Root aria-label="Loading details" loading />
      </div>
    )

    await waitFor(() => expect(screen.getAllByRole('status')).toHaveLength(2))

    expect(screen.getByText('Loading summary')).toHaveAttribute('data-loading-cover-status')
    expect(screen.getByText('Loading details')).toHaveAttribute('data-loading-cover-status')
  })

  it('UC-018 / UC-019 / EX-007 - composes function and element renders with state-aware class, style, events, native props, children, and refs', () => {
    const cascadeRef = createRef<HTMLElement>()
    const cascadeStates: LoadingCoverCascadeState[] = []
    const onCascadeClick = vi.fn()
    const onRootClick = vi.fn()
    const rootRef = createRef<HTMLElement>()
    const rootStates: LoadingCoverRootState[] = []

    render(
      <LoadingCover.Cascade
        className={(state: LoadingCoverCascadeState) => {
          cascadeStates.push(state)
          return 'consumer-cascade'
        }}
        data-native-cascade="preserved"
        onClick={onCascadeClick}
        ref={cascadeRef}
        render={(props: ComponentPropsWithRef<'div'>, state: LoadingCoverCascadeState) => (
          <section {...props} data-visible-cascade-state={state.resolved ? 'resolved' : 'pending'}>
            {props.children}
          </section>
        )}
      >
        <LoadingCover.Root
          aria-label="Consumed Root label"
          className={(state: LoadingCoverRootState) => {
            rootStates.push(state)
            return 'consumer-root'
          }}
          data-native-root="preserved"
          loading={false}
          onClick={(event: MouseEvent<HTMLElement>) => {
            event.stopPropagation()
            onRootClick()
          }}
          ref={rootRef}
          render={(props: ComponentPropsWithRef<'div'>, state: LoadingCoverRootState) => (
            <article {...props} data-visible-root-state={state.visualState}>
              {props.children}
              <output>root: {state.visualState}</output>
            </article>
          )}
          style={(state: LoadingCoverRootState) =>
            ({ '--consumer-loading-state': state.visualState }) as LoadingCoverCssProperties
          }
        >
          composed content
        </LoadingCover.Root>
        <LoadingCover.Root
          data-testid="element-root"
          loading={false}
          render={<aside data-element-render="preserved" />}
        >
          element content
        </LoadingCover.Root>
      </LoadingCover.Cascade>
    )

    const cascade = getRequiredElement(
      document.querySelector<HTMLElement>('section[data-loading-cover-cascade]'),
      'Expected composed Cascade section'
    )
    const root = getRequiredElement(
      document.querySelector<HTMLElement>('article[data-loading-cover-root]'),
      'Expected composed Root article'
    )
    const elementRoot = getLoadingRoot('element-root')

    expect(cascadeRef.current).toBe(cascade)
    expect(rootRef.current).toBe(root)
    expect(cascade).toHaveClass('consumer-cascade')
    expect(cascade).toHaveAttribute('data-native-cascade', 'preserved')
    expect(cascade).toHaveAttribute('data-visible-cascade-state', 'resolved')
    expect(root).toHaveClass('consumer-root')
    expect(root).toHaveAttribute('data-native-root', 'preserved')
    expect(root).toHaveAttribute('data-visible-root-state', 'hidden')
    expect(root).toHaveStyle({ '--consumer-loading-state': 'hidden' })
    expect(root).not.toHaveAttribute('aria-label')
    expect(root).toHaveTextContent('composed content')
    expect(root).toHaveTextContent('root: hidden')
    expect(elementRoot.tagName).toBe('ASIDE')
    expect(elementRoot).toHaveAttribute('data-element-render', 'preserved')
    expect(elementRoot).toHaveTextContent('element content')
    expect(cascadeStates.at(-1)).toEqual({ resolved: true })
    expect(rootStates.at(-1)).toEqual({
      busy: false,
      fullscreen: false,
      loading: false,
      visualState: 'hidden'
    })

    fireEvent.click(root)

    expect(onRootClick).toHaveBeenCalledTimes(1)
    expect(onCascadeClick).not.toHaveBeenCalled()

    fireEvent.click(cascade)

    expect(onCascadeClick).toHaveBeenCalledTimes(1)
  })

  it('UC-021 / EX-003 - recognizes direction-change attainment without synthesizing consumer completion', async () => {
    const onRevealChange = vi.fn()
    const onRevealComplete = vi.fn()
    const onRevealStart = vi.fn()
    const renderRoot = (loading: boolean, direction: 'left-to-right' | 'top-to-bottom') => (
      <LoadingCover.Root
        data-testid="direction-root"
        loading={loading}
        revealAnimationProps={{
          direction,
          onRevealChange,
          onRevealComplete,
          onRevealStart
        }}
      >
        direction content
      </LoadingCover.Root>
    )
    const view = render(renderRoot(true, 'left-to-right'))
    const root = getLoadingRoot('direction-root')
    const applicationContent = screen.getByText('direction content')

    await waitFor(() => expect(root).toHaveAttribute('data-loading-cover-state', 'revealing'))

    expect(applicationContent).toBeInTheDocument()

    await waitFor(() => expect(onRevealStart).toHaveBeenCalledWith(true))
    view.rerender(renderRoot(false, 'top-to-bottom'))

    await completeVisiblePlayback(getDirectLoadingLayer(root))
    await waitFor(() => expect(root).toHaveAttribute('data-loading-cover-state', 'unrevealing'))

    expect(onRevealComplete).not.toHaveBeenCalledWith(true)
    expect(applicationContent).toBeInTheDocument()
    expect(getDirectLoadingContent(root)).toContainElement(applicationContent)
    expect(onRevealChange.mock.calls.map(([revealed]) => revealed)).toEqual([true, false])
    expect(onRevealStart.mock.calls.map(([revealed]) => revealed)).toEqual([true, false])

    const layer = getDirectLoadingLayer(root)

    completeCurrentRevealTarget(layer)

    await waitFor(() => expect(root).toHaveAttribute('data-loading-cover-state', 'hidden'))

    expect(onRevealComplete.mock.calls.map(([revealed]) => revealed)).toEqual([false])
  })

  it('UC-022 / UC-016 / UC-018 / EX-001 - waits for the visible turn and keeps the icon idle throughout unreveal', async () => {
    const onRevealChange = vi.fn()
    const onRevealStart = vi.fn()
    const renderRoot = (loading: boolean, command?: { animationState: 'running' | 'paused' }) => (
      <LoadingCover.Cascade data-testid="cascade">
        <LoadingCover.Root
          data-testid="root"
          loading={loading}
          {...command}
          revealAnimationProps={{ onRevealChange, onRevealStart }}
          render={(props, state) => <section {...props} data-busy={state.busy} />}
        >
          <button type="button">Consulter la séance</button>
        </LoadingCover.Root>
      </LoadingCover.Cascade>
    )
    const view = render(renderRoot(true))
    const root = getLoadingRoot('root')
    const layer = getDirectLoadingLayer(root)
    const content = getDirectLoadingContent(root)

    await completeEntrance(layer)
    expect(playback(layer).loop).toBe(true)
    view.rerender(renderRoot(false))
    await waitFor(() => expect(playback(layer).loop ?? false).toBe(false))
    const action = screen.getByText('Consulter la séance')
    const source = playback(layer, 'data-reveal-source')
    await act(async () => {
      source.onPlaybackComplete?.()
    })

    expect(root).toHaveAttribute('data-loading-cover-state', 'revealed')
    expect(root).not.toHaveAttribute('data-loading')
    expect(root).toHaveAttribute('data-busy', 'true')
    expect(content).toContainElement(action)
    expect(content).toHaveAttribute('inert')
    expect(content).toHaveAttribute('aria-busy', 'true')
    expect(content).toHaveAttribute('aria-hidden', 'true')
    expect(screen.getByRole('status')).toHaveTextContent('Loading')
    expect(screen.getByTestId('cascade')).toHaveAttribute(
      'data-loading-cover-cascade-state',
      'pending'
    )
    expect(onRevealChange).not.toHaveBeenCalledWith(false)
    expect(onRevealStart).not.toHaveBeenCalledWith(false)

    await completeVisiblePlayback(layer)
    expect(root).toHaveAttribute('data-loading-cover-state', 'unrevealing')
    expect(root).toHaveAttribute('data-busy', 'false')
    expect(screen.getByRole('button', { name: 'Consulter la séance' })).toBe(action)
    expect(playback(layer).animationState ?? 'idle').toBe('idle')
    for (const animationState of ['paused', 'running'] as const) {
      view.rerender(renderRoot(false, { animationState }))
      expect(playback(layer).animationState ?? 'idle').toBe('idle')
    }
    expect(onRevealChange.mock.calls).toEqual([[true], [false]])
    expect(onRevealStart.mock.calls).toEqual([[true], [false]])

    completeCurrentRevealTarget(layer)
    await waitFor(() => expect(root).toHaveAttribute('data-loading-cover-state', 'hidden'))
    expect(layer).not.toBeInTheDocument()
  })

  it.each(['local', 'descendant'] as const)(
    'UC-023 / EX-002 / EX-004 - cancels a pending end when %s loading resumes',
    async (request) => {
      const onRevealChange = vi.fn()
      const tree = (loading: boolean, childLoading: boolean) => (
        <LoadingCover.Cascade>
          <LoadingCover.Root
            loading={loading}
            data-testid="parent"
            revealAnimationProps={{ onRevealChange }}
          >
            <LoadingCover.Root loading={childLoading} data-testid="child">
              Séance
            </LoadingCover.Root>
          </LoadingCover.Root>
        </LoadingCover.Cascade>
      )
      const view = render(tree(true, false))
      const parent = getLoadingRoot('parent')
      const layer = getDirectLoadingLayer(parent)
      await completeEntrance(layer)
      view.rerender(tree(false, false))
      await waitFor(() => expect(playback(layer).loop ?? false).toBe(false))
      const staleEnd = playback(layer).onPlaybackComplete
      assert(typeof staleEnd === 'function', 'Expected a pending playback completion handler')
      const child = getLoadingRoot('child')

      view.rerender(tree(request === 'local', request === 'descendant'))
      expect(playback(layer)).toMatchObject({ animationState: 'running', loop: true })
      await act(async () => {
        staleEnd()
      })
      expect(parent).toHaveAttribute('data-loading-cover-state', 'revealed')
      expect(getDirectLoadingContent(parent)).toHaveAttribute('inert')
      expect(onRevealChange.mock.calls).toEqual([[true]])

      if (request === 'descendant') {
        expect(getLoadingRoot('child')).toBe(child)
        const childLayer = getDirectLoadingLayer(child)
        view.rerender(tree(false, false))
        await completeEntrance(childLayer)
        await completeVisiblePlayback(childLayer)
        expect(playback(layer).loop).toBe(true)
        completeCurrentRevealTarget(childLayer)
      } else {
        view.rerender(tree(false, false))
      }
      await waitFor(() => expect(playback(layer).loop ?? false).toBe(false))
      await act(async () => {
        staleEnd()
      })
      expect(parent).toHaveAttribute('data-loading-cover-state', 'revealed')
      await completeVisiblePlayback(layer)
      expect(onRevealChange.mock.calls).toEqual([[true], [false]])
    }
  )

  it.each(['idle', 'paused'] as const)(
    'UC-023 / UC-024 / CR-008 - stays covered when a panel restarts as the waiting parent switches to %s',
    async (command) => {
      const onRevealChange = vi.fn()
      const onRevealStart = vi.fn()
      const onRevealComplete = vi.fn()
      const tree = (
        loading: boolean,
        panelLoading: boolean,
        animationState: 'running' | 'idle' | 'paused'
      ) => (
        <LoadingCover.Cascade>
          <LoadingCover.Root
            animationState={animationState}
            data-testid="page"
            loading={loading}
            revealAnimationProps={{ onRevealChange, onRevealComplete, onRevealStart }}
          >
            <LoadingCover.Root animationState="idle" data-testid="panel" loading={panelLoading}>
              Séance
            </LoadingCover.Root>
          </LoadingCover.Root>
        </LoadingCover.Cascade>
      )
      const view = render(tree(true, false, 'running'))
      const page = getLoadingRoot('page')
      const layer = getDirectLoadingLayer(page)
      const content = getDirectLoadingContent(page)
      await completeEntrance(layer)
      view.rerender(tree(false, false, 'running'))
      await waitFor(() => expect(playback(layer).loop ?? false).toBe(false))
      expect(playback(layer).animationState).toBe('running')
      expect(page).toHaveAttribute('data-loading-cover-state', 'revealed')
      const panel = getLoadingRoot('panel')

      view.rerender(tree(false, true, command))
      expect(page).toHaveAttribute('data-loading-cover-state', 'revealed')
      expect(content).toHaveAttribute('inert')
      expect(content).toHaveAttribute('aria-busy', 'true')
      expect(playback(layer).animationState ?? 'idle').toBe(command)
      expect(onRevealChange.mock.calls).toEqual([[true]])
      expect(onRevealStart.mock.calls).toEqual([[true]])

      const panelLayer = getDirectLoadingLayer(panel)
      await completeEntrance(panelLayer)
      view.rerender(tree(false, false, command))
      await waitFor(() => expect(panel).toHaveAttribute('data-loading-cover-state', 'unrevealing'))
      expect(page).toHaveAttribute('data-loading-cover-state', 'revealed')
      expect(content).toHaveAttribute('inert')
      expect(onRevealChange.mock.calls).toEqual([[true]])
      expect(onRevealStart.mock.calls).toEqual([[true]])

      completeCurrentRevealTarget(panelLayer)
      await waitFor(() => expect(page).toHaveAttribute('data-loading-cover-state', 'unrevealing'))
      expect(panel).toHaveAttribute('data-loading-cover-state', 'hidden')
      expect(content).not.toHaveAttribute('inert')
      completeCurrentRevealTarget(layer)
      await waitFor(() => expect(page).toHaveAttribute('data-loading-cover-state', 'hidden'))
      expect(onRevealChange.mock.calls).toEqual([[true], [false]])
      expect(onRevealStart.mock.calls).toEqual([[true], [false]])
      expect(onRevealComplete.mock.calls).toEqual([[true], [false]])
    }
  )

  it.each(['idle', 'paused'] as const)(
    'UC-024 / UC-014 / EX-002 - leaves without a turn in %s and restores the parent command on interruption',
    async (animationState) => {
      const view = render(<LoadingCover.Root data-testid="root" loading />)
      const root = getLoadingRoot('root')
      const layer = getDirectLoadingLayer(root)
      await completeEntrance(layer)
      expect(playback(layer).animationState).toBe('running')

      view.rerender(
        <LoadingCover.Root data-testid="root" loading animationState={animationState} />
      )
      view.rerender(
        <LoadingCover.Root data-testid="root" loading={false} animationState={animationState} />
      )
      await waitFor(() => expect(root).toHaveAttribute('data-loading-cover-state', 'unrevealing'))
      expect(playback(layer).animationState ?? 'idle').toBe('idle')
      expect(getDirectLoadingContent(root)).not.toHaveAttribute('inert')

      view.rerender(
        <LoadingCover.Root data-testid="root" loading animationState={animationState} />
      )
      expect(root).toHaveAttribute('data-loading-cover-state', 'revealing')
      expect(playback(layer).animationState ?? 'idle').toBe(animationState)
    }
  )

  it('UC-024 / UC-007 / EX-008 - releases a pending final turn immediately when reduced motion is enabled', async () => {
    const preference = Object.assign(new EventTarget(), {
      matches: false,
      media: '(prefers-reduced-motion: reduce)'
    })
    vi.stubGlobal('matchMedia', (query: string) =>
      query === preference.media ? preference : createMatchMedia(false)(query)
    )
    const onRevealComplete = vi.fn()
    const renderRoot = (loading: boolean) => (
      <LoadingCover.Root
        data-testid="root"
        loading={loading}
        revealAnimationProps={{ onRevealComplete }}
      >
        Séance
      </LoadingCover.Root>
    )
    const view = render(renderRoot(true))
    const root = getLoadingRoot('root')
    const layer = getDirectLoadingLayer(root)
    await completeEntrance(layer)
    view.rerender(renderRoot(false))
    await waitFor(() => expect(playback(layer).loop ?? false).toBe(false))
    expect(root).toHaveAttribute('data-loading-cover-state', 'revealed')

    await act(async () => {
      preference.matches = true
      preference.dispatchEvent(
        Object.assign(new Event('change'), { matches: true, media: preference.media })
      )
    })
    expect(root).toHaveAttribute('data-loading-cover-state', 'hidden')
    expect(getDirectLoadingContent(root)).not.toHaveAttribute('inert')
    expect(onRevealComplete.mock.calls).toEqual([[true], [false]])
  })

  it('UC-008 / UC-015 - keeps overlapping fullscreen peers on one intentionally unordered public tier', async () => {
    render(
      <LoadingCover.Cascade>
        <LoadingCover.Root aria-label="Loading first fullscreen" fullscreen loading />
        <LoadingCover.Root aria-label="Loading second fullscreen" fullscreen loading />
      </LoadingCover.Cascade>
    )

    await waitFor(() =>
      expect(document.body.querySelectorAll('[data-loading-cover-layer]')).toHaveLength(2)
    )

    const fullscreenLayers = Array.from(
      document.body.querySelectorAll<HTMLElement>(':scope > [data-loading-cover-layer]')
    )

    expect(fullscreenLayers).toHaveLength(2)
    for (const layer of fullscreenLayers) {
      expect(layer).not.toHaveAttribute('data-loading-cover-depth')
      expect(layer).not.toHaveAttribute('data-loading-cover-order')
      expect(layer).not.toHaveAttribute('data-loading-cover-stack-rank')
    }
  })

  it('UC-016 / UC-017 - keeps the live status outside the busy application and decorative reveal subtrees', async () => {
    render(
      <LoadingCover.Root aria-label="Loading athlete data" data-testid="root" loading>
        athlete data
      </LoadingCover.Root>
    )
    const root = getLoadingRoot('root')

    await waitFor(() => expect(root).toHaveAttribute('data-loading-cover-state', 'revealing'))

    const content = getDirectLoadingContent(root)
    const layer = getDirectLoadingLayer(root)
    const status = screen.getByRole('status')
    const revealRoot = getRevealRoot(layer)
    const revealSource = getRequiredElement(
      revealRoot.querySelector<HTMLElement>('[data-reveal-source]'),
      'Expected the real loading source'
    )
    const overlayLoadingSurface = getRequiredElement(
      revealRoot.querySelector<HTMLElement>('[data-reveal-overlay-surface]'),
      'Expected the decorative LoadingCover overlay surface'
    )

    expect(content).toHaveAttribute('inert')
    expect(content).toHaveAttribute('aria-hidden', 'true')
    expect(content).toHaveAttribute('aria-busy', 'true')
    expect(content).toHaveTextContent('athlete data')
    expect(revealRoot).not.toHaveTextContent('athlete data')
    expect(content).not.toContainElement(status)
    expect(revealRoot).not.toContainElement(status)
    expect(revealSource).toHaveAttribute('aria-hidden', 'true')
    expect(revealSource).toHaveAttribute('inert')
    expect(overlayLoadingSurface).toHaveAttribute('aria-hidden', 'true')
    expect(overlayLoadingSurface).toHaveAttribute('inert')
    expect(within(revealRoot).queryByRole('status')).not.toBeInTheDocument()
  })
})
