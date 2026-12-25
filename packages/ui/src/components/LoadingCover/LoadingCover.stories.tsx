import { type Meta, type StoryObj } from '@storybook/react-vite'
import { useEffect, useState } from 'react'

import { Button, LoadingCover } from '../..'

const meta = {
  args: {
    fullscreen: false,
    loading: false
  },
  argTypes: {
    animationState: {
      control: 'inline-radio',
      options: ['idle', 'running', 'paused']
    },
    'aria-label': {
      control: 'text'
    },
    children: {
      control: false
    },
    className: {
      control: 'text'
    },
    fullscreen: {
      control: 'boolean'
    },
    loading: {
      control: 'boolean'
    },
    ref: {
      control: false
    },
    render: {
      control: false
    },
    revealAnimationProps: {
      control: false
    },
    style: {
      control: false
    }
  },
  component: LoadingCover.Root,
  parameters: { controls: { include: [] } },
  title: 'Components/LoadingCover'
} satisfies Meta<typeof LoadingCover.Root>

export default meta

type Story = StoryObj<typeof meta>

export const Ex001DefaultLocalLoadingCycle = {
  args: {
    className: 'min-h-64 border border-foreground'
  },
  name: 'EX-001 - Charger une zone de la page',
  parameters: { controls: { include: ['animationState', 'className', 'aria-label'] } },
  render: ({ animationState, className, 'aria-label': label }) => {
    const [loading, setLoading] = useState(false)
    const [phase, setPhase] = useState('hidden')

    return (
      <div className="grid w-96 gap-4">
        <Button type="button" onClick={() => setLoading((value) => !value)}>
          {loading ? 'Terminer' : 'Charger'}
        </Button>

        <LoadingCover.Root
          className={className}
          aria-label={label}
          animationState={animationState}
          loading={loading}
          revealAnimationProps={{
            onRevealComplete: (revealed) => setPhase(revealed ? 'revealed' : 'hidden'),
            onRevealStart: (revealed) => setPhase(revealed ? 'revealing' : 'unrevealing')
          }}
        >
          <section className="p-6">programme de l’athlète</section>
        </LoadingCover.Root>

        <output aria-live="polite">Phase de couverture {phase}</output>
      </div>
    )
  }
} satisfies Story

export const Ex002Playback = {
  args: { className: 'min-h-48' },
  name: 'EX-002 - Commander la lecture et terminer un chargement',
  parameters: { controls: { include: ['className', 'aria-label'] } },
  render: ({ className, 'aria-label': label }) => {
    const [loading, setLoading] = useState(true)
    const [command, setCommand] = useState<'idle' | 'running' | 'paused'>('running')
    const [phase, setPhase] = useState('hidden')
    const [clicks, setClicks] = useState(0)

    return (
      <div className="grid w-[30rem] max-w-full gap-4">
        <div className="flex flex-wrap gap-2">
          <Button type="button" onClick={() => setCommand('idle')}>
            Repos
          </Button>
          <Button type="button" onClick={() => setCommand('running')}>
            Lire
          </Button>
          <Button type="button" onClick={() => setCommand('paused')}>
            Pause
          </Button>
          <Button type="button" onClick={() => setLoading((value) => !value)}>
            {loading ? 'Terminer' : 'Relancer'}
          </Button>
        </div>
        <LoadingCover.Root
          loading={loading}
          animationState={command}
          className={className}
          aria-label={label}
          revealAnimationProps={{
            onRevealComplete: (revealed) => setPhase(revealed ? 'revealed' : 'hidden'),
            onRevealStart: (revealed) => setPhase(revealed ? 'revealing' : 'unrevealing')
          }}
        >
          <button
            type="button"
            className="border p-3"
            onClick={() => setClicks((value) => value + 1)}
          >
            Consulter la séance
          </button>
        </LoadingCover.Root>
        <output>
          Commande {command} · Phase {phase} · {loading ? 'En cours' : 'Prêt'}
        </output>
        <output>Consultations {clicks}</output>
      </div>
    )
  }
} satisfies Story

