import { type Meta, type StoryObj } from '@storybook/react-vite'
import { AtSign, Search, User } from 'lucide-react'
import { useLayoutEffect, useRef, useState, type ReactElement, type ReactNode } from 'react'

import {
  Autocomplete,
  Avatar,
  BottomSheet,
  Button,
  Card,
  CardPicker,
  Field,
  Heading,
  Hint,
  LoadingCover,
  Rails,
  ScrollArea,
  Stack,
  Tabs,
  Text,
  Tiles,
  type StackProps,
  type TilesLayout
} from '../..'

interface StackStoryArgs extends StackProps {
  avecAide?: boolean
}

const APPLICATION_PARAMETERS = { controls: { include: ['dir', 'spacing'] } } as const

const ATHLETES = [
  'Amir Petit',
  'Camille Brun',
  'Clara Martin',
  'Émile Roy',
  'Inès Blanc',
  'Lina Morel',
  'Maya Laurent',
  'Noé Colin'
] as const

const CREATION_MODES = [
  { hint: 'Ajoutez les exercices un à un.', name: 'Séance libre' },
  { hint: 'Adaptez une séance déjà préparée.', name: 'Modèle' }
] as const

const DASHBOARD_LAYOUT = {
  base: [['duree'], ['seances']],
  sm: [['duree', 'seances']]
} as const satisfies TilesLayout<'duree' | 'seances'>

const STEPS = [
  {
    exercises: [
      { dose: '5 minutes', name: 'Marche rapide' },
      { dose: '2 fois 20 secondes', name: 'Montées de genoux' }
    ],
    name: 'Échauffement'
  },
  {
    exercises: [
      { dose: '8 répétitions par côté', name: 'Fentes' },
      { dose: '3 fois 30 secondes', name: 'Gainage' }
    ],
    name: 'Renforcement'
  }
] as const

const meta = {
  args: { dir: 'ltr', orientation: 'vertical', spacing: 'auto' },
  argTypes: {
    children: { control: false },
    dir: { control: 'inline-radio', options: ['ltr', 'rtl'] },
    orientation: { control: 'inline-radio', options: ['vertical', 'horizontal'] },
    profile: { control: false },
    spacing: { control: 'inline-radio', options: ['auto', 16, 0] }
  },
  component: Stack,
  title: 'Components/Stack'
} satisfies Meta<StackStoryArgs>

export default meta

type Story = StoryObj<StackStoryArgs>

function StoryFrame({ children, fluid }: { children: ReactNode; fluid?: boolean }): ReactElement {
  const frame = useRef<HTMLDivElement>(null)
  const [measurements, setMeasurements] = useState<string[]>([])

  useLayoutEffect(() => {
    const stacks = frame.current?.querySelectorAll<HTMLElement>('[data-measure]')
    if (!stacks) {
      return
    }

    const observer = new ResizeObserver(() => {
      setMeasurements(
        Array.from(stacks, (stack) => {
          const { direction, flexDirection } = getComputedStyle(stack)
          const boxes = Array.from(stack.children, (box) => box.getBoundingClientRect())
          const gaps = boxes.flatMap((next, index) => {
            const previous = boxes[index - 1]
            if (!previous) {
              return []
            }
            const distance =
              flexDirection === 'column'
                ? next.top - previous.bottom
                : direction === 'rtl'
                  ? previous.left - next.right
                  : next.left - previous.right

            return `${Number(distance.toFixed(2))} px`
          })
          return `${stack.dataset.measure} · ${gaps.join(' / ')}`
        })
      )
    })
    stacks.forEach((stack) => observer.observe(stack))
    return () => observer.disconnect()
  }, [children])

  return (
    <div
      ref={frame}
      className={
        fluid
          ? 'grid w-full gap-5 text-foreground'
          : 'grid w-[min(42rem,90vw)] gap-5 text-foreground'
      }
    >
      {children}
      <output className="grid gap-1 border-t border-foreground/30 pt-3 font-mono text-xs">
        {measurements.map((measurement) => (
          <span key={measurement}>{measurement}</span>
        ))}
      </output>
    </div>
  )
}

