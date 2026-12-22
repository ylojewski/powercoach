import { type Meta, type StoryObj } from '@storybook/react-vite'
import { useRef, useState } from 'react'

import { LoadingCover, LogoIcon, type LogoIconProps, logoIconVariants } from '../..'

interface LogoIconStoryArgs extends LogoIconProps {
  fond?: string
  texte?: string
  largeur?: number
  theme?: 'inherit' | 'light' | 'dark'
}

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

const meta: Meta<LogoIconStoryArgs> = {
  args: { theme: 'inherit' },
  argTypes: {
    fond: { control: 'color' },
    largeur: { control: { min: 1, step: 1, type: 'number' } },
    texte: { control: 'color' },
    theme: { control: 'inline-radio', options: ['inherit', 'light', 'dark'] },
    variant: { control: 'select', options: [...COLLECTION, 'foreground', 'background'] }
  },
  component: LogoIcon,
  decorators: [
    (Story, { args }) => (
      <div className={args.theme === 'inherit' ? undefined : args.theme}>
        <div className="min-h-screen bg-background p-4 text-foreground">
          <Story />
        </div>
      </div>
    )
  ],
  parameters: { layout: 'fullscreen' },
  title: 'Components/LogoIcon'
}

export default meta

type Story = StoryObj<LogoIconStoryArgs>

export const Ex001Gallery = {
  args: { fond: '#999999', largeur: 96, texte: '#15398a' },
  name: 'EX-001 - Comparer les douze variantes',
  parameters: { controls: { include: ['theme', 'fond', 'texte', 'largeur'] } },
  render: ({ fond, texte, largeur = 96 }) => (
    <div className="flex flex-wrap gap-6">
      {COLLECTION.map((variant, index) => (
        <figure key={variant} className="grid justify-items-center gap-2">
          <figcaption className="font-mono text-sm">
            {String(index + 1).padStart(2, '0')} · {variant}
          </figcaption>
          <div style={{ backgroundColor: fond, color: texte }}>
            <LogoIcon variant={variant} width={largeur} height={largeur} aria-hidden="true" />
          </div>
        </figure>
      ))}
    </div>
  )
} satisfies Story

export const Ex002Historical = {
  args: { fill: 'purple', fond: '#999999' },
  argTypes: { fill: { control: 'color' } },
  name: 'EX-002 - Retrouver les rendus historiques',
  parameters: { controls: { include: ['theme', 'fond', 'fill'] } },
  render: ({ fond, fill }) => (
    <div className="grid max-w-3xl gap-5" style={{ fill }}>
      <figure className="grid gap-2">
        <figcaption>Sans variante</figcaption>
        <div className="w-fit p-3" style={{ backgroundColor: fond }}>
          <LogoIcon aria-hidden="true" />
        </div>
        <output className="font-mono text-sm">{JSON.stringify(logoIconVariants())}</output>
      </figure>
      {([undefined, 'foreground', 'background', null] as const).map((variant) => (
        <figure key={String(variant)} className="grid gap-2">
          <figcaption>{String(variant)}</figcaption>
          <div className="w-fit p-3" style={{ backgroundColor: fond }}>
            <LogoIcon variant={variant} aria-hidden="true" />
          </div>
          <output className="font-mono text-sm">
            {JSON.stringify(logoIconVariants({ variant }))}
          </output>
        </figure>
      ))}
    </div>
  )
} satisfies Story

export const Ex003IndependentInstances = {
  args: { className: 'marque', fond: '#999999', texte: '#15398a', variant: 'glossy' },
  name: 'EX-003 - Afficher deux exemplaires indépendants',
  parameters: { controls: { include: ['theme', 'fond', 'texte', 'variant', 'className'] } },
  render: ({ variant, fond, texte, className }) => {
    const [state, setState] = useState('visible')
    const [label, setLabel] = useState('')
    const [marker, setMarker] = useState('')
    const ref = useRef<SVGSVGElement>(null)
    const replacement = variant === 'mono-black' ? 'mono-white' : 'mono-black'

    return (
      <div className="grid max-w-3xl justify-items-start gap-4">
        <fieldset className="flex flex-wrap gap-2">
          <legend className="mb-2">Premier exemplaire</legend>
          {['visible', 'masqué', 'remplacé', 'retiré'].map((value) => (
            <button
              type="button"
              key={value}
              aria-pressed={state === value}
              className="border border-foreground px-3 py-1 aria-pressed:bg-foreground aria-pressed:text-background"
              onClick={() => setState(value)}
            >
              {value}
            </button>
          ))}
        </fieldset>
        <div className="flex flex-wrap gap-3">
          <div style={{ backgroundColor: fond, color: texte, height: 96, width: 96 }}>
            {state !== 'retiré' && (
              <LogoIcon
                width={96}
                height={96}
                variant={state === 'remplacé' ? replacement : variant}
                style={{ display: state === 'masqué' ? 'none' : 'block' }}
                aria-hidden="true"
              />
            )}
          </div>
          <div style={{ backgroundColor: fond, color: texte }}>
            <LogoIcon
              ref={ref}
              variant={variant}
              width={96}
              height={96}
              role="img"
              aria-label="Powercoach"
              className={className}
              data-repere="Deuxième exemplaire"
              onPointerEnter={(event) => setMarker(event.currentTarget.dataset.repere ?? '')}
            />
          </div>
        </div>
        <button
          type="button"
          className="border border-foreground px-3 py-1"
          onClick={() => setLabel(ref.current?.getAttribute('aria-label') ?? '')}
        >
          Lire le nom
        </button>
        <output>Nom accessible · {label || '—'}</output>
        <output>Repère au survol · {marker || '—'}</output>
        <output className="font-mono text-sm">
          {JSON.stringify(logoIconVariants({ className, variant }))}
        </output>
      </div>
    )
  }
} satisfies Story

export const Ex004LoadingCover = {
  name: 'EX-004 - Conserver la marque de chargement',
  parameters: { controls: { include: ['theme'] } },
  render: () => (
    <LoadingCover.Root loading className="min-h-48">
      <p>Programme de la semaine</p>
    </LoadingCover.Root>
  )
} satisfies Story
