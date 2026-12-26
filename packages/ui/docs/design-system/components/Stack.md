---
revision: 2
date: 2026-12-26
---

# Stack

## Overview

`Stack` espace ses enfants directs en colonne ou en ligne. Écrivez les composants
habituels du Design System dans leur ordre de lecture. En mode automatique,
chaque paire de voisins détermine son propre écart. Ainsi, un titre reste près
du texte qu’il introduit et deux cartes consécutives se détachent l’une de l’autre.

Le [guide de composition pour les maquettes](../../../src/design/Stack.md)
compare trois exercices à hauteur totale égale, avec et sans regroupement visuel.
Il propose des repères issus d’Apple, d’Android et de Material 3 pour choisir
l’alignement, les retraits, les écarts et la densité. Il distingue la place
réservée aux cibles tactiles, les marges de page et le remplissage des surfaces.
Ses exemples à suivre et à éviter et ses prompts réutilisables tiennent compte
du texte agrandi et du sens de lecture.

## Anatomy

`Stack` est un composant unique. Il rend un `div` et crée une boîte de mise
en page neutre par enfant retenu. Les écarts se mesurent entre ces boîtes.
Cette boîte devient le parent direct du contenu pour les sélecteurs, la
participation à une grille ou à un axe flexible et les dimensions relatives.
Les ombres, translations et marges du contenu peuvent modifier le blanc perçu.

```tsx
<Stack>
  <Heading render={<h2 />}>Échauffement</Heading>
  <Text>Deux tours à allure modérée.</Text>
</Stack>
```

## Examples

Les écarts automatiques des exemples sont donnés en pixels CSS pour une taille
de police racine de 16 px.

### EX-001 - Un titre et deux cartes

Context: Une personne compare deux exercices. La composition peut passer en ligne.

Expected behavior: En colonne, le titre précède la première carte de 8 px
et les cartes sont séparées de 12 px. En ligne, les deux écarts restent
respectivement de 8 et 12 px, de gauche à droite ou de droite à gauche.
Un espacement de 16 px ou de 0 px remplace les deux valeurs. Chaque carte
conserve sa propre disposition intérieure.

Covers: UC-001, UC-002, UC-003, UC-004, UC-005, UC-007

```tsx
import { Card, Heading, Stack } from '@powercoach/ui'

export function Exercices({
  orientation = 'vertical',
  spacing = 'auto',
  dir = 'ltr'
}: {
  orientation?: 'vertical' | 'horizontal'
  spacing?: 'auto' | number
  dir?: 'ltr' | 'rtl'
}) {
  return (
    <Stack orientation={orientation} spacing={spacing} dir={dir}>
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
  )
}
```

### EX-002 - Lire les écarts dans les deux sens

Context: Deux consignes de longueur différente suivent un titre et précèdent le suivant.

Expected behavior: Les écarts successifs sont de 4, 12 et 24 px. La deuxième
ligne éventuelle d’un texte appartient au même bloc. Le remplacement de la
balise du titre et la taille du texte conservent les mêmes relations. En ligne,
les trois écarts passent à 8 px.

Covers: UC-001, UC-002, UC-003, UC-006, UC-007

```tsx
import { Heading, Stack, Text } from '@powercoach/ui'

export function Consignes({ enLigne = false }) {
  return (
    <Stack orientation={enLigne ? 'horizontal' : 'vertical'}>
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
  )
}
```

### EX-003 - Un formulaire avec une aide et des actions

Context: Un titre introduit deux champs. Le premier peut afficher une aide ou une erreur.

Expected behavior: On mesure 4 px du titre à la description, 12 px jusqu’au
premier champ, 16 px entre les champs et 16 px jusqu’à l’action. L’aide et
l’erreur font partie du premier champ. Une variation de sa hauteur déplace
la suite du formulaire en conservant les écarts.

Covers: UC-002, UC-003, UC-008, UC-009

```tsx
import { Button, Field, Heading, Stack, Text } from '@powercoach/ui'
import { AtSign, User } from 'lucide-react'

export function Coordonnees({ avecAide = true }) {
  return (
    <form onSubmit={(event) => event.preventDefault()}>
      <Stack>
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
```

### EX-004 - Des sections avec des rythmes intérieurs distincts

Context: Deux sections de séance séparent leur titre de la prescription selon leur densité.

