import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { createRef, type ComponentProps, type SVGProps } from 'react'
import { assert, describe, expect, expectTypeOf, it, vi } from 'vitest'

import { LoadingCover, type LogoIconProps } from '../..'
import { LogoIcon, logoIconVariants } from '../LogoIcon'

const COLLECTION = [
  'glossy',
  'glossy-on-white',
  'glossy-on-black',
  'black-on-white',
  'white-on-black',
  'black-on-amber',
  'amber-on-black',
  'mono-black',
  'mono-white',
  'mono-amber',
  'flat-outlined',
  'current-color'
] as const
const HISTORICAL = [undefined, 'foreground', 'background', null] as const
const COLLECTION_VIEW_BOX = '29 172 426 426' as const

describe('LogoIcon', () => {
  it('UC-001 / UC-007 / UC-008 - exposes native SVG props and the same variant choices for the component and class helper', () => {
    expectTypeOf<SVGProps<SVGSVGElement>>().toExtend<LogoIconProps>()
    expectTypeOf<ComponentProps<typeof LogoIcon>>().toEqualTypeOf<LogoIconProps>()
    expectTypeOf<LogoIconProps['variant']>().toEqualTypeOf<
      (typeof COLLECTION)[number] | (typeof HISTORICAL)[number]
    >()
    expectTypeOf<NonNullable<Parameters<typeof logoIconVariants>[0]>['variant']>().toEqualTypeOf<
      LogoIconProps['variant']
    >()
  })

  it.each(COLLECTION)('UC-001 / EX-001 - renders the original SVG canvas for %s', (variant) => {
    render(<LogoIcon variant={variant} role="img" aria-label="Powercoach" />)

    const svg = screen.getByRole('img', { name: 'Powercoach' })

    expect(svg).toBeInstanceOf(SVGSVGElement)
    expect(svg).toHaveAttribute('width', '426')
    expect(svg).toHaveAttribute('height', '426')
    expect(svg).toHaveAttribute('viewBox', COLLECTION_VIEW_BOX)
  })

  it('UC-002 / UC-003 / EX-001 - keeps the gallery decorative and lets current-color inherit changes from its support', () => {
    const gallery = COLLECTION.map((variant) => ({ ref: createRef<SVGSVGElement>(), variant }))
    const renderGallery = (backgroundColor: string, color: string) => (
      <div style={{ backgroundColor, color }}>
        {gallery.map(({ ref, variant }) => (
          <LogoIcon
            key={variant}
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
    const current = gallery.find(({ variant }) => variant === 'current-color')

    expect(current?.ref.current).toHaveStyle({ color: 'rgb(21, 57, 138)' })

    rerender(renderGallery('#333333', '#ff8844'))

    expect(current?.ref.current).toHaveStyle({ color: 'rgb(255, 136, 68)' })
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
    for (const { ref } of gallery) {
      expect(ref.current).toHaveAttribute('aria-hidden', 'true')
      expect(ref.current).toHaveAttribute('width', '96')
      expect(ref.current).toHaveAttribute('height', '96')
      expect(ref.current).toHaveAttribute('viewBox', COLLECTION_VIEW_BOX)
    }
  })

  it('UC-004 / UC-005 / EX-002 - retains the historical canvas when variant is omitted, undefined, foreground, background or null', () => {
    const omitted = createRef<SVGSVGElement>()
    const variants = HISTORICAL.map((variant) => ({ ref: createRef<SVGSVGElement>(), variant }))

    render(
      <div style={{ backgroundColor: '#999999', color: 'blue', fill: 'purple' }}>
        <LogoIcon ref={omitted} aria-hidden="true" />
        {variants.map(({ variant, ref }) => (
          <LogoIcon key={String(variant)} ref={ref} variant={variant} aria-hidden="true" />
        ))}
      </div>
    )

    for (const ref of [omitted, ...variants.map((item) => item.ref)]) {
      expect(ref.current).toHaveAttribute('width', '32')
      expect(ref.current).toHaveAttribute('height', '25')
      expect(ref.current).toHaveAttribute('viewBox', '0 0 32 25')
    }
  })

  it.each(COLLECTION)(
    'UC-006 / EX-003 - keeps the second %s visible as its neighbour changes',
    (variant) => {
      const replacement = variant === 'mono-black' ? 'mono-white' : 'mono-black'
      const pair = (state: 'visible' | 'hidden' | 'replaced' | 'removed') => (
        <div>
          {state !== 'removed' && (
            <LogoIcon
              aria-hidden="true"
              style={{ display: state === 'hidden' ? 'none' : 'block' }}
              variant={state === 'replaced' ? replacement : variant}
            />
          )}
          <LogoIcon role="img" aria-label="Powercoach" variant={variant} />
        </div>
      )
      const { rerender } = render(pair('visible'))

      for (const state of ['hidden', 'replaced', 'removed'] as const) {
        rerender(pair(state))
        const second = screen.getByRole('img', { name: 'Powercoach' })

        expect(second).toBeVisible()
        expect(second).toHaveAttribute('viewBox', COLLECTION_VIEW_BOX)
      }
    }
  )

  it.each(['glossy', 'background'] as const)(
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

  it('UC-008 / EX-002 - defaults to foreground unless the caller explicitly selects background or null', () => {
    const primary = logoIconVariants({ variant: 'foreground' })
    const secondary = logoIconVariants({ variant: 'background' })
    const base = logoIconVariants({ variant: null })

    expect(logoIconVariants()).toBe(primary)
    expect(logoIconVariants({})).toBe(primary)
    expect(logoIconVariants({ variant: undefined })).toBe(primary)
    expect(logoIconVariants({ className: 'marque' })).toBe(`${primary} marque`)
    expect(primary).not.toBe(secondary)
    expect(primary).not.toBe(base)
    expect(secondary).not.toBe(base)
    expect(base).toBe('')
  })

  it.each([...COLLECTION, ...HISTORICAL])(
    'UC-008 / EX-003 - accepts class or className with %s',
    (variant) => {
      const classes = logoIconVariants({ variant })

      expect(classes).toBeTypeOf('string')
      expect(logoIconVariants({ className: 'marque', variant })).toBe(`${classes} marque`.trim())
      expect(logoIconVariants({ class: ['marque', { active: true }], variant })).toBe(
        `${classes} marque active`.trim()
      )
    }
  )

  it('UC-009 / EX-004 - keeps the default loading mark decorative and in the historical frame on the revealed cover', async () => {
    const { container } = render(
      <LoadingCover.Root loading className="min-h-48">
        <p>Programme de la semaine</p>
      </LoadingCover.Root>
    )
    const cover = container.querySelector('[data-loading-cover-root]')
    await waitFor(() => expect(cover).toHaveAttribute('data-loading-cover-state', 'revealing'))
    const overlay = container.querySelector('[data-reveal-overlay]')

    assert.isNotNull(overlay)
    fireEvent.transitionEnd(overlay, { propertyName: 'clip-path' })
    await waitFor(() => expect(cover).toHaveAttribute('data-loading-cover-state', 'revealed'))

    const mark = overlay.querySelector('[data-loading-cover-logo]')

    expect(mark).toBeInstanceOf(SVGSVGElement)
    expect(mark).toHaveAttribute('viewBox', '0 0 32 25')
    expect(mark).toHaveAttribute('aria-hidden', 'true')
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
  })
})