export const Ex003ConfiguredRevealAnimation = {
  args: { revealAnimationProps: { alignX: 'start', direction: 'top-to-bottom', offsetX: 8 } },
  argTypes: { revealAnimationProps: { control: 'object' } },
  name: 'EX-003 - Changer la direction de la couverture',
  parameters: { controls: { include: ['revealAnimationProps'] } },
  render: ({ revealAnimationProps }) => {
    const [loading, setLoading] = useState(false)
    const [events, setEvents] = useState<string[]>([])

    return (
      <div className="grid w-96 gap-4">
        <Button type="button" onClick={() => setLoading((value) => !value)}>
          Changer le chargement
        </Button>
        <LoadingCover.Root
          loading={loading}
          className="min-h-48 border border-foreground"
          revealAnimationProps={{
            ...revealAnimationProps,
            onRevealChange: (revealed) =>
              setEvents((values) => [...values, revealed ? 'cible visible' : 'cible masquée']),
            onRevealComplete: (revealed) =>
              setEvents((values) => [...values, revealed ? 'entrée terminée' : 'sortie terminée']),
            onRevealStart: (revealed) =>
              setEvents((values) => [
                ...values,
                revealed ? 'début de l’entrée' : 'début de la sortie'
              ])
          }}
        >
          <section className="p-6">contenu à dévoiler</section>
        </LoadingCover.Root>
        <output aria-live="polite">Étapes {events.join(' · ') || 'hidden'}</output>
      </div>
    )
  }
} satisfies Story

export const Ex004ParentWaitsForNestedRoot = {
  name: 'EX-004 - Attendre la disparition du panneau',
  parameters: { controls: { include: ['animationState'] } },
  render: ({ animationState }) => {
    const [pagePhase, setPagePhase] = useState('hidden')
    const [panelPhase, setPanelPhase] = useState('hidden')
    const [pageLoading, setPageLoading] = useState(true)
    const [panelLoading, setPanelLoading] = useState(true)

    return (
      <div className="grid w-[36rem] gap-4">
        <div className="flex gap-2">
          <Button type="button" onClick={() => setPageLoading((value) => !value)}>
            {pageLoading ? 'Terminer la page' : 'Charger la page'}
          </Button>
          <Button type="button" onClick={() => setPanelLoading((value) => !value)}>
            {panelLoading ? 'Terminer le panneau' : 'Charger le panneau'}
          </Button>
        </div>

        <output>
          Page {pagePhase} · Panneau {panelPhase}
        </output>
        <LoadingCover.Cascade>
          <LoadingCover.Root
            aria-label="Chargement de la page"
            loading={pageLoading}
            animationState={animationState}
            revealAnimationProps={{
              onRevealComplete: (shown) => setPagePhase(shown ? 'revealed' : 'hidden'),
              onRevealStart: (shown) => setPagePhase(shown ? 'revealing' : 'unrevealing')
            }}
            className="min-h-72 border border-foreground"
          >
            <main className="p-6">
              <LoadingCover.Root
                aria-label="Chargement du panneau"
                loading={panelLoading}
                revealAnimationProps={{
                  onRevealComplete: (shown) => setPanelPhase(shown ? 'revealed' : 'hidden'),
                  onRevealStart: (shown) => setPanelPhase(shown ? 'revealing' : 'unrevealing')
                }}
                className="min-h-40 border border-foreground"
              >
                <section className="p-4">données du panneau</section>
              </LoadingCover.Root>
            </main>
          </LoadingCover.Root>
        </LoadingCover.Cascade>
      </div>
    )
  }
} satisfies Story

export const Ex005RecursiveAndRemovableCascades = {
  name: 'EX-005 - Ajouter et retirer des membres de la cascade',
  render: () => {
    const [detailsLoading, setDetailsLoading] = useState(true)
    const [pageLoading, setPageLoading] = useState(true)
    const [showDetails, setShowDetails] = useState(true)
    const [summaryLoading, setSummaryLoading] = useState(true)

    return (
      <div className="grid w-[42rem] gap-4">
        <div className="flex flex-wrap gap-2">
          <Button type="button" onClick={() => setPageLoading((value) => !value)}>
            {pageLoading ? 'Terminer la page' : 'Charger la page'}
          </Button>
          <Button type="button" onClick={() => setSummaryLoading((value) => !value)}>
            {summaryLoading ? 'Terminer le résumé' : 'Charger le résumé'}
          </Button>
          <Button type="button" onClick={() => setShowDetails((value) => !value)}>
            {showDetails ? 'Retirer les détails' : 'Ajouter les détails'}
          </Button>
          <Button type="button" onClick={() => setDetailsLoading((value) => !value)}>
            {detailsLoading ? 'Terminer les détails' : 'Charger les détails'}
          </Button>
        </div>

        <LoadingCover.Cascade
          render={(props, state) => (
            <div {...props}>
              <output>Cascade extérieure {state.resolved ? 'resolved' : 'pending'}</output>
              {props.children}
            </div>
          )}
        >
          <LoadingCover.Root loading={pageLoading} className="min-h-72 border border-foreground">
            <LoadingCover.Cascade
              render={(props, state) => (
                <section {...props}>
                  <output>Cascade intérieure {state.resolved ? 'resolved' : 'pending'}</output>
                  {props.children}
                </section>
              )}
            >
              <LoadingCover.Root
                loading={summaryLoading}
                className="min-h-32 border border-foreground"
              >
                <div className="p-4">Résumé</div>
              </LoadingCover.Root>
              {showDetails ? (
                <LoadingCover.Root
                  loading={detailsLoading}
                  className="min-h-32 border border-foreground"
                >
                  <div className="p-4">Détails</div>
                </LoadingCover.Root>
              ) : null}
            </LoadingCover.Cascade>
          </LoadingCover.Root>
        </LoadingCover.Cascade>

        <LoadingCover.Root loading={detailsLoading} className="min-h-20 border border-foreground">
          <div className="p-4">contenu indépendant</div>
        </LoadingCover.Root>
      </div>
    )
  }
} satisfies Story