Expected behavior: Les sections sont distantes de 32 px. La première garde
4 px à l’intérieur et la seconde 0 px. Fixer l’écart extérieur à 16 px change
uniquement la distance entre les sections.

Covers: UC-005, UC-009

```tsx
import { Heading, Stack, Text } from '@powercoach/ui'

export function Seance({ resserree = false }) {
  return (
    <Stack spacing={resserree ? 16 : 'auto'}>
      <Stack profile="section">
        <Heading render={<h2 />}>Mobilité</Heading>
        <Text>5 minutes</Text>
      </Stack>
      <Stack profile="section" spacing={0}>
        <Heading render={<h2 />}>Marche</Heading>
        <Text>10 minutes</Text>
      </Stack>
    </Stack>
  )
}
```

### EX-005 - Retirer une consigne en gardant la saisie

Context: Une personne saisit une durée puis masque ou réaffiche une consigne.

Expected behavior: Les 4 px puis 12 px autour de la consigne cèdent la place
à 8 px entre le titre et la saisie. La valeur saisie est conservée. Le bouton
continue à fonctionner et la consigne retrouve ses deux écarts au retour.

Covers: UC-001, UC-006, UC-010, UC-011

```tsx
import { Button, Heading, Stack, Text } from '@powercoach/ui'
import { useState } from 'react'

export function Duree() {
  const [visible, afficher] = useState(true)
  return (
    <>
      <Button type="button" onClick={() => afficher(!visible)}>
        {visible ? 'Masquer la consigne' : 'Afficher la consigne'}
      </Button>
      <Stack>
        <Heading key="titre" render={<h2 />}>
          Durée
        </Heading>
        {visible && <Text key="aide">Indiquez le nombre de minutes.</Text>}
        <input key="duree" aria-label="Durée en minutes" type="number" />
      </Stack>
    </>
  )
}
```

### EX-006 - Combiner des blocs ordinaires et des composants connus

Context: Un compteur de séries précède un titre local et une pile de consignes.

Expected behavior: La chaîne, le zéro, le titre local et la pile intérieure
sont quatre blocs neutres séparés de 8 px. Le titre n’entraîne aucune
reconnaissance à travers le composant local. Les deux textes de la pile
intérieure sont séparés de 12 px.

Covers: UC-002, UC-009, UC-010

```tsx
import { Heading, Stack, Text } from '@powercoach/ui'

function TitreLocal() {
  return <Heading render={<h2 />}>À suivre</Heading>
}

export function Compteur() {
  return (
    <Stack>
      {'Séries terminées'}
      {0}
      <TitreLocal />
      <Stack>
        <Text>Prochaine série</Text>
        <Text>8 répétitions</Text>
      </Stack>
    </Stack>
  )
}
```

### EX-007 - Consulter une fiche d’athlète

Context: Une personne vérifie l’identité d’une athlète puis passe de son résumé à l’historique des séances.

Expected behavior: L’avatar et le bloc d’identité sont séparés de 8 px en
ligne. Les 4 px entre le nom et le sous-titre appartiennent à la pile
intérieure. Changer d’onglet renouvelle le contenu sous la fiche. Les onglets
restent joints et leur groupe reste à 8 px du bloc d’identité.

Covers: UC-012

```tsx
import { Avatar, Heading, Stack, Tabs, Text } from '@powercoach/ui'

export function FicheAthlete() {
  return (
    <Stack>
      <Stack orientation="horizontal" className="items-center">
        <Avatar.Root size="xl">
          <Avatar.Fallback>ML</Avatar.Fallback>
        </Avatar.Root>
        <Stack>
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
}
```

### EX-008 - Rechercher une personne dans un annuaire

Context: Une personne fait défiler l’annuaire, saisit une partie d’un nom, puis efface la recherche pour retrouver la liste.

Expected behavior: Le champ est à 12 px du titre. Ouvrir les suggestions
laisse les résultats à 16 px du champ. La recherche « Maya » ne conserve
qu’une ligne. Pour « zzz », une aide remplace la zone de défilement au même
écart. Effacer la saisie rétablit la liste défilante.

Covers: UC-013