function TitreLocal(): ReactElement {
  return <Heading render={<h2 />}>À suivre</Heading>
}

export const Ex001Exercices = {
  name: 'EX-001 - Un titre et deux cartes',
  render: (args) => (
    <StoryFrame>
      <Stack {...args} data-measure="Exercices">
        <Heading render={<h2 />}>Renforcement</Heading>
        {['Fentes', 'Squats'].map((nom) => (
          <Card.Root key={nom}>
            <Card.Surface>
              <Card.Header>
                <Card.Title>{nom}</Card.Title>
                <Card.Description>3 séries de 8 répétitions</Card.Description>
              </Card.Header>
            </Card.Surface>
          </Card.Root>
        ))}
      </Stack>
    </StoryFrame>
  )
} satisfies Story

export const Ex002Consignes = {
  name: 'EX-002 - Lire les écarts dans les deux sens',
  render: (args) => (
    <StoryFrame>
      <Stack {...args} data-measure="Consignes">
        <>
          <Heading render={<h2 />} size="xl">
            Effort
          </Heading>
          <Text render={<p />}>Gardez une allure régulière.</Text>
        </>
        <Text size="sm">Ralentissez si vous ne pouvez plus prononcer une phrase entière.</Text>
        <Heading render={<h2 />} size="lg">
          Récupération
        </Heading>
      </Stack>
    </StoryFrame>
  )
} satisfies Story

export const Ex003Coordonnees = {
  args: { avecAide: true },
  argTypes: { avecAide: { control: 'boolean' } },
  name: 'EX-003 - Un formulaire avec une aide et des actions',
  render: ({ avecAide, ...args }) => {
    const [submissions, setSubmissions] = useState(0)
    return (
      <StoryFrame>
        <form
          onSubmit={(event) => {
            event.preventDefault()
            setSubmissions((count) => count + 1)
          }}
        >
          <Stack {...args} data-measure="Coordonnées">
            <Heading render={<h2 />}>Coordonnées</Heading>
            <Stack profile="description">
              <Text>Ces informations figurent sur votre profil.</Text>
            </Stack>
            <Field.Root name="email" required validationMode="onBlur">
              <Field.Label>Adresse électronique</Field.Label>
              <Field.Control type="email" addOn={<AtSign aria-hidden />} />
              {avecAide && (
                <Field.Description
                  waitingKey="adresse"
                  waitingContent="Utilisez votre adresse habituelle."
                />
              )}
            </Field.Root>
            <Field.Root name="nom">
              <Field.Label>Nom</Field.Label>
              <Field.Control addOn={<User aria-hidden />} />
            </Field.Root>
            <Button type="submit">Enregistrer</Button>
          </Stack>
        </form>
        <output className="text-sm">Envois simulés · {submissions}</output>
      </StoryFrame>
    )
  }
} satisfies Story

export const Ex004Seance = {
  args: { profile: 'section' },
  argTypes: {
    profile: {
      control: 'select',
      name: 'Profil des deux groupes',
      options: ['neutral', 'heading', 'description', 'paragraph', 'field', 'actions', 'section']
    }
  },
  name: 'EX-004 - Des sections avec des rythmes intérieurs distincts',
  render: ({ profile, ...args }) => (
    <StoryFrame>
      <Stack {...args} data-measure="Entre les sections">
        <Stack profile={profile} data-measure="Mobilité">
          <Heading render={<h2 />}>Mobilité</Heading>
          <Text>5 minutes</Text>
        </Stack>
        <Stack profile={profile} data-measure="Marche" spacing={0}>
          <Heading render={<h2 />}>Marche</Heading>
          <Text>10 minutes</Text>
        </Stack>
      </Stack>
    </StoryFrame>
  )
} satisfies Story

