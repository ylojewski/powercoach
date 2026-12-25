import { fireEvent, render, screen } from '@testing-library/react'
import { createRef, type ComponentProps, type SVGProps } from 'react'
import { describe, expect, expectTypeOf, it, vi } from 'vitest'

import { type LogoProps } from '../..'
import { Logo, logoVariants } from '../Logo'

const STATIC_VARIANTS = ['black-outline', 'white-outline', 'current-color'] as const
const COLLECTION = [...STATIC_VARIANTS, 'animated'] as const
const STATIC_VIEW_BOX = '0 0 2172 724' as const

describe('Logo', () => {
  it('UC-001 / UC-007 / UC-008 - exposes native SVG props and the same variant choices for the component and class helper', () => {
    expectTypeOf<SVGProps<SVGSVGElement>>().toExtend<LogoProps>()
    expectTypeOf<ComponentProps<typeof Logo>>().toEqualTypeOf<LogoProps>()
    expectTypeOf<LogoProps['variant']>().toEqualTypeOf<(typeof COLLECTION)[number] | undefined>()
    expectTypeOf<NonNullable<Parameters<typeof logoVariants>[0]>['variant']>().toEqualTypeOf<
      LogoProps['variant']
    >()
  })

  it('UC-004 / UC-005 / EX-002 - accepts optional playback controls on the public SVG', () => {
    expectTypeOf<LogoProps['animationState']>().toEqualTypeOf<
      'idle' | 'running' | 'paused' | undefined
    >()
    expectTypeOf<LogoProps['loop']>().toEqualTypeOf<boolean | undefined>()
  })

  it.each([...STATIC_VARIANTS, undefined])(
    'UC-001 / EX-001 - renders the static SVG canvas for %s',
    (variant) => {
      render(<Logo variant={variant} role="img" aria-label="Powercoach" />)

      const svg = screen.getByRole('img', { name: 'Powercoach' })

      expect(svg).toBeInstanceOf(SVGSVGElement)
      expect(svg).toHaveAttribute('width', '2172')
      expect(svg).toHaveAttribute('height', '724')
      expect(svg).toHaveAttribute('viewBox', STATIC_VIEW_BOX)
    }
  )

  it('UC-002 / UC-003 / EX-001 - keeps the gallery decorative and lets current-color inherit changes from its support', () => {
    const gallery = [...COLLECTION, undefined].map((variant) => ({
      ref: createRef<SVGSVGElement>(),
      variant
    }))
    const renderGallery = (backgroundColor: string, color: string) => (
      <div style={{ backgroundColor, color }}>
        {gallery.map(({ ref, variant }) => (
          <Logo
            key={variant ?? 'default'}
            ref={ref}
            variant={variant}
            width={300}
            height={100}
            aria-hidden="true"
          />
        ))}
      </div>
    )
    const { rerender } = render(renderGallery('#999999', '#15398a'))
    const current = gallery.find(({ variant }) => variant === 'current-color')

    expect(current?.ref.current).toHaveStyle({ color: 'rgb(21, 57, 138)' })

    rerender(renderGallery('#333333', '#ff8844'))

    expect(current?.ref.current).toHaveStyle({ color: 'rgb(255, 136, 68)' })
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
    for (const { ref } of gallery) {
      expect(ref.current).toHaveAttribute('aria-hidden', 'true')
      expect(ref.current).toHaveAttribute('width', '300')
      expect(ref.current).toHaveAttribute('height', '100')
    }
  })

  it('UC-001 / EX-001 - uses the static canvas when the variant is omitted', () => {
    render(<Logo role="img" aria-label="Powercoach" />)

    expect(screen.getByRole('img', { name: 'Powercoach' })).toHaveAttribute(
      'viewBox',
      STATIC_VIEW_BOX
    )
  })

  it('UC-004 / UC-005 / EX-002 - retains the 16:9 animated frame across playback commands', () => {
    const playback = (animationState?: 'idle' | 'running' | 'paused', loop?: boolean) => (
      <Logo
        role="img"
        aria-label="Powercoach"
        variant="animated"
        width={320}
        height={180}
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
      const [, , width, height] = svg.getAttribute('viewBox')?.split(/\s+/).map(Number) ?? []
      expect(Number(width) / Number(height)).toBeCloseTo(16 / 9, 6)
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
            <Logo
              aria-hidden="true"
              style={{ display: state === 'hidden' ? 'none' : 'block' }}
              variant={state === 'replaced' ? replacement : variant}
              {...(state === 'replaced' ? {} : playback)}
            />
          )}
          <Logo role="img" aria-label="Powercoach" variant={variant} {...playback} />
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
        <Logo
          ref={ref}
          role="img"
          aria-label="Powercoach"
          className="marque"
          data-repere="Deuxième exemplaire"
          data-testid="second-mark"
          height={100}
          width={300}
          style={{ opacity: 0.8 }}
          variant={variant}
          onPointerEnter={(event) => onEnter(event.currentTarget.dataset.repere)}
        />
      )

      const svg = screen.getByRole('img', { name: 'Powercoach' })

      expect(ref.current).toBe(svg)
      expect(svg).toBeInstanceOf(SVGSVGElement)
      expect(svg).toHaveAttribute('width', '300')
      expect(svg).toHaveAttribute('height', '100')
      expect(svg).toHaveClass('marque')
      expect(svg).toHaveAttribute('data-testid', 'second-mark')
      expect(svg).toHaveStyle({ opacity: '0.8' })
      fireEvent.pointerOver(svg)
      expect(onEnter).toHaveBeenCalledExactlyOnceWith('Deuxième exemplaire')
    }
  )

  it('UC-008 / EX-001 - defaults to black-outline for omitted and undefined variants', () => {
    const primary = logoVariants({ variant: 'black-outline' })

    expect(logoVariants()).toBe(primary)
    expect(logoVariants({})).toBe(primary)
    expect(logoVariants({ variant: undefined })).toBe(primary)
    expect(logoVariants({ className: 'marque' })).toBe(
      logoVariants({ className: 'marque', variant: 'black-outline' })
    )
  })

  it.each([...COLLECTION, undefined])(
    'UC-008 / EX-003 - accepts class or className with %s',
    (variant) => {
      const classes = logoVariants({ variant })

      expect(classes).toBeTypeOf('string')
      expect(logoVariants({ className: 'marque', variant }).split(/\s+/)).toContain('marque')
      expect(logoVariants({ class: ['marque', { active: true }], variant }).split(/\s+/)).toEqual(
        expect.arrayContaining(['marque', 'active'])
      )
    }
  )
})