```tsx
import { Autocomplete, Heading, Hint, ScrollArea, Stack, Text } from '@powercoach/ui'
import { Search } from 'lucide-react'
import { useState } from 'react'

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

export function Annuaire() {
  const [recherche, saisir] = useState('')
  const resultats = noms.filter((nom) => nom.toLowerCase().includes(recherche.toLowerCase()))

  return (
    <Stack>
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
          <Stack className="p-3">
            {resultats.map((nom) => (
              <Text key={nom}>{nom}</Text>
            ))}
          </Stack>
        </ScrollArea>
      ) : (
        <Hint hints={[]} waitingKey="vide" waitingContent="Aucun résultat. Essayez un autre nom." />
      )}
    </Stack>
  )
}
```

### EX-009 - Choisir comment créer une séance

Context: Une personne compare une séance libre à un modèle, lit l’aide du choix actif et confirme ou annule sa sélection.

Expected behavior: Le sélecteur forme un seul bloc à 12 px du titre.
L’aide fait partie de ce bloc. Le groupe d’actions reste à 16 px de celui-ci
et ses boutons sont séparés de 8 px en ligne. Continuer affiche le choix
retenu. Annuler revient à l’état initial.

Covers: UC-014

```tsx
import { Button, Card, CardPicker, Heading, Stack, Text } from '@powercoach/ui'
import { useState } from 'react'

const modes = [
  { nom: 'Séance libre', aide: 'Ajoutez les exercices un à un.' },
  { nom: 'Modèle', aide: 'Adaptez une séance déjà préparée.' }
]

export function NouvelleSeance() {
  const [choix, choisir] = useState<string | null>(null)
  const [confirmation, confirmer] = useState<string | null>(null)

  function selectionner(nom: string | null) {
    choisir(nom)
    confirmer(null)
  }

  return (
    <Stack>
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
      <Stack orientation="horizontal" profile="actions">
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
```

### EX-010 - Modifier ses préférences dans un panneau

Context: Une personne ouvre ses préférences, modifie son nom d’affichage puis enregistre ou abandonne la modification.

Expected behavior: Le résumé et le bloc du déclencheur restent séparés de
12 px. Le panneau ouvert a sa propre pile. Ses actions se trouvent à 16 px du
champ et à 8 px l’une de l’autre. Enregistrer reporte le nom dans le résumé.
Annuler ferme le panneau et conserve le nom précédent.

Covers: UC-015

```tsx
import { BottomSheet, Button, Field, Heading, Stack, Text } from '@powercoach/ui'
import { User } from 'lucide-react'
import { useState } from 'react'

export function Preferences() {
  const [nom, enregistrer] = useState('Maya')
  const [brouillon, saisir] = useState(nom)

  return (
    <BottomSheet.Surface className="h-dvh">
      <Stack className="p-6">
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
                  <Stack>
                    <BottomSheet.Title>Modifier le profil</BottomSheet.Title>
                    <BottomSheet.Description>
                      Ce nom apparaît sur votre fiche.
                    </BottomSheet.Description>
                    <Field.Root name="nom">
                      <Field.Label>Nom affiché</Field.Label>
                      <Field.Control addOn={<User />} value={brouillon} onValueChange={saisir} />
                    </Field.Root>
                    <Stack orientation="horizontal" profile="actions">
                      <BottomSheet.Close render={<Button variant="ghost" />}>
                        Annuler
                      </BottomSheet.Close>
                      <BottomSheet.Close render={<Button />} onClick={() => enregistrer(brouillon)}>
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
```

### EX-011 - Actualiser un tableau de bord adaptatif

Context: Une personne consulte deux indicateurs, passe d’un écran étroit à un écran large et commande un chargement local.

Expected behavior: Les indicateurs se placent l’un sous l’autre en dessous de
24 rem de largeur intérieure de Tiles et côte à côte à partir de ce seuil.
Dans chaque tuile, le titre et sa valeur conservent 4 px d’écart. La commande
d’actualisation reste accessible à 16 px de la zone de chargement, pendant
le chargement comme après son retrait.

Covers: UC-016

```tsx
import { Button, Heading, LoadingCover, Stack, Text, Tiles } from '@powercoach/ui'
import type { TilesLayout } from '@powercoach/ui'
import { useState } from 'react'

const disposition = {
  base: [['duree'], ['seances']],
  sm: [['duree', 'seances']]
} satisfies TilesLayout<'duree' | 'seances'>

export function Bilan() {
  const [chargement, charger] = useState(false)
  const [compact, resserrer] = useState(false)

  return (
    <Stack>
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
            <Stack>
              <Heading render={<h3 />}>Temps cumulé</Heading>
              <Text>1 h 25 min</Text>
            </Stack>
          </Tiles.Tile>
          <Tiles.Tile area="seances" className="p-4">
            <Stack>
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
```