export const Ex005Duree = {
  name: 'EX-005 - Retirer une consigne en gardant la saisie',
  render: (args) => {
    const [visible, afficher] = useState(true)
    return (
      <StoryFrame>
        <Button type="button" onClick={() => afficher(!visible)}>
          {visible ? 'Masquer la consigne' : 'Afficher la consigne'}
        </Button>
        <Stack {...args} data-measure="Durée">
          <Heading key="titre" render={<h2 />}>
            Durée
          </Heading>
          {visible && <Text key="aide">Indiquez le nombre de minutes.</Text>}
          <input
            key="duree"
            className="border border-foreground/30 bg-background px-3 py-2"
            aria-label="Durée en minutes"
            type="number"
          />
        </Stack>
      </StoryFrame>
    )
  }
} satisfies Story

export const Ex006Compteur = {
  name: 'EX-006 - Combiner des blocs ordinaires et des composants connus',
  render: (args) => (
    <StoryFrame>
      <Stack {...args} data-measure="Compteur">
        {'Séries terminées'}
        {0}
        <TitreLocal />
        <Stack data-measure="Suite">
          <Text>Prochaine série</Text>
          <Text>8 répétitions</Text>
        </Stack>
      </Stack>
    </StoryFrame>
  )
} satisfies Story

export const Ex007FicheAthlete = {
  name: 'EX-007 - Consulter une fiche d’athlète',
  parameters: APPLICATION_PARAMETERS,
  render: ({ dir, spacing }) => (
    <StoryFrame>
      <Stack dir={dir} spacing={spacing} data-measure="Fiche">
        <Stack orientation="horizontal" className="items-center" data-measure="Identité">
          <Avatar.Root size="xl">
            <Avatar.Fallback>ML</Avatar.Fallback>
          </Avatar.Root>
          <Stack data-measure="Nom et discipline">
            <Heading render={<h2 />}>Maya Laurent</Heading>
            <Text tone="muted">Course à pied</Text>
          </Stack>
        </Stack>
        <Tabs.Root defaultValue="resume" dir={dir === 'rtl' ? 'rtl' : 'ltr'}>
          <Tabs.List aria-label="Fiche de Maya Laurent">
            <Tabs.Tab value="resume">Résumé</Tabs.Tab>
            <Tabs.Tab value="historique">Historique</Tabs.Tab>
            <Tabs.Indicator />
          </Tabs.List>
          <div className="relative grid min-h-32 w-full grid-cols-1 overflow-hidden">
            <Tabs.Panel value="resume">
              <Stack className="py-4">
                <Heading render={<h3 />}>Cette semaine</Heading>
                <Text>2 séances terminées sur 3</Text>
              </Stack>
            </Tabs.Panel>
            <Tabs.Panel value="historique">
              <Stack className="py-4">
                <Text>Mercredi · Fractionné · 35 min</Text>
                <Text>Lundi · Endurance · 50 min</Text>
              </Stack>
            </Tabs.Panel>
          </div>
        </Tabs.Root>
      </Stack>
    </StoryFrame>
  )
} satisfies Story

export const Ex008Annuaire = {
  name: 'EX-008 - Rechercher une personne dans un annuaire',
  parameters: APPLICATION_PARAMETERS,
  render: ({ dir, spacing }) => {
    const [query, setQuery] = useState('')
    const results = ATHLETES.filter((name) => name.toLowerCase().includes(query.toLowerCase()))

    return (
      <StoryFrame>
        <Stack dir={dir} spacing={spacing} data-measure="Annuaire">
          <Heading render={<h2 />}>Annuaire</Heading>
          <Autocomplete.Root items={ATHLETES} value={query} onValueChange={setQuery}>
            <Autocomplete.InputGroup>
              <Autocomplete.AddOn>
                <Search aria-hidden />
              </Autocomplete.AddOn>
              <Autocomplete.Input aria-label="Rechercher par nom" placeholder="Nom ou prénom" />
              <Autocomplete.Clear aria-label="Effacer la recherche" />
              <Autocomplete.Trigger aria-label="Afficher les suggestions">
                <Autocomplete.Icon />
              </Autocomplete.Trigger>
            </Autocomplete.InputGroup>
            <Autocomplete.Portal>
              <Autocomplete.Positioner>
                <Autocomplete.Popup dir={dir}>
                  <Autocomplete.Empty>Aucune suggestion</Autocomplete.Empty>
                  <Autocomplete.List>
                    {(name: string) => (
                      <Autocomplete.Item key={name} value={name}>
                        {name}
                      </Autocomplete.Item>
                    )}
                  </Autocomplete.List>
                </Autocomplete.Popup>
              </Autocomplete.Positioner>
            </Autocomplete.Portal>
          </Autocomplete.Root>
          {results.length ? (
            <ScrollArea className="h-40 border border-foreground">
              <Stack className="p-3" role="group" aria-label="Résultats">
                {results.map((name) => (
                  <Text key={name}>{name}</Text>
                ))}
              </Stack>
            </ScrollArea>
          ) : (
            <Hint
              hints={[]}
              waitingKey="vide"
              waitingContent="Aucun résultat. Essayez un autre nom."
            />
          )}
        </Stack>
      </StoryFrame>
    )
  }
} satisfies Story

