import { type Meta, type StoryObj } from '@storybook/react-vite'
import { useLayoutEffect, useRef, useState } from 'react'

import { LoadingCover, LogoIcon, type LogoIconProps, logoIconVariants } from '../..'

interface LogoIconStoryArgs extends LogoIconProps {
  fond?: string
  texte?: string
  largeur?: number
  theme?: 'inherit' | 'light' | 'dark'
}

const COLLECTION = ['black-outline', 'white-outline', 'current-color', 'animated'] as const

const meta: Meta<LogoIconStoryArgs> = {
  args: { theme: 'inherit' },
  argTypes: {
    fond: { control: 'color' },
    largeur: { control: { min: 1, step: 1, type: 'number' } },
    texte: { control: 'color' },
    theme: { control: 'inline-radio', options: ['inherit', 'light', 'dark'] },
    variant: { control: 'select', options: COLLECTION }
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
  name: 'EX-001 - Choisir le dessin sur un support coloré',
  parameters: { controls: { include: ['theme', 'fond', 'texte', 'largeur'] } },
  render: ({ fond, texte, largeur = 96 }) => (
    <div className="flex flex-wrap gap-6">
      {[undefined, ...COLLECTION].map((variant) => (
        <figure key={variant ?? 'défaut'} className="grid justify-items-center gap-2">
          <figcaption className="font-mono text-sm">{variant ?? 'Par défaut'}</figcaption>
          <div style={{ backgroundColor: fond, color: texte }}>
            <LogoIcon variant={variant} width={largeur} height={largeur} aria-hidden="true" />
          </div>
          <output className="font-mono text-sm">
            {JSON.stringify(logoIconVariants({ variant }))}
          </output>
        </figure>
      ))}
    </div>
  )
} satisfies Story

export const Ex002Playback = {
  args: { fond: '#999999', largeur: 160, texte: '#15398a' },
  name: 'EX-002 - Piloter la lecture',
  parameters: { controls: { include: ['theme', 'fond', 'texte', 'largeur'] } },
  render: ({ fond, texte, largeur = 160 }) => {
    const [command, setCommand] = useState<'idle' | 'paused' | 'running'>('idle')
    const [loop, setLoop] = useState(false)
    const [completed, setCompleted] = useState(0)

    return (
      <div className="grid justify-items-start gap-4">
        <div style={{ backgroundColor: fond, color: texte }}>
          <LogoIcon
            variant="animated"
            width={largeur}
            height={largeur}
            animationState={command}
            loop={loop}
            onPlaybackComplete={() => setCompleted((count) => count + 1)}
            role="img"
            aria-label="Powercoach"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className="border px-3 py-1" onClick={() => setCommand('running')}>
            Lire ou reprendre
          </button>
          <button type="button" className="border px-3 py-1" onClick={() => setCommand('paused')}>
            Pause
          </button>
          <button type="button" className="border px-3 py-1" onClick={() => setCommand('idle')}>
            Remettre au repos
          </button>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={loop}
              onChange={(event) => setLoop(event.target.checked)}
            />
            En boucle
          </label>
        </div>
        <output>Commande demandée {command}</output>
        <output>Lectures terminées {completed}</output>
      </div>
    )
  }
} satisfies Story

export const Ex003IndependentInstances = {
  args: { className: 'marque', fond: '#999999', texte: '#15398a', variant: 'animated' },
  name: 'EX-003 - Afficher deux exemplaires indépendants',
  parameters: { controls: { include: ['theme', 'fond', 'texte', 'variant', 'className'] } },
  render: ({ variant, fond, texte, className }) => {
    const [state, setState] = useState('visible')
    const [label, setLabel] = useState('')
    const [marker, setMarker] = useState('')
    const ref = useRef<SVGSVGElement>(null)
    const replacement = variant === 'white-outline' ? 'black-outline' : 'white-outline'
    const playback =
      variant === 'animated' ? { animationState: 'running' as const, loop: true } : {}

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
                {...(state === 'remplacé' ? {} : playback)}
                style={{ display: state === 'masqué' ? 'none' : 'block' }}
                aria-hidden="true"
              />
            )}
          </div>
          <div style={{ backgroundColor: fond, color: texte }}>
            <LogoIcon
              ref={ref}
              {...playback}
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
  name: 'EX-004 - Reconnaître la marque de chargement',
  parameters: { controls: { include: ['theme'] } },
  render: ({ theme }) => {
    useLayoutEffect(() => {
      if (!theme || theme === 'inherit') return
      const { classList } = document.body
      const previous = ['light', 'dark'].filter((value) => classList.contains(value))
      classList.remove('light', 'dark')
      classList.add(theme)
      return () => {
        classList.remove(theme)
        classList.add(...previous)
      }
    }, [theme])

    return (
      <LoadingCover.Root loading className="min-h-48">
        <p>Programme de la semaine</p>
      </LoadingCover.Root>
    )
  }
} satisfies Story