### EX-012 - Parcourir un programme par étapes

Context: Une personne déplie une étape de sa séance et lit les prescriptions de chaque exercice.

Expected behavior: Le panneau actif sépare chaque exercice du suivant de
24 px. Les piles intérieures gardent le nom à 4 px de sa prescription. Passer
à une autre étape reprend ces deux rythmes et laisse les bordures des rails
jointes.

Covers: UC-017

```tsx
import { Heading, Rails, Stack, Text } from '@powercoach/ui'

const etapes = [
  {
    nom: 'Échauffement',
    exercices: [
      { nom: 'Marche rapide', dose: '5 minutes' },
      { nom: 'Montées de genoux', dose: '2 fois 20 secondes' }
    ]
  },
  {
    nom: 'Renforcement',
    exercices: [
      { nom: 'Fentes', dose: '8 répétitions par côté' },
      { nom: 'Gainage', dose: '3 fois 30 secondes' }
    ]
  }
]

export function Programme() {
  return (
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
                  <Stack spacing={24} className="p-4">
                    {etape.exercices.map(({ nom, dose }) => (
                      <Stack key={nom}>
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
}
```

## Stack

### Props

| Propriété                 | Type                                                                                          | Défaut       | Effet                                                                                                             |
| ------------------------- | --------------------------------------------------------------------------------------------- | ------------ | ----------------------------------------------------------------------------------------------------------------- |
| `children`                | `React.ReactNode`                                                                             | Aucun        | Contenu de la pile, dans l’ordre fourni.                                                                          |
| `orientation`             | `"vertical" \| "horizontal"`                                                                  | `"vertical"` | Choisit l’axe des intervalles.                                                                                    |
| `spacing`                 | `"auto" \| number`                                                                            | `"auto"`     | Calcule chaque intervalle ou impose partout dans cette pile le même nombre de pixels CSS, positif ou nul.         |
| `profile`                 | `"neutral" \| "heading" \| "description" \| "paragraph" \| "field" \| "actions" \| "section"` | `"neutral"`  | Donne au groupe sa préférence extérieure quand il est enfant direct d’une autre pile.                             |
| Attributs natifs du `div` | `React.ComponentPropsWithRef<'div'>` hors propriétés ci-dessus                                | Aucun        | Les attributs, dont `dir`, `className`, `style`, les événements et la référence, portent sur le `div` de la pile. |

## Accessibility

La pile et ses boîtes ne créent par elles-mêmes ni rôle interactif ni étape
de navigation au clavier. L’ordre de lecture reste celui des enfants. En ligne,
le premier bloc est au début du sens de lecture, à droite en contexte RTL.
Les enfants conservent leurs balises, noms accessibles et interactions.
Choisissez le niveau de titre adapté avec le `render` public de `Heading`.

## Behavior

### Enfants participants

- Les tableaux et les fragments React sont transparents, y compris lorsqu’ils
  sont imbriqués. Leurs enfants rejoignent la séquence à leur place.
- Les valeurs `null`, `undefined` et booléennes ne créent aucune boîte. Une
  chaîne ou un nombre, y compris zéro, forme un bloc neutre.
- Chaque élément restant compte pour un bloc. Une racine regroupant plusieurs
  surfaces locales, comme `Autocomplete.Root`, occupe une seule place. Les
  portails ne créent aucune place supplémentaire. Les contraintes de composition
  de chaque famille restent en vigueur, dont l’ancêtre `BottomSheet.Surface`
  pour `BottomSheet.Root`.
- Retirer entièrement un enfant recalcule l’écart entre ses anciens voisins.
  Cacher le contenu d’un composant toujours présent, lui faire rendre `null`
  ou seulement un portail peut laisser sa boîte en place.
- Chaque enfant conserve ses propriétés, événements et références. Si un voisin
  change, les enfants conservés sous le même parent, avec les mêmes clés
  stables et les mêmes types, gardent leur état.

### Préférences des blocs