export const Ex009NouvelleSeance = {
  name: 'EX-009 - Choisir comment créer une séance',
  parameters: APPLICATION_PARAMETERS,
  render: ({ dir, spacing }) => {
    const [selection, setSelection] = useState<string | null>(null)
    const [confirmation, setConfirmation] = useState<string | null>(null)

    function selectMode(name: string | null) {
      setSelection(name)
      setConfirmation(null)
    }

    return (
      <StoryFrame>
        <Stack dir={dir} spacing={spacing} data-measure="Nouvelle séance">
          <Heading render={<h2 />}>Nouvelle séance</Heading>
          <CardPicker.Root<string> value={selection} onValueChange={selectMode}>
            <CardPicker.Group aria-label="Mode de création">
              {CREATION_MODES.map(({ name, hint }) => (
                <CardPicker.Card
                  key={name}
                  value={name}
                  hint={{ content: hint }}
                  selectorProps={{ 'aria-label': name }}
                >
                  <Card.Surface>
                    <Card.Header>
                      <Card.Title>{name}</Card.Title>
                    </Card.Header>
                  </Card.Surface>
                </CardPicker.Card>
              ))}
            </CardPicker.Group>
            <CardPicker.Hint waitingContent="Choisissez un mode de création." />
          </CardPicker.Root>
          <Stack orientation="horizontal" profile="actions" data-measure="Actions">
            <Button type="button" variant="ghost" onClick={() => selectMode(null)}>
              Annuler
            </Button>
            <Button type="button" disabled={!selection} onClick={() => setConfirmation(selection)}>
              Continuer
            </Button>
          </Stack>
          {confirmation && <Text render={<output />}>Mode retenu · {confirmation}</Text>}
        </Stack>
      </StoryFrame>
    )
  }
} satisfies Story

export const Ex010Preferences = {
  name: 'EX-010 - Modifier ses préférences dans un panneau',
  parameters: { ...APPLICATION_PARAMETERS, layout: 'fullscreen' },
  render: ({ dir, spacing }) => {
    const [name, setName] = useState('Maya')
    const [draft, setDraft] = useState(name)

    return (
      <BottomSheet.Surface className="h-dvh">
        <main className="mx-auto max-w-lg p-6">
          <StoryFrame fluid>
            <Stack dir={dir} spacing={spacing} data-measure="Préférences">
              <Heading render={<h2 />}>Préférences</Heading>
              <Text>Nom affiché · {name}</Text>
              <BottomSheet.Root
                onOpenChange={(open) => {
                  if (open) setDraft(name)
                }}
              >
                <BottomSheet.Trigger render={<Button />}>Modifier</BottomSheet.Trigger>
                <BottomSheet.Portal>
                  <BottomSheet.Backdrop />
                  <BottomSheet.Viewport>
                    <BottomSheet.Popup>
                      <BottomSheet.Content>
                        <StoryFrame fluid>
                          <Stack dir={dir} data-measure="Panneau">
                            <BottomSheet.Title>Modifier le profil</BottomSheet.Title>
                            <BottomSheet.Description>
                              Ce nom apparaît sur votre fiche.
                            </BottomSheet.Description>
                            <Field.Root name="nom">
                              <Field.Label>Nom affiché</Field.Label>
                              <Field.Control
                                addOn={<User aria-hidden />}
                                value={draft}
                                onValueChange={setDraft}
                              />
                            </Field.Root>
                            <Stack
                              orientation="horizontal"
                              profile="actions"
                              data-measure="Actions"
                            >
                              <BottomSheet.Close render={<Button variant="ghost" />}>
                                Annuler
                              </BottomSheet.Close>
                              <BottomSheet.Close render={<Button />} onClick={() => setName(draft)}>
                                Enregistrer
                              </BottomSheet.Close>
                            </Stack>
                          </Stack>
                        </StoryFrame>
                      </BottomSheet.Content>
                    </BottomSheet.Popup>
                  </BottomSheet.Viewport>
                </BottomSheet.Portal>
              </BottomSheet.Root>
            </Stack>
          </StoryFrame>
        </main>
      </BottomSheet.Surface>
    )
  }
} satisfies Story

