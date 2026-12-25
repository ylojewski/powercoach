import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { createRef, type ComponentProps, type SVGProps } from 'react'
import { afterEach, assert, describe, expect, expectTypeOf, it, vi } from 'vitest'

import { LoadingCover, type LogoIconProps } from '../..'
import { LogoIcon, logoIconVariants } from '../LogoIcon'

const STATIC_VARIANTS = ['black-outline', 'white-outline', 'current-color'] as const
const COLLECTION = [...STATIC_VARIANTS, 'animated'] as const
const STATIC_VIEW_BOX = '29 172 426 426' as const

describe('LogoIcon', () => {
  it('UC-001 / UC-007 / UC-008 - exposes native SVG props and the same variant choices for the component and class helper', () => {
    expectTypeOf<SVGProps<SVGSVGElement>>().toExtend<LogoIconProps>()
    expectTypeOf<ComponentProps<typeof LogoIcon>>().toEqualTypeOf<LogoIconProps>()
    expectTypeOf<LogoIconProps['variant']>().toEqualTypeOf<
      (typeof COLLECTION)[number] | undefined
    >()
    expectTypeOf<NonNullable<Parameters<typeof logoIconVariants>[0]>['variant']>().toEqualTypeOf<
      LogoIconProps['variant']
    >()
  })

  it('UC-004 / UC-005 / EX-002 - accepts optional playback controls on the public SVG', () => {
    expectTypeOf<LogoIconProps['animationState']>().toEqualTypeOf<
      'idle' | 'running' | 'paused' | undefined
    >()
    expectTypeOf<LogoIconProps['loop']>().toEqualTypeOf<boolean | undefined>()
    expectTypeOf<LogoIconProps['onPlaybackComplete']>().toEqualTypeOf<(() => void) | undefined>()
  })

  it.each([...STATIC_VARIANTS, undefined])(
    'UC-001 / EX-001 - renders the static SVG canvas for %s',
    (variant) => {
      render(<LogoIcon variant={variant} role="img" aria-label="Powercoach" />)

      const svg = screen.getByRole('img', { name: 'Powercoach' })

      expect(svg).toBeInstanceOf(SVGSVGElement)
      expect(svg).toHaveAttribute('width', '426')
      expect(svg).toHaveAttribute('height', '426')
      expect(svg).toHaveAttribute('viewBox', STATIC_VIEW_BOX)
    }
  )

  it('UC-002 / UC-003 / EX-001 - keeps the gallery decorative and lets current-color and animated inherit the support color', () => {
    const gallery = [...COLLECTION, undefined].map((variant) => ({
      ref: createRef<SVGSVGElement>(),
      variant
    }))
    const renderGallery = (backgroundColor: string, color: string) => (
      <div style={{ backgroundColor, color }}>
        {gallery.map(({ ref, variant }) => (
          <LogoIcon
            key={variant ?? 'default'}
            ref={ref}
            variant={variant}
            width={96}
            height={96}
            aria-hidden="true"
          />
        ))}
      </div>
    )
    const { rerender } = render(renderGallery('#999999', '#15398a'))
    const inherited = gallery.filter(
      ({ variant }) => variant === 'current-color' || variant === 'animated'
    )

    for (const { ref } of inherited) expect(ref.current).toHaveStyle({ color: 'rgb(21, 57, 138)' })

    rerender(renderGallery('#333333', '#ff8844'))

    for (const { ref } of inherited) expect(ref.current).toHaveStyle({ color: 'rgb(255, 136, 68)' })
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
    for (const { ref } of gallery) {
      expect(ref.current).toHaveAttribute('aria-hidden', 'true')
      expect(ref.current).toHaveAttribute('width', '96')
      expect(ref.current).toHaveAttribute('height', '96')
    }
  })

  it('UC-001 / EX-001 - uses the static canvas when the variant is omitted', () => {
    render(<LogoIcon role="img" aria-label="Powercoach" />)

    expect(screen.getByRole('img', { name: 'Powercoach' })).toHaveAttribute(
      'viewBox',
      STATIC_VIEW_BOX
    )
  })

  it('UC-004 / UC-005 / EX-002 - retains the square animated frame across playback commands', () => {
    const playback = (animationState?: 'idle' | 'running' | 'paused', loop?: boolean) => (
      <LogoIcon
        role="img"
        aria-label="Powercoach"
        variant="animated"
        width={160}
        height={160}
        animationState={animationState}
        loop={loop}
      />
    )
    const { rerender } = render(playback())

    for (const [state, loop] of [
      [undefined, undefined],
      ['paused', false],
      ['running', undefined],
      ['paused', false],
      ['running', false],
      ['idle', false],
      ['running', true]
    ] as const) {
      rerender(playback(state, loop))
      const svg = screen.getByRole('img', { name: 'Powercoach' })
      expect(svg.getAttribute('viewBox')?.split(/\s+/).slice(2)).toEqual(['426', '426'])
      expect(svg).toBeVisible()
    }
  })

  it.each(COLLECTION)(
    'UC-006 / EX-003 - keeps the second %s visible as its neighbour changes',
    (variant) => {
      const replacement = variant === 'white-outline' ? 'black-outline' : 'white-outline'
      const playback =
        variant === 'animated' ? { animationState: 'running' as const, loop: true } : {}
      const pair = (state: 'visible' | 'hidden' | 'replaced' | 'removed') => (
        <div>
          {state !== 'removed' && (
            <LogoIcon
              aria-hidden="true"
              style={{ display: state === 'hidden' ? 'none' : 'block' }}
              variant={state === 'replaced' ? replacement : variant}
              {...(state === 'replaced' ? {} : playback)}
            />
          )}
          <LogoIcon role="img" aria-label="Powercoach" variant={variant} {...playback} />
        </div>
      )
      const { rerender } = render(pair('visible'))
      const frame = screen.getByRole('img', { name: 'Powercoach' }).getAttribute('viewBox')

      for (const state of ['hidden', 'replaced', 'removed'] as const) {
        rerender(pair(state))
        const second = screen.getByRole('img', { name: 'Powercoach' })

        expect(second).toBeVisible()
        expect(second.getAttribute('viewBox')).toBe(frame)
      }
    }
  )

  it.each(COLLECTION)(
    'UC-007 / EX-003 - forwards the ref, attributes and pointer events to the named %s SVG',
    (variant) => {
      const ref = createRef<SVGSVGElement>()
      const onEnter = vi.fn()

      render(
        <LogoIcon
          ref={ref}
          role="img"
          aria-label="Powercoach"
          className="marque"
          data-repere="Deuxième exemplaire"
          data-testid="second-mark"
          height={96}
          width={96}
          style={{ opacity: 0.8 }}
          variant={variant}
          onPointerEnter={(event) => onEnter(event.currentTarget.dataset.repere)}
        />
      )

      const svg = screen.getByRole('img', { name: 'Powercoach' })

      expect(ref.current).toBe(svg)
      expect(svg).toBeInstanceOf(SVGSVGElement)
      expect(svg).toHaveAttribute('width', '96')
      expect(svg).toHaveAttribute('height', '96')
      expect(svg).toHaveClass('marque')
      expect(svg).toHaveAttribute('data-testid', 'second-mark')
      expect(svg).toHaveStyle({ opacity: '0.8' })
      fireEvent.pointerOver(svg)
      expect(onEnter).toHaveBeenCalledExactlyOnceWith('Deuxième exemplaire')
    }
  )

  it('UC-008 / EX-001 - defaults to black-outline for omitted and undefined variants', () => {
    const primary = logoIconVariants({ variant: 'black-outline' })

    expect(logoIconVariants()).toBe(primary)
    expect(logoIconVariants({})).toBe(primary)
    expect(logoIconVariants({ variant: undefined })).toBe(primary)
    expect(logoIconVariants({ className: 'marque' })).toBe(
      logoIconVariants({ className: 'marque', variant: 'black-outline' })
    )
  })

  it.each([...COLLECTION, undefined])(
    'UC-008 / EX-003 - accepts class or className with %s',
    (variant) => {
      const classes = logoIconVariants({ variant })

      expect(classes).toBeTypeOf('string')
      expect(logoIconVariants({ className: 'marque', variant }).split(/\s+/)).toContain('marque')
      expect(
        logoIconVariants({ class: ['marque', { active: true }], variant }).split(/\s+/)
      ).toEqual(expect.arrayContaining(['marque', 'active']))
    }
  )

  describe('when controlling completion', () => {
    afterEach(() => {
      vi.useRealTimers()
    })

    it('UC-005 / UC-011 / EX-002 - never signals completion for an initial pause, a suspended run or an idle reset', () => {
      vi.useFakeTimers()
      const onPlaybackComplete = vi.fn()
      const playback = (animationState: 'idle' | 'running' | 'paused') => (
        <LogoIcon
          variant="animated"
          animationState={animationState}
          onPlaybackComplete={onPlaybackComplete}
          aria-hidden="true"
        />
      )
      const { rerender } = render(playback('paused'))
      act(() => {
        vi.advanceTimersByTime(1200)
      })
      rerender(playback('running'))
      act(() => {
        vi.advanceTimersByTime(400)
      })
      rerender(playback('paused'))
      act(() => {
        vi.advanceTimersByTime(1200)
      })
      rerender(playback('running'))
      act(() => {
        vi.advanceTimersByTime(400)
      })
      rerender(playback('idle'))
      act(() => {
        vi.advanceTimersByTime(1200)
      })

      expect(onPlaybackComplete).not.toHaveBeenCalled()
    })

    it.each([2400, 2850])(
      'UC-010 / UC-011 / EX-002 - cancels the last turn requested at %i ms when looping resumes',
      (elapsed) => {
        vi.useFakeTimers()
        const onPlaybackComplete = vi.fn()
        const playback = (loop: boolean) => (
          <LogoIcon
            variant="animated"
            animationState="running"
            loop={loop}
            onPlaybackComplete={onPlaybackComplete}
            aria-hidden="true"
          />
        )
        const { rerender } = render(playback(true))
        act(() => {
          vi.advanceTimersByTime(elapsed)
        })
        rerender(playback(false))
        act(() => {
          vi.advanceTimersByTime(100)
        })
        expect(onPlaybackComplete).not.toHaveBeenCalled()

        rerender(playback(true))
        act(() => {
          vi.advanceTimersByTime(2200)
        })
        expect(onPlaybackComplete).not.toHaveBeenCalled()
      }
    )
  })

  it('UC-009 / EX-004 - keeps the square loading mark decorative on the revealed cover', async () => {
    const onRevealStart = vi.fn()
    const { container } = render(
      <LoadingCover.Root loading className="min-h-48" revealAnimationProps={{ onRevealStart }}>
        <p>Programme de la semaine</p>
      </LoadingCover.Root>
    )
    const cover = container.querySelector('[data-loading-cover-root]')
    await waitFor(() => expect(cover).toHaveAttribute('data-loading-cover-state', 'revealing'))
    await waitFor(() => expect(onRevealStart).toHaveBeenCalledWith(true))
    const overlay = container.querySelector('[data-reveal-overlay]')

    assert.isNotNull(overlay)
    fireEvent.transitionEnd(overlay, { propertyName: 'clip-path' })
    await waitFor(() => expect(cover).toHaveAttribute('data-loading-cover-state', 'revealed'))

    const mark = overlay.querySelector('[data-loading-cover-logo]')

    expect(mark).toBeInstanceOf(SVGSVGElement)
    expect(mark?.getAttribute('viewBox')?.split(/\s+/).slice(2)).toEqual(['426', '426'])
    expect(mark).toHaveAttribute('aria-hidden', 'true')
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
  })
})