La reconnaissance porte sur le composant public fourni directement à `Stack`.
Un alias du même export, par exemple `CardRoot` pour `Card.Root`, et un
`render` personnalisé conservent cette reconnaissance. Un élément natif, une
autre référence de composant ou une partie absente du tableau est neutre.
La pile ne déduit aucun rôle de la balise finale, du nom, de la taille, de
la couleur ou du contenu d’un composant intermédiaire.

Les préférences verticales sont exprimées en rem. Les équivalents entre
parenthèses sont en pixels CSS à 16 px par rem.

| Profil        | Avant     | Après     | Enfants directs                                                                                                                                                                                                                                                                                              |
| ------------- | --------- | --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `neutral`     | 0,5 (8)   | 0,5 (8)   | `AspectRatio`, `Avatar.Root`, `AvatarMenu.Root`, `BottomSheet.Root`, `BottomSheet.Surface`, `Card.Root`, `Card.Group`, `LoadingCover.Root`, `LoadingCover.Cascade`, `Logo`, `LogoIcon`, `PopupSurface.Root`, `Rails.Root`, `ScrollArea`, `Stripes`, `Tabs.Root`, `Tiles.Root` et les blocs sans autre profil |
| `heading`     | 1,5 (24)  | 0,25 (4)  | `Heading`                                                                                                                                                                                                                                                                                                    |
| `description` | 0,25 (4)  | 0,5 (8)   | `Hint`                                                                                                                                                                                                                                                                                                       |
| `paragraph`   | 0,75 (12) | 0,75 (12) | `Text`                                                                                                                                                                                                                                                                                                       |
| `field`       | 0,75 (12) | 1 (16)    | `Field.Root`, `Input.Root`, `Autocomplete.Root`, `CardPicker.Root`                                                                                                                                                                                                                                           |
| `actions`     | 1 (16)    | 0,5 (8)   | `Button`                                                                                                                                                                                                                                                                                                     |
| `section`     | 2 (32)    | 2 (32)    | Groupe explicite `<Stack profile="section">`                                                                                                                                                                                                                                                                 |

En ligne, tous les profils demandent 0,5 rem au début et à la fin logiques.

### Calcul entre voisins

À chaque paire A puis B, en mode automatique, CSS ou Tailwind applique
un seul intervalle égal au maximum entre la préférence de fin de A et celle
de début de B sur l’axe choisi. Par exemple, après un champ et avant un autre,
le maximum de 1 rem et 0,75 rem vaut 1 rem. Aucun intervalle n’est ajouté
avant le premier ni après le dernier, y compris dans une pile vide ou à un enfant.

Deux combinaisons modifient les préférences des seuls bords en regard.

- Deux `Card.Root` voisines demandent 0,75 rem entre elles sur les deux axes.
- En colonne, après un `Heading`, un `Text` demande 0,25 rem du côté du titre.
  L’écart vaut donc 0,25 rem. Le bord suivant du texte garde ses 0,75 rem.
  Dans l’ordre inverse, les 1,5 rem demandés avant le titre l’emportent.

Un `spacing` numérique remplace tout le calcul de cette pile, y compris les
deux combinaisons particulières. La valeur zéro met les boîtes bord à bord.

Une pile imbriquée forme un seul bloc. Son `profile` détermine sa contribution
extérieure. Sa disposition interne conserve ses propres `orientation` et
`spacing`. Une pile à un seul enfant permet ainsi de qualifier un texte comme
description. Ni les profils ni les règles de voisinage ne traversent ce groupe.

## Motion

`Stack` n’ajoute aucune animation. Les composants enfants gardent les leurs.

## Use Cases

### UC-001 - Composer directement une pile

Given des enfants fournis à Stack et des attributs natifs sur la pile
When la pile s’affiche sans orientation ni espacement précisés
Then le div reçoit les attributs et la référence, les boîtes neutres se suivent en colonne dans l’ordre fourni, sans espace aux extrémités ni interaction supplémentaire.

### UC-002 - Reconnaître la famille publique

Given un enfant du tableau des préférences ou un alias identique
When il est placé directement dans Stack, y compris avec un render personnalisé
Then sa famille détermine son profil et ses surfaces locales comptent ensemble pour un bloc, sans bloc supplémentaire pour un portail ni modification de la composition intérieure.

### UC-003 - Calculer chaque écart dans le sens de lecture

Given une pile en mode automatique
When deux blocs se suivent sur l’axe choisi
Then leur écart unique en rem est le maximum des deux préférences en regard, avec les règles particulières de la paire, en respectant le début logique en ligne.

