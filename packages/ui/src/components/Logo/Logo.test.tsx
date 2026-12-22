import { fireEvent, render, screen } from '@testing-library/react'
import { createRef, type ComponentProps, type SVGProps } from 'react'
import { describe, expect, expectTypeOf, it, vi } from 'vitest'

import { type LogoProps } from '../..'
import { Logo, logoVariants } from '../Logo'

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
const HISTORICAL = [undefined, 'black', 'white', null] as const
const COLLECTION_VIEW_BOX = '0 0 2172 724' as const

describe('Logo', () => {
  it('UC-001 / UC-007 / UC-008 - exposes native SVG props and the same variant choices for the component and class helper', () => {
    expectTypeOf<SVGProps<SVGSVGElement>>().toExtend<LogoProps>()
    expectTypeOf<ComponentProps<typeof Logo>>().toEqualTypeOf<LogoProps>()
    expectTypeOf<LogoProps['variant']>().toEqualTypeOf<
      (typeof COLLECTION)[number] | (typeof HISTORICAL)[number]
    >()
    expectTypeOf<NonNullable<Parameters<typeof logoVariants>[0]>['variant']>().toEqualTypeOf<
      LogoProps['variant']
    >()
  })

  it.each(COLLECTION)('UC-001 / EX-001 - renders the original SVG canvas for %s', (variant) => {
    render(<Logo variant={variant} role="img" aria-label="Powercoach" />)

    const svg = screen.getByRole('img', { name: 'Powercoach' })

    expect(svg).toBeInstanceOf(SVGSVGElement)
    expect(svg).toHaveAttribute('width', '2172')
    expect(svg).toHaveAttribute('height', '724')
    expect(svg).toHaveAttribute('viewBox', COLLECTION_VIEW_BOX)
  })

  it('UC-002 / UC-003 / EX-001 - keeps the gallery decorative and lets current-color inherit changes from its support', () => {
    const gallery = COLLECTION.map((variant) => ({ ref: createRef<SVGSVGElement>(), variant }))
    const renderGallery = (backgroundColor: string, color: string) => (
      <div style={{ backgroundColor, color }}>
        {gallery.map(({ ref, variant }) => (
          <Logo
            key={variant}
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
      expect(ref.current).toHaveAttribute('viewBox', COLLECTION_VIEW_BOX)
    }
  })

  it('UC-004 / UC-005 / EX-002 - retains the historical canvas when variant is omitted, undefined, black, white or null', () => {
    const omitted = createRef<SVGSVGElement>()
    const variants = HISTORICAL.map((variant) => ({ ref: createRef<SVGSVGElement>(), variant }))

    render(
      <div style={{ backgroundColor: '#999999', color: 'blue', fill: 'purple' }}>
        <Logo ref={omitted} aria-hidden="true" />
        {variants.map(({ variant, ref }) => (
          <Logo key={String(variant)} ref={ref} variant={variant} aria-hidden="true" />
        ))}
      </div>
    )

    for (const ref of [omitted, ...variants.map((item) => item.ref)]) {
      expect(ref.current).toHaveAttribute('width', '285')
      expect(ref.current).toHaveAttribute('height', '27')
      expect(ref.current).toHaveAttribute('viewBox', '0 0 285 27')
    }
  })

  it.each(COLLECTION)(
    'UC-006 / EX-003 - keeps the second %s visible as its neighbour changes',
    (variant) => {
      const replacement = variant === 'mono-black' ? 'mono-white' : 'mono-black'
      const pair = (state: 'visible' | 'hidden' | 'replaced' | 'removed') => (
        <div>
          {state !== 'removed' && (
            <Logo
              aria-hidden="true"
              style={{ display: state === 'hidden' ? 'none' : 'block' }}
              variant={state === 'replaced' ? replacement : variant}
            />
          )}
          <Logo role="img" aria-label="Powercoach" variant={variant} />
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

  it.each(['glossy', 'white'] as const)(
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

  it('UC-008 / EX-002 - defaults to black unless the caller explicitly selects white or null', () => {
    const primary = logoVariants({ variant: 'black' })
    const secondary = logoVariants({ variant: 'white' })
    const base = logoVariants({ variant: null })

    expect(logoVariants()).toBe(primary)
    expect(logoVariants({})).toBe(primary)
    expect(logoVariants({ variant: undefined })).toBe(primary)
    expect(logoVariants({ className: 'marque' })).toBe(`${primary} marque`)
    expect(primary).not.toBe(secondary)
    expect(primary).not.toBe(base)
    expect(secondary).not.toBe(base)
    expect(base).not.toBe('')
    expect(primary).toContain(base)
    expect(secondary).toContain(base)
  })

  it.each([...COLLECTION, ...HISTORICAL])(
    'UC-008 / EX-003 - accepts class or className with %s',
    (variant) => {
      const classes = logoVariants({ variant })

      expect(classes).toBeTypeOf('string')
      expect(logoVariants({ className: 'marque', variant })).toBe(`${classes} marque`.trim())
      expect(logoVariants({ class: ['marque', { active: true }], variant })).toBe(
        `${classes} marque active`.trim()
      )
    }
  )
})
