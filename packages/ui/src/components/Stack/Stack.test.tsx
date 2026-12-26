import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { AtSign, Search, User } from 'lucide-react'
import { createRef, Fragment, useState } from 'react'
import { createPortal } from 'react-dom'
import { describe, expect, it, vi } from 'vitest'

import {
  Autocomplete,
  Avatar,
  BottomSheet,
  Button,
  Card,
  CardPicker,
  CardRoot,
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
  type TilesLayout
} from '../..'

describe('Stack', () => {
  it('UC-001 - forwards native attributes, events and the ref to the layout div', () => {
    const ref = createRef<HTMLDivElement>()
    const onClick = vi.fn()

    render(
      <Stack
        ref={ref}
        id="seance"
        dir="rtl"
        className="programme"
        style={{ maxWidth: 480 }}
        onClick={onClick}
      >
        <button type="button">Commencer</button>
      </Stack>
    )

    const button = screen.getByRole('button', { name: 'Commencer' })
    const root = ref.current
    expect(root).toBeInstanceOf(HTMLDivElement)
    expect(root).toHaveAttribute('id', 'seance')
    expect(root).toHaveAttribute('dir', 'rtl')
    expect(root).toHaveClass('programme')
    expect(root).toHaveStyle({ maxWidth: '480px' })
    expect(root?.children).toHaveLength(1)
    expect(button.parentElement?.parentElement).toBe(root)
    for (const element of [root, button.parentElement]) {
      expect(element).toHaveRole('generic')
      expect(element).toHaveProperty('tabIndex', -1)
    }

    fireEvent.click(button)
    expect(onClick).toHaveBeenCalledOnce()
  })

  it('UC-001 / UC-010 - renders no layout boxes in an empty stack', () => {
    const { rerender } = render(<Stack role="group" aria-label="Programme" />)
    const group = screen.getByRole('group', { name: 'Programme' })
    expect(group).toBeEmptyDOMElement()

    rerender(
      <Stack role="group" aria-label="Programme">
        {null}
        {undefined}
        {false}
        {true}
      </Stack>
    )
    expect(group).toBeEmptyDOMElement()
  })

  it.each([
    ['vertical', 'ltr', 'auto'],
    ['horizontal', 'ltr', 'auto'],
    ['horizontal', 'rtl', 'auto'],
    ['vertical', 'ltr', 16],
    ['horizontal', 'rtl', 0]
  ] as const)(
    'UC-002 / UC-003 / UC-004 / UC-005 / UC-007 / EX-001 - keeps each card together in reading order (%s, %s, %s)',
    (orientation, dir, spacing) => {
      render(
        <Stack
          role="group"
          aria-label="Exercices"
          orientation={orientation}
          spacing={spacing}
          dir={dir}
        >
          <Heading render={<h2 />}>Renforcement</Heading>
          {['Fentes', 'Squats'].map((name, index) => {
            const Root = index === 0 ? Card.Root : CardRoot
            return (
              <Root key={name}>
                <Card.Surface>
                  <Card.Header>
                    <Card.Title>{name}</Card.Title>
                    <Card.Description>3 séries de 8 répétitions</Card.Description>
                  </Card.Header>
                </Card.Surface>
              </Root>
            )
          })}
        </Stack>
      )

      const group = screen.getByRole('group', { name: 'Exercices' })
      expect(group).toHaveAttribute('dir', dir)
      expect(group.children).toHaveLength(3)
      expect(group.children[0]).toContainElement(
        screen.getByRole('heading', { level: 2, name: 'Renforcement' })
      )
      expect(group.children[1]).toHaveTextContent('Fentes')
      expect(group.children[2]).toHaveTextContent('Squats')
      for (const card of [group.children[1], group.children[2]]) {
        expect(card).toHaveTextContent('3 séries de 8 répétitions')
      }
    }
  )

  it.each(['vertical', 'horizontal'] as const)(
    'UC-002 / UC-003 / UC-006 / UC-007 / EX-002 - preserves the individual neighbors across nested arrays and fragments (%s)',
    (orientation) => {
      render(
        <Stack role="group" aria-label="Consignes" orientation={orientation}>
          <>
            <Heading render={<h2 />} size="xl">
              Effort
            </Heading>
            {[
              [
                <Text key="allure" render={<p />}>
                  Gardez une allure régulière.
                </Text>
              ]
            ]}
          </>
          <Text size="sm">Ralentissez si vous ne pouvez plus prononcer une phrase entière.</Text>
          <Heading render={<h2 />} size="lg">
            Récupération
          </Heading>
        </Stack>
      )

      const group = screen.getByRole('group', { name: 'Consignes' })
      const children = [
        screen.getByRole('heading', { level: 2, name: 'Effort' }),
        screen.getByRole('paragraph'),
        screen.getByText('Ralentissez si vous ne pouvez plus prononcer une phrase entière.'),
        screen.getByRole('heading', { level: 2, name: 'Récupération' })
      ]
      expect(children[1]).toHaveTextContent('Gardez une allure régulière.')
      expect(Array.from(group.children)).toEqual(children.map((child) => child.parentElement))
    }
  )

  it('UC-002 - counts multiple local surfaces of one Autocomplete as a single block and leaves its portal outside', async () => {
    render(
      <Stack role="group" aria-label="Recherche">
        <Autocomplete.Root items={[{ text: 'Fentes' }]} open inline>
          <Autocomplete.Input aria-label="Exercice" />
          <Autocomplete.List />
          {createPortal(<p>Aide à la recherche</p>, document.body)}
        </Autocomplete.Root>
        <Button>Valider</Button>
      </Stack>
    )

    const group = screen.getByRole('group', { name: 'Recherche' })
    const option = await screen.findByRole('option', { name: 'Fentes' })
    expect(group.children).toHaveLength(2)
    expect(group.children[0]).toContainElement(screen.getByRole('combobox', { name: 'Exercice' }))
    expect(group.children[0]).toContainElement(option)
    expect(group.children[1]).toContainElement(screen.getByRole('button', { name: 'Valider' }))
    expect(group).not.toContainElement(screen.getByText('Aide à la recherche'))
  })

  it('UC-007 / UC-011 - preserves input state across reordering keyed fragments with locally repeated keys', () => {
    function Repetitions({ names }: { names: string[] }) {
      return (
        <Stack role="group" aria-label="Répétitions">
          {names.map((name) => (
            <Fragment key={name}>
              <Heading key="titre" render={<h2 />}>
                {name}
              </Heading>
              <input key="nombre" aria-label={name} type="number" />
            </Fragment>
          ))}
        </Stack>
      )
    }

    const { rerender } = render(<Repetitions names={['Fentes', 'Squats']} />)
    const input = screen.getByRole('spinbutton', { name: 'Squats' })
    fireEvent.change(input, { target: { value: '8' } })

    rerender(<Repetitions names={['Squats', 'Fentes']} />)
    const group = screen.getByRole('group', { name: 'Répétitions' })
    expect(group.children).toHaveLength(4)
    expect(group.children[0]).toHaveTextContent('Squats')
    expect(group.children[1]).toContainElement(input)
    expect(input).toHaveValue(8)
    expect(screen.getByRole('spinbutton', { name: 'Fentes' })).toHaveValue(null)
  })

  it('UC-002 / UC-003 / UC-008 / UC-009 / EX-003 - keeps changing help inside the first field ahead of the second field and submit button', async () => {
    function Coordonnees({ avecAide }: { avecAide: boolean }) {
      return (
        <form onSubmit={(event) => event.preventDefault()}>
          <Stack role="group" aria-label="Profil">
            <Heading render={<h2 />}>Coordonnées</Heading>
            <Stack profile="description">
              <Text>Ces informations figurent sur votre profil.</Text>
            </Stack>
            <Field.Root name="email" required>
              <Field.Label>Adresse électronique</Field.Label>
              <Field.Control type="email" addOn={<AtSign />} />
              {avecAide && (
                <Field.Description
                  waitingKey="adresse"
                  waitingContent="Utilisez votre adresse habituelle."
                />
              )}
            </Field.Root>
            <Field.Root name="nom">
              <Field.Label>Nom</Field.Label>
              <Field.Control addOn={<User />} />
            </Field.Root>
            <Button type="submit">Enregistrer</Button>
          </Stack>
        </form>
      )
    }

    const { rerender } = render(<Coordonnees avecAide={false} />)
    const group = screen.getByRole('group', { name: 'Profil' })
    expect(group.children).toHaveLength(5)
    expect(group.children[1]).toHaveTextContent('Ces informations figurent sur votre profil.')
    expect(screen.queryByText('Utilisez votre adresse habituelle.')).toBeNull()

    rerender(<Coordonnees avecAide />)
    const help = await screen.findByText('Utilisez votre adresse habituelle.')
    expect(group.children).toHaveLength(5)
    expect(group.children[2]).toContainElement(help)
    expect(group.children[2]).toContainElement(
      screen.getByRole('textbox', { name: 'Adresse électronique' })
    )
    expect(group.children[3]).toContainElement(screen.getByRole('textbox', { name: 'Nom' }))
    expect(group.children[4]).toContainElement(screen.getByRole('button', { name: 'Enregistrer' }))
  })

  it('UC-005 / UC-009 / EX-004 - keeps each section as one direct block when changing the outer spacing', () => {
    const sections = (
      <>
        <Stack profile="section" role="group" aria-label="Mobilité">
          <Heading render={<h2 />}>Mobilité</Heading>
          <Text>5 minutes</Text>
        </Stack>
        <Stack profile="section" spacing={0} role="group" aria-label="Marche">
          <Heading render={<h2 />}>Marche</Heading>
          <Text>10 minutes</Text>
        </Stack>
      </>
    )

    const { rerender } = render(
      <Stack role="group" aria-label="Séance">
        {sections}
      </Stack>
    )
    for (const spacing of ['auto', 16] as const) {
      rerender(
        <Stack role="group" aria-label="Séance" spacing={spacing}>
          {sections}
        </Stack>
      )
      const session = screen.getByRole('group', { name: 'Séance' })
      const mobility = screen.getByRole('group', { name: 'Mobilité' })
      const walk = screen.getByRole('group', { name: 'Marche' })
      expect(Array.from(session.children)).toEqual([mobility.parentElement, walk.parentElement])
      expect(mobility.children).toHaveLength(2)
      expect(mobility.children[1]).toHaveTextContent('5 minutes')
      expect(walk.children).toHaveLength(2)
      expect(walk.children[1]).toHaveTextContent('10 minutes')
    }
  })

  it('UC-001 / UC-006 / UC-010 / UC-011 / EX-005 - preserves the keyed input, ref and handlers through removal and reinsertion', () => {
    const ref = createRef<HTMLInputElement>()
    const onChange = vi.fn()

    function Duree() {
      const [visible, afficher] = useState(true)
      return (
        <>
          <Button type="button" onClick={() => afficher(!visible)}>
            {visible ? 'Masquer la consigne' : 'Afficher la consigne'}
          </Button>
          <Stack role="group" aria-label="Saisie">
            <Heading key="titre" render={<h2 />}>
              Durée
            </Heading>
            {visible && <Text key="aide">Indiquez le nombre de minutes.</Text>}
            <input
              key="duree"
              ref={ref}
              aria-label="Durée en minutes"
              type="number"
              onChange={onChange}
            />
          </Stack>
        </>
      )
    }

    render(<Duree />)
    const group = screen.getByRole('group', { name: 'Saisie' })
    const input = screen.getByRole('spinbutton', { name: 'Durée en minutes' })
    expect(ref.current).toBe(input)
    expect(group.children).toHaveLength(3)
    fireEvent.change(input, { target: { value: '12' } })

    fireEvent.click(screen.getByRole('button', { name: 'Masquer la consigne' }))
    expect(group.children).toHaveLength(2)
    expect(group.children[0]).toHaveTextContent('Durée')
    expect(group.children[1]).toContainElement(input)
    expect(ref.current).toBe(input)
    expect(input).toHaveValue(12)
    fireEvent.change(input, { target: { value: '15' } })

    fireEvent.click(screen.getByRole('button', { name: 'Afficher la consigne' }))
    expect(group.children).toHaveLength(3)
    expect(group.children[1]).toHaveTextContent('Indiquez le nombre de minutes.')
    expect(group.children[2]).toContainElement(input)
    expect(ref.current).toBe(input)
    expect(input).toHaveValue(15)
    expect(onChange).toHaveBeenCalledTimes(2)
  })

  it('UC-002 / UC-009 / UC-010 / EX-006 - gives raw text, zero, a local component and a nested stack one box each', () => {
    function TitreLocal() {
      return <Heading render={<h2 />}>À suivre</Heading>
    }

    render(
      <Stack role="group" aria-label="Compteur">
        {'Séries terminées'}
        {null}
        {0}
        {false}
        <TitreLocal />
        {undefined}
        {true}
        <Stack role="group" aria-label="Suite">
          <Text>Prochaine série</Text>
          <Text>8 répétitions</Text>
        </Stack>
      </Stack>
    )

    const counter = screen.getByRole('group', { name: 'Compteur' })
    const next = within(counter).getByRole('group', { name: 'Suite' })
    expect(counter.children).toHaveLength(4)
    expect(counter.children[0]).toHaveTextContent(/^Séries terminées$/)
    expect(counter.children[1]).toHaveTextContent(/^0$/)
    expect(counter.children[2]).toContainElement(screen.getByRole('heading', { name: 'À suivre' }))
    expect(counter.children[3]).toContainElement(next)
    expect(next.children).toHaveLength(2)
    expect(next.children[0]).toHaveTextContent('Prochaine série')
    expect(next.children[1]).toHaveTextContent('8 répétitions')
  })

  it('UC-012 / EX-007 - keeps the identity row together while switching between summary and history', async () => {
    render(
      <Stack role="group" aria-label="Fiche">
        <Stack orientation="horizontal" role="group" aria-label="Identité">
          <Avatar.Root size="xl">
            <Avatar.Fallback>ML</Avatar.Fallback>
          </Avatar.Root>
          <Stack role="group" aria-label="Athlète">
            <Heading render={<h2 />}>Maya Laurent</Heading>
            <Text tone="muted">Course à pied</Text>
          </Stack>
        </Stack>
        <Tabs.Root defaultValue="resume">
          <Tabs.List>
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
    )

    const profile = screen.getByRole('group', { name: 'Fiche' })
    const identity = screen.getByRole('group', { name: 'Identité' })
    const athlete = screen.getByRole('group', { name: 'Athlète' })
    expect(profile.children).toHaveLength(2)
    expect(profile.children[0]).toContainElement(identity)
    expect(profile.children[1]).toContainElement(screen.getByRole('tablist'))
    expect(identity.children[0]).toHaveTextContent('ML')
    expect(identity.children[1]).toContainElement(athlete)
    expect(athlete.children[0]).toContainElement(
      screen.getByRole('heading', { name: 'Maya Laurent' })
    )
    expect(athlete.children[1]).toHaveTextContent('Course à pied')
    expect(screen.getByRole('tabpanel', { name: 'Résumé' })).toHaveTextContent(
      '2 séances terminées sur 3'
    )

    fireEvent.click(screen.getByRole('tab', { name: 'Historique' }))
    const history = await screen.findByRole('tabpanel', { name: 'Historique' })
    expect(history).toHaveTextContent('Mercredi · Fractionné · 35 min')
    expect(history).toHaveTextContent('Lundi · Endurance · 50 min')
    expect(profile.children[0]).toContainElement(identity)
    fireEvent.click(screen.getByRole('tab', { name: 'Résumé' }))
    expect(await screen.findByRole('tabpanel', { name: 'Résumé' })).toHaveTextContent(
      '2 séances terminées sur 3'
    )
  })

  it('UC-013 / EX-008 - keeps suggestions outside the directory and replaces only the results block when empty', async () => {
    const noms = [
      'Amir Petit',
      'Camille Brun',
      'Clara Martin',
      'Émile Roy',
      'Inès Blanc',
      'Lina Morel',
      'Maya Laurent',
      'Noé Colin'
    ]

    function Annuaire() {
      const [recherche, saisir] = useState('')
      const resultats = noms.filter((nom) => nom.toLowerCase().includes(recherche.toLowerCase()))

      return (
        <Stack role="group" aria-label="Annuaire">
          <Heading render={<h2 />}>Annuaire</Heading>
          <Autocomplete.Root items={noms} value={recherche} onValueChange={saisir}>
            <Autocomplete.InputGroup>
              <Autocomplete.AddOn>
                <Search />
              </Autocomplete.AddOn>
              <Autocomplete.Input aria-label="Rechercher par nom" placeholder="Nom ou prénom" />
              <Autocomplete.Clear aria-label="Effacer la recherche" />
              <Autocomplete.Trigger aria-label="Afficher les suggestions">
                <Autocomplete.Icon />
              </Autocomplete.Trigger>
            </Autocomplete.InputGroup>
            <Autocomplete.Portal>
              <Autocomplete.Positioner>
                <Autocomplete.Popup>
                  <Autocomplete.Empty>Aucune suggestion</Autocomplete.Empty>
                  <Autocomplete.List>
                    {(nom: string) => (
                      <Autocomplete.Item key={nom} value={nom}>
                        {nom}
                      </Autocomplete.Item>
                    )}
                  </Autocomplete.List>
                </Autocomplete.Popup>
              </Autocomplete.Positioner>
            </Autocomplete.Portal>
          </Autocomplete.Root>
          {resultats.length ? (
            <ScrollArea className="h-40 border border-foreground">
              <Stack role="group" aria-label="Résultats">
                {resultats.map((nom) => (
                  <Text key={nom}>{nom}</Text>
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
      )
    }

    render(<Annuaire />)
    const directory = screen.getByRole('group', { name: 'Annuaire' })
    const input = screen.getByRole('combobox', { name: 'Rechercher par nom' })
    const results = screen.getByRole('group', { name: 'Résultats' })
    expect(results.children).toHaveLength(noms.length)
    fireEvent.click(screen.getByRole('button', { name: 'Afficher les suggestions' }))
    expect(directory).not.toContainElement(await screen.findByRole('listbox'))
    expect(directory.children).toHaveLength(3)
    expect(directory.children[1]).toContainElement(input)

    fireEvent.change(input, { target: { value: 'Maya' } })
    expect(directory.children[2]).toContainElement(results)
    expect(results.children).toHaveLength(1)
    expect(results).toHaveTextContent('Maya Laurent')
    fireEvent.change(input, { target: { value: 'zzz' } })
    expect(results).not.toBeInTheDocument()
    expect(directory.children).toHaveLength(3)
    expect(directory.children[2]).toHaveTextContent('Aucun résultat. Essayez un autre nom.')

    fireEvent.keyDown(input, { key: 'Escape' })
    fireEvent.click(await screen.findByRole('button', { name: 'Effacer la recherche' }))
    expect(input).toHaveValue('')
    const restored = await screen.findByRole('group', { name: 'Résultats' })
    expect(restored.children).toHaveLength(noms.length)
    expect(directory.children[2]).toContainElement(restored)
  })

  it('UC-014 / EX-009 - keeps the picker and its help in one block while confirming and resetting a choice', async () => {
    const modes = [
      { aide: 'Ajoutez les exercices un à un.', nom: 'Séance libre' },
      { aide: 'Adaptez une séance déjà préparée.', nom: 'Modèle' }
    ]

    function NouvelleSeance() {
      const [choix, choisir] = useState<string | null>(null)
      const [confirmation, confirmer] = useState<string | null>(null)

      function selectionner(nom: string | null) {
        choisir(nom)
        confirmer(null)
      }

      return (
        <Stack role="group" aria-label="Nouvelle séance">
          <Heading render={<h2 />}>Nouvelle séance</Heading>
          <CardPicker.Root<string> value={choix} onValueChange={selectionner}>
            <CardPicker.Group aria-label="Mode de création">
              {modes.map(({ nom, aide }) => (
                <CardPicker.Card
                  key={nom}
                  value={nom}
                  hint={{ content: aide }}
                  selectorProps={{ 'aria-label': nom }}
                >
                  <Card.Surface>
                    <Card.Header>
                      <Card.Title>{nom}</Card.Title>
                    </Card.Header>
                  </Card.Surface>
                </CardPicker.Card>
              ))}
            </CardPicker.Group>
            <CardPicker.Hint waitingContent="Choisissez un mode de création." />
          </CardPicker.Root>
          <Stack orientation="horizontal" profile="actions" role="group" aria-label="Actions">
            <Button type="button" variant="ghost" onClick={() => selectionner(null)}>
              Annuler
            </Button>
            <Button type="button" disabled={!choix} onClick={() => confirmer(choix)}>
              Continuer
            </Button>
          </Stack>
          {confirmation && <Text render={<output />}>Mode retenu · {confirmation}</Text>}
        </Stack>
      )
    }

    render(<NouvelleSeance />)
    const session = screen.getByRole('group', { name: 'Nouvelle séance' })
    const picker = screen.getByRole('radiogroup', { name: 'Mode de création' })
    const actions = screen.getByRole('group', { name: 'Actions' })
    const cancel = screen.getByRole('button', { name: 'Annuler' })
    const proceed = screen.getByRole('button', { name: 'Continuer' })
    expect(session.children).toHaveLength(3)
    expect(session.children[1]).toContainElement(picker)
    expect(session.children[2]).toContainElement(actions)
    expect(actions.children[0]).toContainElement(cancel)
    expect(actions.children[1]).toContainElement(proceed)

    for (const { nom, aide } of modes) {
      fireEvent.click(screen.getByRole('radio', { name: nom }))
      expect(session.children[1]).toContainElement(await screen.findByText(aide))
    }
    fireEvent.click(proceed)
    expect(session.children).toHaveLength(4)
    expect(session.children[3]).toHaveTextContent('Mode retenu · Modèle')
    fireEvent.click(cancel)
    expect(session.children).toHaveLength(3)
    expect(screen.queryByText('Mode retenu · Modèle')).toBeNull()
    expect(screen.queryByRole('radio', { checked: true })).toBeNull()
    await waitFor(() =>
      expect(picker).toHaveAccessibleDescription('Choisissez un mode de création.')
    )
  })

  it('UC-015 / EX-010 - keeps the sheet independent of the summary and only applies saved changes', async () => {
    function Preferences() {
      const [nom, enregistrer] = useState('Maya')
      const [brouillon, saisir] = useState(nom)

      return (
        <BottomSheet.Surface className="h-dvh">
          <Stack role="group" aria-label="Préférences">
            <Heading render={<h2 />}>Préférences</Heading>
            <Text>Nom affiché · {nom}</Text>
            <BottomSheet.Root
              onOpenChange={(ouvert) => {
                if (ouvert) saisir(nom)
              }}
            >
              <BottomSheet.Trigger render={<Button />}>Modifier</BottomSheet.Trigger>
              <BottomSheet.Portal>
                <BottomSheet.Backdrop />
                <BottomSheet.Viewport>
                  <BottomSheet.Popup>
                    <BottomSheet.Content>
                      <Stack role="group" aria-label="Modification">
                        <BottomSheet.Title>Modifier le profil</BottomSheet.Title>
                        <BottomSheet.Description>
                          Ce nom apparaît sur votre fiche.
                        </BottomSheet.Description>
                        <Field.Root name="nom">
                          <Field.Label>Nom affiché</Field.Label>
                          <Field.Control
                            addOn={<User />}
                            value={brouillon}
                            onValueChange={saisir}
                          />
                        </Field.Root>
                        <Stack
                          orientation="horizontal"
                          profile="actions"
                          role="group"
                          aria-label="Actions"
                        >
                          <BottomSheet.Close render={<Button variant="ghost" />}>
                            Annuler
                          </BottomSheet.Close>
                          <BottomSheet.Close
                            render={<Button />}
                            onClick={() => enregistrer(brouillon)}
                          >
                            Enregistrer
                          </BottomSheet.Close>
                        </Stack>
                      </Stack>
                    </BottomSheet.Content>
                  </BottomSheet.Popup>
                </BottomSheet.Viewport>
              </BottomSheet.Portal>
            </BottomSheet.Root>
          </Stack>
        </BottomSheet.Surface>
      )
    }

    render(<Preferences />)
    const summary = screen.getByRole('group', { name: 'Préférences' })
    expect(summary.children[1]).toHaveTextContent('Nom affiché · Maya')
    const edit = screen.getByRole('button', { name: 'Modifier' })
    fireEvent.click(edit)
    const dialog = await screen.findByRole('dialog', { name: 'Modifier le profil' })
    const form = within(dialog).getByRole('group', { name: 'Modification' })
    const actions = within(form).getByRole('group', { name: 'Actions' })
    const name = within(form).getByRole('textbox', { name: 'Nom affiché' })
    const save = within(actions).getByRole('button', { name: 'Enregistrer' })
    expect(summary.children).toHaveLength(3)
    expect(summary.children[2]).toContainElement(edit)
    expect(summary).not.toContainElement(dialog)
    expect(form.children[2]).toContainElement(name)
    expect(form.children[3]).toContainElement(actions)
    expect(actions.children[0]).toContainElement(
      within(actions).getByRole('button', { name: 'Annuler' })
    )
    expect(actions.children[1]).toContainElement(save)
    fireEvent.change(name, { target: { value: 'Maya Laurent' } })
    expect(summary.children[1]).toHaveTextContent(/^Nom affiché · Maya$/)
    fireEvent.click(save)
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(summary.children[1]).toHaveTextContent('Nom affiché · Maya Laurent')

    fireEvent.click(edit)
    const nextName = await screen.findByRole('textbox', { name: 'Nom affiché' })
    expect(nextName).toHaveValue('Maya Laurent')
    fireEvent.change(nextName, { target: { value: 'Lina' } })
    fireEvent.click(screen.getByRole('button', { name: 'Annuler' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(summary.children[1]).toHaveTextContent('Nom affiché · Maya Laurent')
  })

  it('UC-016 / EX-011 / QA-001 - keeps each metric together and the refresh action outside the busy area at both widths', async ({
    onTestFinished
  }) => {
    onTestFinished(() => {
      vi.unstubAllGlobals()
    })
    vi.stubGlobal('matchMedia', (media: string) => ({
      addEventListener: vi.fn(),
      matches: media.includes('prefers-reduced-motion'),
      media,
      removeEventListener: vi.fn()
    }))
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe = vi.fn()
        unobserve = vi.fn()
        disconnect = vi.fn()
      }
    )

    const disposition = {
      base: [['duree'], ['seances']],
      sm: [['duree', 'seances']]
    } satisfies TilesLayout<'duree' | 'seances'>

    function Bilan() {
      const [chargement, charger] = useState(false)
      const [compact, resserrer] = useState(false)

      return (
        <Stack role="group" aria-label="Bilan">
          <Heading render={<h2 />}>Bilan de la semaine</Heading>
          <Button type="button" variant="ghost" onClick={() => resserrer(!compact)}>
            {compact ? 'Élargir' : 'Réduire'}
          </Button>
          <LoadingCover.Root
            loading={chargement}
            className={compact ? 'h-72 w-80 max-w-full' : 'h-72 w-full'}
          >
            <Tiles.Root layout={disposition} className="h-72 w-full">
              <Tiles.Tile area="duree" className="p-4">
                <Stack role="group" aria-label="Durée">
                  <Heading render={<h3 />}>Temps cumulé</Heading>
                  <Text>1 h 25 min</Text>
                </Stack>
              </Tiles.Tile>
              <Tiles.Tile area="seances" className="p-4">
                <Stack role="group" aria-label="Séances">
                  <Heading render={<h3 />}>Séances terminées</Heading>
                  <Text>2 sur 3</Text>
                </Stack>
              </Tiles.Tile>
            </Tiles.Root>
          </LoadingCover.Root>
          <Button type="button" onClick={() => charger(!chargement)}>
            {chargement ? 'Terminer le chargement' : 'Actualiser'}
          </Button>
        </Stack>
      )
    }

    render(<Bilan />)
    const dashboard = screen.getByRole('group', { name: 'Bilan' })
    expect(dashboard.children).toHaveLength(4)
    for (const label of ['Réduire', 'Élargir']) {
      fireEvent.click(screen.getByRole('button', { name: label }))
      const duration = screen.getByRole('group', { name: 'Durée' })
      const sessions = screen.getByRole('group', { name: 'Séances' })
      expect(dashboard.children[2]).toContainElement(duration)
      expect(dashboard.children[2]).toContainElement(sessions)
      expect(duration.children[0]).toHaveTextContent('Temps cumulé')
      expect(duration.children[1]).toHaveTextContent('1 h 25 min')
      expect(sessions.children[0]).toHaveTextContent('Séances terminées')
      expect(sessions.children[1]).toHaveTextContent('2 sur 3')

      fireEvent.click(screen.getByRole('button', { name: 'Actualiser' }))
      const finish = screen.getByRole('button', { name: 'Terminer le chargement' })
      expect(dashboard.children[2]).toContainElement(await screen.findByRole('status'))
      expect(dashboard.children[3]).toContainElement(finish)
      fireEvent.click(finish)
      expect(await screen.findByRole('heading', { name: 'Temps cumulé' })).toBeInTheDocument()
      expect(dashboard.children[3]).toContainElement(
        screen.getByRole('button', { name: 'Actualiser' })
      )
    }
  })

  it('UC-017 / EX-012 - pairs each exercise and its dose within the active program step', async () => {
    const etapes = [
      {
        exercices: [
          { dose: '5 minutes', nom: 'Marche rapide' },
          { dose: '2 fois 20 secondes', nom: 'Montées de genoux' }
        ],
        nom: 'Échauffement'
      },
      {
        exercices: [
          { dose: '8 répétitions par côté', nom: 'Fentes' },
          { dose: '3 fois 30 secondes', nom: 'Gainage' }
        ],
        nom: 'Renforcement'
      }
    ]

    render(
      <Stack>
        <Heading render={<h2 />}>Séance du jour</Heading>
        <div className="h-100">
          <Rails.Root orientation="horizontal" defaultValue={['Échauffement']}>
            <Rails.List>
              {etapes.map((etape) => (
                <Rails.Item key={etape.nom} value={etape.nom}>
                  <Rails.Header>
                    <Rails.Rail>{etape.nom}</Rails.Rail>
                  </Rails.Header>
                  <Rails.Panel>
                    <Stack spacing={24} role="group" aria-label={etape.nom}>
                      {etape.exercices.map(({ nom, dose }) => (
                        <Stack key={nom} role="group" aria-label={nom}>
                          <Heading render={<h3 />}>{nom}</Heading>
                          <Text>{dose}</Text>
                        </Stack>
                      ))}
                    </Stack>
                  </Rails.Panel>
                </Rails.Item>
              ))}
            </Rails.List>
          </Rails.Root>
        </div>
      </Stack>
    )

    for (const [index, etape] of etapes.entries()) {
      if (index > 0) fireEvent.click(screen.getByRole('button', { name: etape.nom }))
      const exercises = await screen.findByRole('group', { name: etape.nom })
      expect(exercises.children).toHaveLength(etape.exercices.length)
      for (const [position, { nom, dose }] of etape.exercices.entries()) {
        const exercise = within(exercises).getByRole('group', { name: nom })
        expect(exercises.children[position]).toContainElement(exercise)
        expect(exercise.children[0]).toContainElement(
          within(exercise).getByRole('heading', { name: nom })
        )
        expect(exercise.children[1]).toHaveTextContent(dose)
      }
    }
  })
})