### UC-004 - Distinguer deux cartes

Given un Heading et deux Card.Root consécutives
When la pile automatique est en colonne ou en ligne
Then les deux écarts successifs valent 0,5 rem puis 0,75 rem.

### UC-005 - Imposer une distance uniforme

Given des voisins dont les préférences diffèrent
When la pile reçoit un spacing numérique positif ou nul
Then toutes ses paires directes, même particulières, prennent cette distance en pixels CSS et zéro supprime leurs intervalles.

### UC-006 - Rapprocher un texte de son titre

Given un Heading suivi d’un Text dans une colonne automatique
When un autre Text puis un Heading suivent cette paire
Then les écarts valent 0,25 rem, 0,75 rem et 1,5 rem dans cet ordre. En ligne, chacun vaut 0,5 rem.

### UC-007 - Traverser les regroupements transparents

Given des enfants dans un tableau ou un fragment
When la pile recherche les voisins dans l’ordre fourni
Then les enfants participent individuellement, y compris au contact des éléments extérieurs au tableau ou au fragment.

### UC-008 - Conserver un champ complet

Given deux Field.Root suivis d’un Button en colonne automatique
When le premier champ affiche une aide ou une erreur
Then la distance entre les champs et celle du deuxième champ au bouton restent de 1 rem chacune.

### UC-009 - Espacer des groupes indépendants

Given une pile imbriquée avec ou sans profile
When son parent change de spacing
Then le groupe contribue par son seul profil extérieur, neutral par défaut, et conserve ses propres écarts internes.

### UC-010 - Traiter les enfants ordinaires

Given du texte brut, le nombre zéro, un élément natif ou un composant intermédiaire inconnu
When ces enfants côtoient des valeurs null, undefined ou booléennes
Then chacun des premiers forme un bloc neutre, même si le composant rend un titre, et les valeurs absentes ou booléennes n’occupent aucune place.

### UC-011 - Recalculer les voisins après un retrait

Given une consigne conditionnelle entre un titre et une saisie à clé stable
When la personne saisit une durée puis retire et rétablit la consigne
Then les écarts suivent les voisins présents sans espace résiduel, la valeur saisie est conservée et les événements et références des enfants restent utilisables.

### UC-012 - Passer du résumé d’une fiche à son historique

Given la ligne d’identité et les onglets de la fiche d’athlète
When la personne ouvre l’historique puis revient au résumé
Then le contenu change sous les onglets joints, le bloc d’identité reste à 0,5 rem des onglets et de l’avatar, et le sous-titre reste à 0,25 rem du nom.

### UC-013 - Parcourir et filtrer un annuaire

Given un Autocomplete et une liste défilante de personnes
When la personne ouvre les suggestions, filtre la liste, saisit un nom absent et efface sa saisie
Then les suggestions ne prennent aucune place dans la pile et la liste ou l’aide qui la remplace restent à 1 rem du champ.

### UC-014 - Confirmer ou annuler un mode de création

Given un CardPicker précédé d’un titre et suivi de deux actions en ligne
When la personne compare les deux modes, continue puis annule
Then le choix confirmé apparaît puis disparaît et le sélecteur avec son aide reste à 0,75 rem du titre et à 1 rem des actions, elles-mêmes séparées de 0,5 rem.

### UC-015 - Enregistrer ou abandonner une préférence

Given un résumé de profil et un déclencheur de panneau espacés de 0,75 rem
When la personne modifie son nom dans le panneau puis enregistre ou annule
Then seul l’enregistrement change le résumé et la pile du panneau réserve 1 rem entre le champ et les actions, avec 0,5 rem entre elles, indépendamment de la pile extérieure.

### UC-016 - Garder des indicateurs lisibles pendant une actualisation

Given une zone de chargement contenant deux tuiles d’indicateurs
When la personne fait varier la largeur disponible de part et d’autre de 24 rem puis démarre et termine le chargement
Then chaque valeur reste à 0,25 rem de son titre en colonne comme en ligne et la commande extérieure reste utilisable à 1 rem de la zone.

### UC-017 - Déplier une autre étape du programme

Given une séance dont chaque étape présente plusieurs exercices
When la personne ouvre successivement les deux étapes
Then les bordures des rails restent jointes et chaque panneau actif sépare les exercices de 24 px tout en gardant chaque prescription à 0,25 rem de son nom.