export const Ex011Bilan = {
  name: 'EX-011 - Actualiser un tableau de bord adaptatif',
  parameters: APPLICATION_PARAMETERS,
  render: ({ dir, spacing }) => {
    const [loading, setLoading] = useState(false)
    const [compact, setCompact] = useState(false)

    return (
      <StoryFrame>
        <Stack dir={dir} spacing={spacing} data-measure="Bilan">
          <Heading render={<h2 />}>Bilan de la semaine</Heading>
          <Button type="button" variant="ghost" onClick={() => setCompact(!compact)}>
            {compact ? 'Élargir' : 'Réduire'}
          </Button>
          <LoadingCover.Root
            loading={loading}
            className={compact ? 'h-72 w-80 max-w-full' : 'h-72 w-full'}
          >
            <Tiles.Root layout={DASHBOARD_LAYOUT} className="h-72 w-full">
              <Tiles.Tile area="duree" className="p-4">
                <Stack data-measure="Durée">
                  <Heading render={<h3 />}>Temps cumulé</Heading>
                  <Text>1 h 25 min</Text>
                </Stack>
              </Tiles.Tile>
              <Tiles.Tile area="seances" className="p-4">
                <Stack data-measure="Séances">
                  <Heading render={<h3 />}>Séances terminées</Heading>
                  <Text>2 sur 3</Text>
                </Stack>
              </Tiles.Tile>
            </Tiles.Root>
          </LoadingCover.Root>
          <Button type="button" onClick={() => setLoading(!loading)}>
            {loading ? 'Terminer le chargement' : 'Actualiser'}
          </Button>
        </Stack>
      </StoryFrame>
    )
  }
} satisfies Story

export const Ex012Programme = {
  args: { spacing: 24 },
  argTypes: {
    spacing: {
      control: 'inline-radio',
      description: 'Entre les exercices',
      options: [24, 16, 0, 'auto']
    }
  },
  name: 'EX-012 - Parcourir un programme par étapes',
  parameters: { controls: { include: ['spacing'] } },
  render: ({ spacing }) => (
    <Stack className="w-[min(42rem,90vw)]">
      <Heading render={<h2 />}>Séance du jour</Heading>
      <div className="h-100">
        <Rails.Root orientation="horizontal" defaultValue={['Échauffement']}>
          <Rails.List>
            {STEPS.map((step) => (
              <Rails.Item key={step.name} value={step.name}>
                <Rails.Header>
                  <Rails.Rail>{step.name}</Rails.Rail>
                </Rails.Header>
                <Rails.Panel>
                  <StoryFrame fluid>
                    <Stack spacing={spacing} className="p-4" data-measure={step.name}>
                      {step.exercises.map(({ name, dose }) => (
                        <Stack key={name} data-measure={name}>
                          <Heading render={<h3 />}>{name}</Heading>
                          <Text>{dose}</Text>
                        </Stack>
                      ))}
                    </Stack>
                  </StoryFrame>
                </Rails.Panel>
              </Rails.Item>
            ))}
          </Rails.List>
        </Rails.Root>
      </div>
    </Stack>
  )
} satisfies Story