export const Ex006MixedLocalAndFullscreenPlacement = {
  name: 'EX-006 - Combiner une zone locale et le plein écran',
  render: () => {
    const [dialogLoading, setDialogLoading] = useState(false)
    const [message, setMessage] = useState('idle')
    const [pageLoading, setPageLoading] = useState(false)

    return (
      <div className="grid w-96 gap-4">
        <Button
          type="button"
          onClick={() => {
            setMessage('chargement local')
            setPageLoading(true)

            window.setTimeout(() => {
              setMessage('chargement en plein écran')
              setPageLoading(false)
              setDialogLoading(true)
            }, 400)

            window.setTimeout(() => {
              setMessage('fin demandée en plein écran')
              setDialogLoading(false)
            }, 1200)
          }}
        >
          Lancer la séquence
        </Button>
        <output aria-live="polite">Séquence {message}</output>

        <LoadingCover.Cascade>
          <LoadingCover.Root
            aria-label="Chargement de la page"
            loading={pageLoading}
            className="min-h-64 border border-foreground"
          >
            <main className="p-6">
              <LoadingCover.Root
                aria-label="Chargement de l’éditeur de séance"
                fullscreen
                loading={dialogLoading}
              >
                <section>éditeur de séance</section>
              </LoadingCover.Root>
            </main>
          </LoadingCover.Root>
        </LoadingCover.Cascade>
      </div>
    )
  }
} satisfies Story

export const Ex007StateAwareRenderComposition = {
  name: 'EX-007 - Composer les éléments à partir de leur état',
  parameters: { controls: { include: ['loading', 'fullscreen'] } },
  render: ({ loading, fullscreen }) => {
    const [rootElement, setRootElement] = useState<HTMLElement | null>(null)

    return (
      <div className="grid w-96 gap-2">
        <LoadingCover.Cascade
          render={(props, state) => (
            <section
              {...props}
              data-visible-cascade-state={state.resolved ? 'resolved' : 'pending'}
            >
              <output>Cascade {state.resolved ? 'resolved' : 'pending'}</output>
              {props.children}
            </section>
          )}
        >
          <LoadingCover.Root
            ref={setRootElement}
            loading={loading}
            fullscreen={fullscreen}
            className={(state) => (state.busy ? 'outline-2 outline-foreground' : 'outline-0')}
            render={(props, state) => (
              <article {...props} data-visible-root-state={state.visualState}>
                {props.children}
                <output>Racine {state.visualState}</output>
              </article>
            )}
            style={(state) => ({ borderWidth: state.busy ? 2 : 1, minHeight: 180 })}
          >
            <div className="min-h-40 p-6">contenu composé</div>
          </LoadingCover.Root>
        </LoadingCover.Cascade>
        <output>Élément référencé {rootElement?.tagName ?? 'démonté'}</output>
      </div>
    )
  }
} satisfies Story

export const Ex008ReducedMotionOrdering = {
  name: 'EX-008 - Réduire les animations',
  render: () => {
    const [completions, setCompletions] = useState<string[]>([])
    const [loading, setLoading] = useState(false)
    const [reducedMotion, setReducedMotion] = useState(false)

    useEffect(() => {
      const query = window.matchMedia('(prefers-reduced-motion: reduce)')
      const updatePreference = () => setReducedMotion(query.matches)

      updatePreference()
      query.addEventListener('change', updatePreference)

      return () => query.removeEventListener('change', updatePreference)
    }, [])

    return (
      <div className="grid w-96 gap-4">
        <Button type="button" onClick={() => setLoading((value) => !value)}>
          Changer le chargement
        </Button>
        <LoadingCover.Root
          loading={loading}
          className="min-h-48 border border-foreground"
          revealAnimationProps={{
            onRevealComplete: (revealed) =>
              setCompletions((values) => [...values, revealed ? 'revealed' : 'hidden'])
          }}
        >
          <div className="p-6">contenu avec réduction des animations</div>
        </LoadingCover.Root>
        <output>Réduction des animations {reducedMotion ? 'active' : 'inactive'}</output>
        <output>Cibles atteintes {completions.join(', ') || 'aucune'}</output>
      </div>
    )
  }
} satisfies Story
