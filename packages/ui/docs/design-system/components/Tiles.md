---
revision: 7
date: 2026-12-21
---

# Tiles

## Overview

Tiles répartit des tuiles dans une matrice de zones nommées. Chaque tuile
occupe un rectangle continu. Par défaut, les colonnes ont toutes la même
largeur et les lignes la même hauteur. Sur chaque axe, `Tiles.Root` permet
aussi de combiner des dimensions fixes en pixels et des parts égales de
l’espace restant avec `tracks`.

Chaque Root choisit sa matrice selon la largeur de sa propre boîte de contenu.
Un Root imbriqué suit donc la largeur de la tuile qui le contient. Les deux
niveaux peuvent changer de disposition en même temps.

Quand la disposition change, Tiles anime en CSS les propriétés `left`, `top`,
`width` et `height` des tuiles concernées. Le contenu se réorganise dans les
rectangles réels sans mise à l’échelle ni duplication. L’ordre du DOM, le
focus et l’état local sont conservés.

Par défaut, Root trace au repos un périmètre à angles droits et un seul
séparateur par frontière interne avec `border-border`. Pour retirer le
périmètre tout en gardant les séparateurs, utiliser `hidePerimeter` sur
`Tiles.Root`. Les épaisseurs Tailwind admises sont `0`, `1`, `2`, `4` et `8`,
avec `1` par défaut. Root et les tuiles peuvent hériter du thème clair ou
sombre ou l’inverser. Une tuile peut aussi recevoir un fond décoratif
[Stripes](./Stripes.md).

`Tiles.ScrollableTile` reprend la surface, l’enregistrement, la géométrie,
le thème, les rayures et le mouvement de `Tiles.Tile`. Elle place toujours
les enfants dans la zone de défilement natif de
[ScrollArea](./ScrollArea.md). Root ne propose ni variante ni prop de
défilement.

`frozen` maintient la matrice et les règles de taille engagées lors des
redimensionnements et des remplacements de `layout` ou de `tracks`. Les
dimensions fixes restent fixes, les parts flexibles suivent Root. Un gel
demandé pendant une transition la laisse atteindre sa cible. Au dégel, Root
applique la dernière configuration valide à sa taille courante.

Tiles organise la présentation. Il n’ajoute ni sémantique de grille ARIA
ni navigation au clavier.

## Anatomy

Tiles expose trois parties publiques.

- `Tiles.Root` détermine les matrices adaptatives, les tailles des lignes et
  colonnes, le gel, le rectangle disponible, les séparateurs, le thème et
  l’état de mouvement de ses tuiles directes.
- `Tiles.Tile` représente une zone nommée stable, avec sa surface, son thème
  et son éventuelle couche Stripes.
- `Tiles.ScrollableTile` représente la même surface et compose systématiquement
  ScrollArea pour le contenu qui dépasse.

Les trois parties rendent un `div` par défaut. Sauf distinction explicite,
« tuile » désigne aussi bien `Tiles.Tile` que `Tiles.ScrollableTile`.

```tsx
<Tiles.Root layout={layout}>
  <Tiles.Tile area="main">Main content</Tiles.Tile>
  <Tiles.ScrollableTile area="aside">Scrollable aside content</Tiles.ScrollableTile>
</Tiles.Root>
```

Le paquet exporte l’espace de noms `Tiles` ainsi que les composants nommés
`TilesRoot`, `TilesTile` et `TilesScrollableTile`.

## Examples

### EX-001 - Tableau de bord adaptatif dès la première image

Context: Un tableau de bord réserve les trois quarts de chaque axe à sa zone
principale sur grand écran. Les libellés rendent visibles la matrice active
et les déplacements des tuiles.

Expected behavior: Dès la première image visible, la largeur intérieure de
`Tiles.Root` détermine la disposition. En dessous de `24rem`, les quatre zones
forment une colonne (`base`). À partir de `24rem`, elles forment deux rangées
de deux zones (`sm`). À partir de `32rem`, `main` occupe les trois quarts de la
largeur et de la hauteur (`lg`). Un enregistrement image par image à cette
dernière largeur montre directement `lg` et ses quatre rectangles, sans
passage par `base` ou `sm` ni indicateur de mouvement.

Les libellés reflètent `data-layout`, `data-animating` et `data-moving`.
Franchir ensuite un seuil en redimensionnant la fenêtre de Storybook déplace
et redimensionne les tuiles en `200ms`. Inverser le redimensionnement en cours
de transition réoriente le mouvement depuis la géométrie atteinte. Avec la
réduction des animations, le changement est immédiat et aucun indicateur de
mouvement n’apparaît. Root remplit la largeur disponible sans poignée de
redimensionnement, largeur fixe ni style de défilement. Le consommateur fixe
sa hauteur.

Covers: UC-001, UC-002, UC-003, UC-005, UC-006, UC-007, UC-009, UC-014

```tsx
import type { TilesLayout } from '@powercoach/ui'
import { Tiles } from '@powercoach/ui'

const dashboardLayout = {
  base: [['main'], ['aside'], ['secondary'], ['footer']],
  sm: [
    ['main', 'aside'],
    ['secondary', 'footer']
  ],
  lg: [
    ['main', 'main', 'main', 'aside'],
    ['main', 'main', 'main', 'aside'],
    ['main', 'main', 'main', 'aside'],
    ['secondary', 'secondary', 'secondary', 'footer']
  ]
} satisfies TilesLayout<'main' | 'aside' | 'secondary' | 'footer'>

function TileMotionProbe() {
  return <span className="hidden text-xs group-data-[moving]/tile:inline">moving</span>
}

export function ResponsiveDashboardTiles() {
  return (
    <Tiles.Root layout={dashboardLayout} className="group/tiles h-[36rem] w-full">
      <Tiles.Tile area="main" className="group/tile p-4">
        <strong>Main</strong>
        <div className="text-xs">
          <span className="hidden group-data-[layout=base]/tiles:inline">base</span>
          <span className="hidden group-data-[layout=sm]/tiles:inline">sm</span>
          <span className="hidden group-data-[layout=lg]/tiles:inline">lg</span>
          {' · '}
          <span className="hidden group-data-[animating]/tiles:inline">root animating · </span>
          <TileMotionProbe />
        </div>
      </Tiles.Tile>
      <Tiles.Tile area="aside" className="group/tile p-4">
        Aside <TileMotionProbe />
      </Tiles.Tile>
      <Tiles.Tile area="secondary" className="group/tile p-4">
        Secondary <TileMotionProbe />
      </Tiles.Tile>
      <Tiles.Tile area="footer" className="group/tile p-4">
        Footer <TileMotionProbe />
      </Tiles.Tile>
    </Tiles.Root>
  )
}
```

### EX-002 - Disposition imbriquée selon la largeur locale

Context: Un second Root placé dans la tuile principale doit suivre la largeur
de cette tuile.

Expected behavior: Le cadre de démonstration porte la bordure, la marge
intérieure, la poignée de redimensionnement horizontal et le défilement
associé. Le Root extérieur remplit ce cadre et suit sa largeur disponible.
Le Root intérieur remplit `main`, masque son propre périmètre et suit sa
largeur intérieure. Dès que la largeur de `main` franchit le seuil `sm`
intérieur en cours de mouvement, les tuiles de synthèse et de détail amorcent
leur transition locale. Les deux niveaux peuvent bouger simultanément.
Chaque Root signale uniquement le mouvement de ses propres tuiles directes.

Covers: UC-003, UC-004, UC-005, UC-006, UC-007, UC-009, UC-014

```tsx
import type { TilesLayout } from '@powercoach/ui'
import { Tiles } from '@powercoach/ui'

const outerLayout = {
  base: [['main'], ['aside']],
  lg: [
    ['main', 'main', 'main', 'aside'],
    ['main', 'main', 'main', 'aside']
  ]
} satisfies TilesLayout<'main' | 'aside'>

const innerLayout = {
  base: [['summary'], ['details']],
  sm: [['summary', 'details']]
} satisfies TilesLayout<'summary' | 'details'>

export function NestedResponsiveTiles() {
  return (
    <div className="h-[32rem] w-[42rem] max-w-full min-w-64 resize-x overflow-auto border-8 border-border p-8">
      <Tiles.Root layout={outerLayout} className="h-full w-full">
        <Tiles.Tile area="main">
          <Tiles.Root layout={innerLayout} className="group/inner h-full w-full">
            <Tiles.Tile area="summary" className="p-4">
              Summary
              <span className="ml-2 hidden text-xs group-data-[layout=base]/inner:inline">
                stacked
              </span>
              <span className="ml-2 hidden text-xs group-data-[layout=sm]/inner:inline">
                side by side
              </span>
            </Tiles.Tile>
            <Tiles.Tile area="details" className="p-4">
              Details
            </Tiles.Tile>
          </Tiles.Root>
        </Tiles.Tile>
        <Tiles.Tile area="aside" className="p-4">
          Aside
        </Tiles.Tile>
      </Tiles.Root>
    </div>
  )
}
```

### EX-003 - Thèmes, séparateurs et rayures

Context: Le consommateur compare les tuiles simples, inversées, doublement
inversées et rayées dans un environnement clair puis sombre.

Expected behavior: Chaque Root et son réseau de séparateurs au repos utilisent
le thème effectif du Root. La tuile inversée inverse les couleurs sémantiques
du fond et du premier plan sans changer la couleur du séparateur commun.
Le Root inversé imbriqué dans cette tuile retrouve le thème extérieur. La
tuile simple est sans rayures, la tuile inversée utilise les valeurs par
défaut de Stripes et la tuile configurée lui transmet les quatre valeurs
nommées par son API publique.

Covers: UC-009, UC-010, UC-011

```tsx
import type { TilesLayout } from '@powercoach/ui'
import { Tiles } from '@powercoach/ui'

const themeLayout = {
  base: [
    ['plain', 'inverse'],
    ['double', 'configured']
  ]
} satisfies TilesLayout<'plain' | 'inverse' | 'double' | 'configured'>

const singleTileLayout = {
  base: [['content']]
} satisfies TilesLayout<'content'>

function ThemeSample({ label }: { label: string }) {
  return (
    <section>
      <h2 className="mb-2">{label}</h2>
      <Tiles.Root layout={themeLayout} className="h-64">
        <Tiles.Tile area="plain" stripesProps={false} className="p-4">
          Plain
        </Tiles.Tile>
        <Tiles.Tile area="inverse" theme="inverse" stripesProps className="p-4">
          Inverse with default Stripes
        </Tiles.Tile>
        <Tiles.Tile area="double" theme="inverse">
          <Tiles.Root layout={singleTileLayout} theme="inverse" className="h-full w-full">
            <Tiles.Tile area="content" className="p-4">
              Double inversion
            </Tiles.Tile>
          </Tiles.Root>
        </Tiles.Tile>
        <Tiles.Tile
          area="configured"
          stripesProps={{
            angle: '45deg',
            gap: '6px',
            width: '2px',
            color: 'currentColor'
          }}
          className="p-4"
        >
          Configured Stripes
        </Tiles.Tile>
      </Tiles.Root>
    </section>
  )
}

export function TilesThemeMatrix() {
  return (
    <div className="grid gap-8">
      <div className="light bg-background p-4 text-foreground">
        <ThemeSample label="Light surroundings" />
      </div>
      <div className="dark bg-background p-4 text-foreground">
        <ThemeSample label="Dark surroundings" />
      </div>
    </div>
  )
}
```

### EX-004 - Sémantique HTML et conservation de l’état

Context: Le consommateur utilise des éléments `section` et `article` et veut
garder le focus et l’état local lorsque l’ordre visuel change.

Expected behavior: Un cadre bordé avec une marge intérieure porte la poignée
de redimensionnement horizontal et son défilement. Root le remplit et rend
la `section` fournie. Chaque tuile rend l’`article` fourni. À partir de `sm`,
l’action précède visuellement le compteur, qui reste premier dans le DOM.
Redimensionner le cadre conserve le focus sur le bouton actif et la valeur
du compteur. Tiles n’ajoute ni rôle de grille ni interaction clavier.

Covers: UC-003, UC-005, UC-008, UC-012, UC-013, UC-014

```tsx
import type { TilesLayout } from '@powercoach/ui'
import { Tiles } from '@powercoach/ui'
import { useState } from 'react'

const semanticLayout = {
  base: [['counter'], ['action']],
  sm: [['action', 'counter']]
} satisfies TilesLayout<'counter' | 'action'>

export function SemanticStatefulTiles() {
  const [count, setCount] = useState(0)

  return (
    <div className="h-64 w-[42rem] max-w-full min-w-64 resize-x overflow-auto border-8 border-border p-8">
      <Tiles.Root
        layout={semanticLayout}
        render={<section aria-labelledby="tile-section-title" />}
        className="h-full w-full"
      >
        <Tiles.Tile
          area="counter"
          render={<article aria-labelledby="tile-section-title" />}
          className="p-4"
        >
          <h2 id="tile-section-title">Persistent counter</h2>
          <button type="button" onClick={() => setCount((value) => value + 1)}>
            Count {count}
          </button>
        </Tiles.Tile>
        <Tiles.Tile area="action" render={<article />} className="p-4">
          <h2>Focused action</h2>
          <button type="button">Keep focus while resizing</button>
        </Tiles.Tile>
      </Tiles.Root>
    </div>
  )
}
```

### EX-005 - Erreur de matrice

Context: Le consommateur veut repérer une zone qui ne forme pas un rectangle
continu.

Expected behavior: La zone `main` forme un L dans `base`. Tiles lève une
`Error` descriptive avant de sélectionner ou d’animer la configuration.
Le composant de capture d’erreur affiche un message qui identifie `base` et
`main`. Tiles ne répare pas la matrice.

Covers: UC-002, UC-015

```tsx
import type { TilesLayout } from '@powercoach/ui'
import { Tiles } from '@powercoach/ui'
import { Component, type ReactNode } from 'react'

const invalidLayout = {
  base: [
    ['main', 'main'],
    ['main', 'aside']
  ]
} satisfies TilesLayout<'main' | 'aside'>

class ExampleErrorBoundary extends Component<{ children: ReactNode }, { message: string | null }> {
  state = { message: null }

  static getDerivedStateFromError(error: unknown) {
    return {
      message: error instanceof Error ? error.message : 'Unknown Tiles error'
    }
  }

  render() {
    if (this.state.message) {
      return <output>{this.state.message}</output>
    }

    return this.props.children
  }
}

export function InvalidTilesMatrix() {
  return (
    <ExampleErrorBoundary>
      <Tiles.Root layout={invalidLayout} className="h-48">
        <Tiles.Tile area="main">Main</Tiles.Tile>
        <Tiles.Tile area="aside">Aside</Tiles.Tile>
      </Tiles.Root>
    </ExampleErrorBoundary>
  )
}
```

### EX-006 - Gel d’une disposition adaptative

Context: Le consommateur maintient la matrice courante pendant un
redimensionnement ou un remplacement de `layout` puis reprend la dernière
configuration valide à la taille disponible.

Expected behavior: Un cadre bordé avec une marge intérieure porte la poignée
de redimensionnement horizontal et son défilement. Root le remplit et choisit
sa matrice initiale normalement. Pendant le gel, un redimensionnement conserve
la matrice et `data-layout`. Dans cet exemple sans `tracks`, les proportions
restent constantes. Les rectangles suivent Root sans transition, indicateur de
mouvement, dépassement géométrique ni barre de défilement due à Tiles.

Chaque remplacement de `layout` est validé immédiatement. Seule la dernière
configuration valide attend. Un gel demandé pendant le mouvement laisse la
transition atteindre sa cible proportionnelle, puis fige la matrice atteinte
sans deuxième transition. Le dégel sélectionne la matrice de la dernière
configuration valide à la largeur courante. La transition CSS de `200ms`
concerne uniquement les rectangles qui changent. Changer la provenance de
`data-layout` à géométrie identique ne signale aucun mouvement. Un dégel
avant la fin de la transition permet de la réorienter.

Covers: UC-003, UC-005, UC-006, UC-007, UC-014, UC-016, UC-018

```tsx
import type { TilesLayout } from '@powercoach/ui'
import { Tiles } from '@powercoach/ui'
import { useState } from 'react'

const frozenLayout = {
  base: [['main'], ['aside']],
  sm: [['main', 'aside']]
} satisfies TilesLayout<'main' | 'aside'>

const alternateFrozenLayout = {
  base: [['aside'], ['main']],
  sm: [['aside', 'main']]
} satisfies TilesLayout<'main' | 'aside'>

function FrozenTileMotionProbe() {
  return <span className="hidden text-xs group-data-[moving]/tile:inline">moving</span>
}

export function FrozenResponsiveTiles() {
  const [frozen, setFrozen] = useState(true)
  const [alternate, setAlternate] = useState(false)

  return (
    <div className="grid gap-3">
      <div className="flex gap-3">
        <button type="button" onClick={() => setFrozen((value) => !value)}>
          {frozen ? 'Resume responsive reflow' : 'Freeze responsive reflow'}
        </button>
        <button type="button" onClick={() => setAlternate((value) => !value)}>
          {alternate ? 'Use original layout' : 'Use alternate layout'}
        </button>
      </div>
      <output>
        {frozen ? 'Frozen' : 'Responsive'} ·{' '}
        {alternate ? 'alternate layout prop' : 'original layout prop'}
      </output>
      <div className="h-64 w-[42rem] max-w-full min-w-64 resize-x overflow-auto border-8 border-border p-8">
        <Tiles.Root
          layout={alternate ? alternateFrozenLayout : frozenLayout}
          frozen={frozen}
          className="group/freeze h-full w-full"
        >
          <Tiles.Tile area="main" className="group/tile p-4">
            Main
            {' · '}
            <span className="hidden group-data-[layout=base]/freeze:inline">base</span>
            <span className="hidden group-data-[layout=sm]/freeze:inline">sm</span>
            {' · '}
            <FrozenTileMotionProbe />
          </Tiles.Tile>
          <Tiles.Tile area="aside" className="group/tile p-4">
            Aside <FrozenTileMotionProbe />
          </Tiles.Tile>
        </Tiles.Root>
      </div>
    </div>
  )
}
```

### EX-007 - Épaisseur des bordures et des séparateurs

Context: Le consommateur compare les épaisseurs disponibles, retire un
réseau entier et donne à un Root imbriqué des séparateurs plus épais que
ceux du parent.

Expected behavior: Les cinq exemples utilisent `border-border` avec des
épaisseurs de `0px`, `1px`, `2px`, `4px` et `8px`. À zéro, le périmètre et
les séparateurs disparaissent. L’exemple imbriqué présente un périmètre et
un séparateur de `2px` sur le parent. Une seule bordure de `2px` entoure la
zone imbriquée, qui conserve son séparateur interne de `4px` sans ajouter de
périmètre de `4px`.

Covers: UC-009, UC-017

```tsx
import type { TilesLayout } from '@powercoach/ui'
import { Tiles } from '@powercoach/ui'

const borderLayout = {
  base: [['left', 'right']]
} satisfies TilesLayout<'left' | 'right'>

const nestedBorderLayout = {
  base: [['nested', 'aside']]
} satisfies TilesLayout<'nested' | 'aside'>

const innerBorderLayout = {
  base: [['top'], ['bottom']]
} satisfies TilesLayout<'top' | 'bottom'>

const borderWidths = [0, 1, 2, 4, 8] as const

export function ConfigurableTilesBorders() {
  return (
    <div className="grid gap-6">
      {borderWidths.map((border) => (
        <section key={border}>
          <h2>Border {border}px</h2>
          <Tiles.Root layout={borderLayout} border={border} className="h-20">
            <Tiles.Tile area="left" className="p-4">
              Left
            </Tiles.Tile>
            <Tiles.Tile area="right" className="p-4">
              Right
            </Tiles.Tile>
          </Tiles.Root>
        </section>
      ))}

      <section>
        <h2>Nested border networks</h2>
        <Tiles.Root layout={nestedBorderLayout} border={2} className="h-40">
          <Tiles.Tile area="nested">
            <Tiles.Root layout={innerBorderLayout} border={4} className="h-full w-full">
              <Tiles.Tile area="top" className="p-4">
                Top
              </Tiles.Tile>
              <Tiles.Tile area="bottom" className="p-4">
                Bottom
              </Tiles.Tile>
            </Tiles.Root>
          </Tiles.Tile>
          <Tiles.Tile area="aside" className="p-4">
            Aside
          </Tiles.Tile>
        </Tiles.Root>
      </section>
    </div>
  )
}
```

### EX-008 - Défilement et changement de type de tuile

Context: Un historique doit défiler sur les deux axes dans sa zone tandis
que la synthèse reste une tuile ordinaire. Le consommateur compare aussi le
cycle de vie des deux types de tuiles.

Expected behavior: `history` suit les mêmes règles de matrice, séparateurs,
thème et mouvement que `summary`. Avec ScrollableTile, la surface commune
expose `data-area`, les attributs de dépassement et les variables de taille
du coin de ScrollArea. Le défilement natif à la souris, au clavier ou au
toucher utilise les barres superposées de ScrollArea. Les rayures restent
fixes. Les indicateurs de dépassement suivent les attributs de ScrollArea
sans changer la disposition ni le mouvement de Tiles.

Sélectionner la tuile ordinaire remplace le type de composant, retire
ScrollArea et remonte les descendants de l’historique. Le compteur local
revient à zéro. Le focus, l’identité de la ref et la position de défilement
ne sont pas conservés. Revenir à ScrollableTile crée une nouvelle zone de
défilement à sa position initiale.

Covers: UC-001, UC-007, UC-008, UC-009, UC-010, UC-011, UC-012, UC-013, UC-014, UC-019

```tsx
import type { TilesLayout } from '@powercoach/ui'
import { Tiles } from '@powercoach/ui'
import { useState } from 'react'

const scrollableLayout = {
  base: [['history'], ['summary']],
  sm: [['history', 'summary']]
} satisfies TilesLayout<'history' | 'summary'>

function HistoryContent() {
  const [count, setCount] = useState(0)

  return (
    <div className="grid h-[30rem] w-[36rem] content-start gap-4 p-4">
      <button type="button" onClick={() => setCount((value) => value + 1)}>
        Local count {count}
      </button>
      {Array.from({ length: 16 }, (_, index) => (
        <p className="m-0" key={index}>
          Training history entry {index + 1}
        </p>
      ))}
    </div>
  )
}

export function ScrollableTilesSurface() {
  const [scrollable, setScrollable] = useState(true)

  return (
    <div className="grid gap-3">
      <button type="button" onClick={() => setScrollable((value) => !value)}>
        {scrollable ? 'Use normal Tile' : 'Use ScrollableTile'}
      </button>
      <output>{scrollable ? 'ScrollableTile mounted' : 'Normal Tile mounted'}</output>
      <Tiles.Root layout={scrollableLayout} className="h-64 w-full">
        {scrollable ? (
          <Tiles.ScrollableTile area="history" stripesProps className="group/history">
            <div className="relative">
              <p className="m-0 p-4 text-xs">
                <span className="hidden group-data-[has-overflow-x]/history:inline">
                  horizontal overflow
                </span>
                {' · '}
                <span className="hidden group-data-[has-overflow-y]/history:inline">
                  vertical overflow
                </span>
              </p>
              <HistoryContent />
            </div>
          </Tiles.ScrollableTile>
        ) : (
          <Tiles.Tile area="history" stripesProps>
            <HistoryContent />
          </Tiles.Tile>
        )}
        <Tiles.Tile area="summary" className="p-4">
          Summary
        </Tiles.Tile>
      </Tiles.Root>
    </div>
  )
}
```

### EX-009 - Dimensions fixes et partage de l’espace disponible

Context: Un tableau de bord réserve une largeur au profil et une hauteur
aux en-têtes. L’historique défilant occupe tout l’espace restant. Les deux
boutons permettent de modifier les dimensions et de geler la disposition.

Expected behavior: Le cadre initial de `842 × 362px` donne à Root une boîte
de contenu de `840 × 360px` avec sa bordure par défaut. Dès la première image
en `lg`, le profil mesure `240 × 64px`. Les deux autres colonnes mesurent
`300px` chacune. L’historique qui les traverse mesure `600 × 296px`. Le
séparateur est inclus dans la dimension attribuée. Le contenu de l’historique
peut défiler sans agrandir sa zone.

La poignée du cadre ajuste les deux axes. À matrice et réglages constants,
seules les parts flexibles suivent la place disponible, sans mouvement
signalé. Sous `lg`, `base` garde deux colonnes égales et fixe uniquement la
hauteur de la première ligne. Les libellés indiquent la matrice active,
le mouvement de Root et les règles demandées.

À la taille initiale, changer les tailles porte le profil à `180 × 96px` et
l’historique à `660 × 264px` avec la transition CSS habituelle. Geler puis
changer les tailles et franchir le seuil conserve la matrice et les tailles
fixes engagées. Le reste s’ajuste au cadre. Au dégel, les dernières tailles
demandées s’appliquent à la matrice sélectionnée à la largeur courante.

Covers: UC-003, UC-005, UC-006, UC-007, UC-009, UC-014, UC-016, UC-018, UC-019, UC-020, UC-021

```tsx
import type { TilesLayout, TilesTracks } from '@powercoach/ui'
import { Tiles } from '@powercoach/ui'
import { useState } from 'react'

const layout = {
  base: [
    ['profile', 'profile'],
    ['today', 'week'],
    ['menu', 'menu'],
    ['history', 'history']
  ],
  lg: [
    ['profile', 'today', 'week'],
    ['menu', 'history', 'history']
  ]
} as const satisfies TilesLayout

const normal = {
  base: { rows: [64, 'fill', 'fill', 'fill'] },
  lg: { columns: [240, 'fill', 'fill'], rows: [64, 'fill'] }
} as const satisfies TilesTracks

const alternate = {
  base: { rows: [96, 'fill', 'fill', 'fill'] },
  lg: { columns: [180, 'fill', 'fill'], rows: [96, 'fill'] }
} as const satisfies TilesTracks

export function SizedTiles() {
  const [frozen, setFrozen] = useState(false)
  const [changed, setChanged] = useState(false)

  return (
    <div>
      <button type="button" onClick={() => setFrozen((value) => !value)}>
        {frozen ? 'Dégeler' : 'Geler'}
      </button>
      <button type="button" onClick={() => setChanged((value) => !value)}>
        Changer les tailles
      </button>
      <output>{changed ? 'Tailles alternatives demandées' : 'Tailles initiales demandées'}</output>
      <div
        className="resize overflow-auto"
        style={{ width: 842, height: 362, minWidth: 320, minHeight: 240 }}
      >
        <Tiles.Root
          layout={layout}
          tracks={changed ? alternate : normal}
          frozen={frozen}
          className="group/tiles h-full w-full"
        >
          <Tiles.Tile area="profile">
            Profil · <span className="hidden group-data-[layout=base]/tiles:inline">base</span>
            <span className="hidden group-data-[layout=lg]/tiles:inline">lg</span>
            <span className="hidden group-data-[animating]/tiles:inline"> · en mouvement</span>
          </Tiles.Tile>
          <Tiles.Tile area="today">Jour</Tiles.Tile>
          <Tiles.Tile area="week">Semaine</Tiles.Tile>
          <Tiles.Tile area="menu">Menu</Tiles.Tile>
          <Tiles.ScrollableTile area="history">
            <div className="h-[40rem]">Historique</div>
          </Tiles.ScrollableTile>
        </Tiles.Root>
      </div>
    </div>
  )
}
```

### EX-010 - Axe dynamique sans part flexible

Context: Une configuration construite à l’exécution fournit autant de
largeurs que de colonnes, mais aucune valeur `'fill'`. Le type du tableau
autorise cette valeur sans en garantir la présence.

Expected behavior: Avant toute sélection ou transition, Tiles lève une
`Error`. Le message affiché identifie `base`, `columns` et l’absence de
`'fill'`. La même erreur dans un tuple littéral directement passé à Root est
déjà détectée par TypeScript.

Covers: UC-022

```tsx
import type { TilesTrack } from '@powercoach/ui'
import { Tiles } from '@powercoach/ui'
import { Component, type ReactNode } from 'react'

class TrackErrorBoundary extends Component<{ children: ReactNode }, { message: string | null }> {
  state = { message: null }

  static getDerivedStateFromError(error: Error) {
    return { message: error.message }
  }

  render() {
    return this.state.message ? <output>{this.state.message}</output> : this.props.children
  }
}

export function MissingFlexibleColumn() {
  const columns: TilesTrack[] = [240, 160]

  return (
    <TrackErrorBoundary>
      <Tiles.Root
        layout={{ base: [['menu', 'main']] }}
        tracks={{ base: { columns } }}
        className="h-48"
      >
        <Tiles.Tile area="menu">Menu</Tiles.Tile>
        <Tiles.Tile area="main">Contenu</Tiles.Tile>
      </Tiles.Root>
    </TrackErrorBoundary>
  )
}
```

### EX-011 - Garder le séparateur sans contour extérieur

Context: Un seul `Tiles.Root` place une barre de `48px` au-dessus du contenu
ou à sa gauche. Le curseur règle la largeur du composant de part et d’autre
du seuil `lg` de `32rem`.

Expected behavior: Sous `32rem`, la zone `sidebar` occupe toute la largeur.
Le séparateur horizontal de `1px` est inclus au bas de ses `48px` de hauteur.
À `32rem` exactement et au-delà, `sidebar` occupe toute la hauteur. Le
séparateur vertical de `1px` est inclus à droite de ses `48px` de largeur.
Dans les deux cas, `content` commence à `48px` et remplit le reste de la
surface. Aucun contour ni espace réservé n’entoure les deux tuiles.

Franchir le seuil dans les deux sens déclenche la transition CSS habituelle.
Les tuiles peuvent se chevaucher ou laisser un espace pendant le mouvement.
Au repos, la frontière entre les deux zones mesure toujours `1px`.

Covers: UC-023

```tsx
import type { TilesLayout, TilesTracks } from '@powercoach/ui'
import { Tiles } from '@powercoach/ui'
import { useState } from 'react'

const layout = {
  base: [['sidebar'], ['content']],
  lg: [['sidebar', 'content']]
} as const satisfies TilesLayout

const tracks = {
  base: { rows: [48, 'fill'] },
  lg: { columns: [48, 'fill'] }
} as const satisfies TilesTracks

export function TilesWithoutPerimeter() {
  const [width, setWidth] = useState(28)

  return (
    <div className="grid gap-3">
      <label>
        Largeur
        <input
          type="range"
          min={24}
          max={40}
          value={width}
          onChange={(event) => setWidth(event.currentTarget.valueAsNumber)}
        />
      </label>
      <output>{width} rem</output>
      <Tiles.Root
        layout={layout}
        tracks={tracks}
        hidePerimeter
        style={{ width: `${width}rem`, height: '20rem' }}
      >
        <Tiles.Tile area="sidebar">Barre</Tiles.Tile>
        <Tiles.Tile area="content">Contenu</Tiles.Tile>
      </Tiles.Root>
    </div>
  )
}
```

## Root

`Tiles.Root` gère une disposition adaptative et les tuiles directes
enregistrées jusqu’à la frontière du prochain Root imbriqué. Il rend un
`div` par défaut.

### Props

```ts
type TilesArea = string

type TilesContainerBreakpoint =
  | '3xs'
  | '2xs'
  | 'xs'
  | 'sm'
  | 'md'
  | 'lg'
  | 'xl'
  | '2xl'
  | '3xl'
  | '4xl'
  | '5xl'
  | '6xl'
  | '7xl'

type TilesLayoutKey = 'base' | TilesContainerBreakpoint

type TilesMatrix<Area extends TilesArea = TilesArea> = readonly (readonly Area[])[]

type TilesLayout<Area extends TilesArea = TilesArea> = Readonly<
  { base: TilesMatrix<Area> } & Partial<Record<TilesContainerBreakpoint, TilesMatrix<Area>>>
>

type TilesTrack = number | 'fill'
type TilesTrackAxis = readonly TilesTrack[]
type TilesTrackSet = Readonly<{
  columns?: TilesTrackAxis
  rows?: TilesTrackAxis
}>
type TilesTracks = Readonly<Partial<Record<TilesLayoutKey, TilesTrackSet>>>

type TilesTheme = 'inherit' | 'inverse'

interface TilesRootProps<
  Area extends TilesArea = TilesArea,
  T extends TilesTracks = TilesTracks
> extends useRender.ComponentProps<'div', Record<string, never>> {
  layout: TilesLayout<Area>
  tracks?: T & TilesCheckedTracks<NoInfer<T>>
  frozen?: boolean
  border?: 0 | 1 | 2 | 4 | 8
  hidePerimeter?: boolean
  theme?: TilesTheme
}
```

Ces types sont exportés par `@powercoach/ui`. La signature suivante précise
le contrôle de `tracks` sur `Tiles.Root` et `TilesRoot`. Les types auxiliaires
`TilesFillFlags`, `TilesCheckedAxis`, `TilesCheckedSet` et `TilesCheckedTracks`
illustrent ce contrôle et ne font pas partie des exports publics.

```ts
type TilesFillFlags<X extends TilesTrackAxis> = {
  [I in keyof X]: [X[I]] extends ['fill'] ? true : false
}

type TilesCheckedAxis<X> = X extends TilesTrackAxis
  ? number extends X['length']
    ? 'fill' extends X[number]
      ? X
      : never
    : true extends TilesFillFlags<X>[number]
      ? X
      : never
  : X

type TilesCheckedSet<S> = {
  [A in keyof S]: A extends keyof TilesTrackSet ? TilesCheckedAxis<S[A]> : never
}

type TilesCheckedTracks<T> = {
  [K in keyof T]: K extends TilesLayoutKey ? TilesCheckedSet<T[K]> : never
}

declare function TilesRoot<
  Area extends TilesArea = TilesArea,
  const T extends TilesTracks = TilesTracks
>(props: TilesRootProps<Area, T>): React.ReactElement
```

| Prop                   | Type                                                                  | Défaut      | Description                                                                                                                                                                                                                             |
| ---------------------- | --------------------------------------------------------------------- | ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `layout`               | `TilesLayout<Area>`                                                   | Obligatoire | Matrices de zones des tuiles directes. `base` est obligatoire. Chaque matrice fournie prend effet à son seuil inclusif.                                                                                                                 |
| `tracks`               | `T & TilesCheckedTracks<NoInfer<T>>`                                  | `undefined` | Largeurs `columns` et hauteurs `rows` par clé de `layout`. Un axe omis se partage en parts égales.                                                                                                                                      |
| `frozen`               | `boolean`                                                             | `undefined` | `true` conserve la matrice, `data-layout` et les règles de taille engagées malgré les redimensionnements et les remplacements valides de `layout` ou `tracks`. `false` et `undefined` activent ou rétablissent la sélection adaptative. |
| `border`               | `0 \| 1 \| 2 \| 4 \| 8`                                               | `1`         | Épaisseur Tailwind des séparateurs et du périmètre éventuel en pixels. `0` supprime le réseau entier.                                                                                                                                   |
| `hidePerimeter`        | `boolean`                                                             | `false`     | Retire les quatre bordures extérieures sans réserver d’espace ni modifier les séparateurs internes.                                                                                                                                     |
| `theme`                | `"inherit" \| "inverse"`                                              | `"inherit"` | Conserve ou inverse le thème environnant pour Root et ses descendants.                                                                                                                                                                  |
| `children`             | `React.ReactNode`                                                     | Aucun       | Enfants directs `Tiles.Tile` ou `Tiles.ScrollableTile`. Un Root imbriqué dans l’un ou l’autre type délimite son propre enregistrement.                                                                                                  |
| `render`               | `ReactElement \| ((props: HTMLProps, state: object) => ReactElement)` | Aucun       | Remplace le `div` selon les règles `useRender` de Base UI. Root ne définit aucun champ d’état public pour `render`.                                                                                                                     |
| `className`            | `string`                                                              | Aucun       | Ajoute les classes du consommateur, notamment les dimensions et le traitement du dépassement. Tiles se réserve le positionnement, le confinement, les séparateurs et les transitions nécessaires.                                       |
| `style`                | `React.CSSProperties`                                                 | Aucun       | Applique les styles et permet de définir les variables CSS publiques de Tiles. Les déclarations en conflit avec la géométrie ou les transitions de Tiles ne sont pas prises en charge.                                                  |
| Props natives de `div` | `React.ComponentPropsWithRef<"div">`                                  | Aucune      | Transmet les attributs natifs, événements, attributs ARIA et `data-*` et la ref. Les attributs gérés par Root restent prioritaires.                                                                                                     |

Les clés de `TilesLayout` et `TilesTracks` omettent le préfixe `@` des
requêtes de conteneur Tailwind. Par exemple, `md` représente le seuil `@md`.
L’union de `border` est exhaustive. Tiles ne valide pas à l’exécution les
valeurs de `border` hors du contrat TypeScript.

Pour bénéficier du contrôle de `'fill'` sur un littéral, passer `tracks`
directement en JSX ou conserver les tuples avec `as const satisfies TilesTracks`,
comme dans EX-009. Root infère alors les deux paramètres. Avec des paramètres
explicites, utiliser `TilesRootProps<Area, typeof tracks>` ou
`<Tiles.Root<Area, typeof tracks> ... />`. Préciser seulement `Area` garde
le deuxième paramètre par défaut et la compatibilité des usages existants.

Chaque tuple inféré doit garantir `'fill'` à au moins une position, où
qu’elle soit, sans limite de longueur propre à Tiles. `[240, 'fill', 80]` et
`['fill']` conviennent. Un tuple vide, `[240, 80]` ou `[240, valeur]` avec
`valeur` de type `TilesTrack` ne garantit aucune part flexible. Pour un tableau
inféré de longueur inconnue, `readonly number[]` est refusé et
`readonly TilesTrack[]` est accepté. `satisfies TilesTracks` seul vérifie
la forme. Une annotation élargie à `TilesTracks` perd la preuve de présence.
La validation à l’exécution s’applique dans tous les cas.

### Events

Root ne définit aucun événement personnalisé. Il transmet les événements
natifs à l’élément rendu. Le navigateur émet un événement de transition par
propriété. Tiles n’ajoute pas de rappel global de cycle de mouvement.

### Data Attributes

| Attribut                           | Description                                                                                                                                                 |
| ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `data-layout="base" \| breakpoint` | Clé source de la matrice engagée. Si une clé plus large omise hérite de `md`, la valeur reste `md`. Pendant le gel, elle conserve sa valeur jusqu’au dégel. |
| `data-animating`                   | Présent pendant une transition de `left`, `top`, `width` ou `height` gérée par Tiles sur une tuile directe. Un Root imbriqué ne modifie pas cet état.       |

Root garde la priorité sur toute valeur fournie pour ces attributs.

### CSS Variables

| Variable                  | Défaut                           | Description                                                                                                   |
| ------------------------- | -------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `--tiles-layout-duration` | `200ms`                          | Durée héritée par les tuiles directes et les Root imbriqués. Accepte une durée CSS valide positive ou nulle.  |
| `--tiles-layout-easing`   | `cubic-bezier(0.22, 1, 0.36, 1)` | Courbe héritée par les tuiles directes et les Root imbriqués. Accepte une fonction d’accélération CSS valide. |

Le consommateur peut définir ces variables via `className` ou `style` sur
Root. La réduction des animations ramène la durée effective à zéro quelle
que soit la valeur configurée.

## Tile

`Tiles.Tile` représente une zone stable du Root le plus proche. Elle rend son
contenu une seule fois dans un `div` par défaut. Son rectangle utilise les
couleurs sémantiques `background` et `foreground` de son thème effectif.

### Props

```ts
type TilesTileStripesProps = Pick<StripesProps, 'angle' | 'color' | 'gap' | 'width'>

interface TilesTileProps<Area extends TilesArea = TilesArea> extends useRender.ComponentProps<
  'div',
  Record<string, never>
> {
  area: Area
  theme?: TilesTheme
  stripesProps?: boolean | TilesTileStripesProps
}
```

`@powercoach/ui` exporte `TilesTileProps` et `TilesTileStripesProps`.

| Prop                   | Type                                                                  | Défaut      | Description                                                                                                                                                                         |
| ---------------------- | --------------------------------------------------------------------- | ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `area`                 | `Area`                                                                | Obligatoire | Identité non vide, sensible à la casse, présente à l’identique dans chaque matrice et stable tant que la tuile est montée.                                                          |
| `theme`                | `"inherit" \| "inverse"`                                              | `"inherit"` | Conserve ou inverse le thème du Root le plus proche pour la surface, ses descendants et les éventuelles rayures.                                                                    |
| `stripesProps`         | `boolean \| TilesTileStripesProps`                                    | `undefined` | `undefined` et `false` omettent les rayures. `true` utilise les valeurs par défaut de Stripes. Un objet transmet les propriétés visuelles admises.                                  |
| `children`             | `React.ReactNode`                                                     | Aucun       | Contenu rendu une fois au-dessus des éventuelles rayures.                                                                                                                           |
| `render`               | `ReactElement \| ((props: HTMLProps, state: object) => ReactElement)` | Aucun       | Remplace le `div` selon les règles `useRender` de Base UI. Tile ne définit aucun champ d’état public pour `render`.                                                                 |
| `className`            | `string`                                                              | Aucun       | Ajoute les classes du consommateur. Tiles se réserve le positionnement, le confinement, la coordination des séparateurs, les couches et les transitions géométriques.               |
| `style`                | `React.CSSProperties`                                                 | Aucun       | Applique les styles du consommateur. Les déclarations en conflit avec `left`, `top`, `width`, `height`, le positionnement ou les transitions de Tiles ne sont pas prises en charge. |
| Props natives de `div` | `React.ComponentPropsWithRef<"div">`                                  | Aucune      | Transmet les attributs natifs, événements, attributs ARIA et `data-*` et la ref. Les attributs gérés par Tile restent prioritaires.                                                 |

Pour changer l’identité logique d’une tuile montée, le consommateur fournit
une nouvelle `area` et une nouvelle `key` React qui provoque son remontage.

La forme objet de `stripesProps` exclut les props Stripes `children`, `render`,
`className`, `style`, les événements natifs, `role`, `tabIndex`, les attributs
ARIA, la ref et les attributs `data-*`. Tiles gère la structure, la géométrie,
les interactions et l’accessibilité de cette couche décorative.

### Events

Tile ne définit aucun événement personnalisé. Elle transmet les événements
natifs à l’élément rendu. Le navigateur émet les événements de transition
par propriété.

### Data Attributes

| Attribut      | Description                                                                                                           |
| ------------- | --------------------------------------------------------------------------------------------------------------------- |
| `data-area`   | Contient toujours l’identité publique exacte `area`.                                                                  |
| `data-moving` | Présent pendant une transition de `left`, `top`, `width` ou `height` gérée par Tiles vers le dernier rectangle cible. |

Tile garde la priorité sur toute valeur fournie pour ces attributs.

### CSS Variables

Tile hérite de `--tiles-layout-duration` et `--tiles-layout-easing` de Root.
Elle ne définit aucune variable CSS publique supplémentaire.

## ScrollableTile

`Tiles.ScrollableTile` est un type de composant distinct. Elle occupe une zone
stable du Root le plus proche et compose toujours le composant public
ScrollArea. Son élément extérieur est à la fois la surface positionnée de la
tuile et la racine de ScrollArea. Le Viewport interne assure le défilement
natif et son Content reçoit les enfants du consommateur.

### Props

```ts
type TilesScrollableTileProps<Area extends TilesArea = TilesArea> = TilesTileProps<Area>
```

`@powercoach/ui` exporte `TilesScrollableTileProps`.

| Prop                   | Type                                                                  | Défaut      | Description                                                                                                                                                                            |
| ---------------------- | --------------------------------------------------------------------- | ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `area`                 | `Area`                                                                | Obligatoire | Identité non vide, sensible à la casse, présente à l’identique dans chaque matrice et stable tant que ScrollableTile est montée.                                                       |
| `theme`                | `"inherit" \| "inverse"`                                              | `"inherit"` | Conserve ou inverse le thème du Root le plus proche pour la surface commune, les descendants de ScrollArea, les enfants et les éventuelles rayures.                                    |
| `stripesProps`         | `boolean \| TilesTileStripesProps`                                    | `undefined` | Même contrat que Tile. La couche décorative reste fixe hors du Viewport défilant.                                                                                                      |
| `children`             | `React.ReactNode`                                                     | Aucun       | Contenu rendu une fois dans le Content interne de ScrollArea.                                                                                                                          |
| `render`               | `ReactElement \| ((props: HTMLProps, state: object) => ReactElement)` | Aucun       | Remplace la surface commune à Tiles et ScrollArea selon les règles `useRender` de Base UI. L’état fourni reste l’objet vide de Tiles.                                                  |
| `className`            | `string`                                                              | Aucun       | Ajoute les classes à la surface commune. Le positionnement, le confinement, les séparateurs, les couches, les transitions géométriques et la structure de défilement restent réservés. |
| `style`                | `React.CSSProperties`                                                 | Aucun       | Applique les styles à la surface commune. Les déclarations en conflit avec la géométrie, les transitions ou la structure de défilement ne sont pas prises en charge.                   |
| Props natives de `div` | `React.ComponentPropsWithRef<"div">`                                  | Aucune      | Transmet à la surface commune les attributs natifs, événements, attributs ARIA et `data-*` et la ref. Les attributs gérés par ScrollableTile restent prioritaires.                     |

ScrollableTile exclut les réglages propres à ScrollArea comme
`overflowEdgeThreshold`, les fonctions d’état pour `className` ou `style`,
les props des parties internes et les props ou la ref du Viewport.
Comme pour Tile, changer l’identité logique d’une ScrollableTile montée
demande une nouvelle `area` et une nouvelle `key` React.

Passer de `Tiles.Tile` à `Tiles.ScrollableTile` ou inversement change le type
d’élément React. React remonte la surface et ses descendants. Tiles ne conserve
alors ni le focus, ni l’état local, ni l’identité de la ref, ni la position de
défilement. Une nouvelle ScrollableTile part de la position native initiale.

### Events

ScrollableTile ne définit aucun événement personnalisé. Elle transmet les
événements natifs à la surface extérieure commune. Le Viewport interne
n’est pas une cible publique d’événements ou de ref. ScrollableTile ne
propose aucune API impérative de défilement.

### Data Attributes

La surface commune expose les attributs de Tile et ceux de la racine de
ScrollArea.

| Attribut                | Description                                                                                                           |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `data-area`             | Contient toujours l’identité publique exacte `area`.                                                                  |
| `data-moving`           | Présent pendant une transition de `left`, `top`, `width` ou `height` gérée par Tiles vers le dernier rectangle cible. |
| `data-has-overflow-x`   | Le contenu dépasse la largeur du Viewport interne.                                                                    |
| `data-has-overflow-y`   | Le contenu dépasse la hauteur du Viewport interne.                                                                    |
| `data-overflow-x-start` | Du contenu reste hors champ au début de l’axe horizontal.                                                             |
| `data-overflow-x-end`   | Du contenu reste hors champ à la fin de l’axe horizontal.                                                             |
| `data-overflow-y-start` | Du contenu reste hors champ au début de l’axe vertical.                                                               |
| `data-overflow-y-end`   | Du contenu reste hors champ à la fin de l’axe vertical.                                                               |
| `data-scrolling`        | L’utilisateur fait défiler le contenu dans ScrollableTile.                                                            |

ScrollableTile garde la priorité sur toute valeur fournie pour ces attributs.
L’état de ScrollArea ne s’ajoute pas au deuxième argument de `render`.

### CSS Variables

La surface commune hérite des variables de mouvement de Tiles et expose les
variables de taille du coin de la racine de ScrollArea.

| Variable                      | Description                                           |
| ----------------------------- | ----------------------------------------------------- |
| `--tiles-layout-duration`     | Durée héritée des transitions géométriques de Tiles.  |
| `--tiles-layout-easing`       | Courbe héritée des transitions géométriques de Tiles. |
| `--scroll-area-corner-height` | Hauteur de l’intersection des barres de défilement.   |
| `--scroll-area-corner-width`  | Largeur de l’intersection des barres de défilement.   |

ScrollableTile n’expose pas les variables de distance de dépassement propres
au Viewport de ScrollArea et ne définit aucune autre variable de défilement.

## Accessibility

Root et les tuiles rendent par défaut des `div` sans rôle. Tiles n’ajoute
aucun rôle `grid`, `row`, `gridcell`, `list` ou autre sémantique ARIA
composite, ni comportement clavier.

Les attributs natifs, `data-*` et ARIA sont transmis à l’élément rendu, à
l’exception des attributs réservés à Tiles. Un élément ou composant fourni
par `render` doit transmettre la ref et les props reçues. Le consommateur
garantit les relations entre éléments, la sémantique native, les libellés et
la validité du contenu HTML.

Les changements de matrice préservent l’ordre du DOM et des tabulations.
Le consommateur garde un ordre de lecture et de navigation cohérent pour
toutes les matrices. Tiles ne compense pas une contradiction avec l’ordre
visuel au moyen de `tabIndex`, `aria-flowto` ou d’un autre mécanisme.

Tiles modifie la géométrie des mêmes éléments montés. Le focus, la sélection
et l’état local sont conservés.

Le réseau de séparateurs internes et la couche Stripes sont décoratifs,
`aria-hidden`, hors de l’ordre de tabulation et insensibles au pointeur. Les
enfants de la tuile sont en dehors de la couche masquée, ce qui préserve
leur sémantique.

ScrollableTile conserve le défilement natif et l’accessibilité de ScrollArea.
Le Viewport interne entre dans l’ordre de tabulation uniquement en cas de
dépassement. Il conserve son indicateur natif de focus visible et le
défilement natif au clavier, au pointeur et au toucher. Cette cible de
défilement conditionnelle n’ajoute ni sémantique de grille ni modèle de
navigation propre à Tiles.

## Behavior

### Sélection de la matrice selon la largeur disponible

Chaque Root suit la largeur de sa propre boîte de contenu, hors bordure.
La position de défilement et l’étendue du contenu de ScrollableTile
n’interviennent pas dans cette mesure. Root utilise les seuils de conteneur
de Tailwind 4.

| Clé   | Largeur minimale incluse |
| ----- | ------------------------ |
| `3xs` | `16rem`                  |
| `2xs` | `18rem`                  |
| `xs`  | `20rem`                  |
| `sm`  | `24rem`                  |
| `md`  | `28rem`                  |
| `lg`  | `32rem`                  |
| `xl`  | `36rem`                  |
| `2xl` | `42rem`                  |
| `3xl` | `48rem`                  |
| `4xl` | `56rem`                  |
| `5xl` | `64rem`                  |
| `6xl` | `72rem`                  |
| `7xl` | `80rem`                  |

`base` est obligatoire et s’applique sous le premier seuil fourni. Sinon,
Root sélectionne la matrice fournie dont le seuil est le plus élevé parmi
ceux atteints, égalité comprise. Il n’y a pas d’hystérésis. Une clé omise
hérite de la matrice, des règles de taille et de la valeur `data-layout` de
la clé fournie immédiatement inférieure.

### Largeurs de colonnes et hauteurs de lignes

`tracks` associe des tailles aux clés présentes dans `layout`. Seule
l’entrée de la matrice sélectionnée s’applique. Si une matrice fournie
n’a pas d’entrée dans `tracks`, ses colonnes sont de largeur égale et ses
lignes de hauteur égale, même si une autre matrice a des tailles explicites.
En l’absence de `tracks`, cette règle s’applique à toutes les matrices.

Les axes sont indépendants. `columns` décrit les largeurs dans l’ordre des
colonnes, `rows` les hauteurs dans l’ordre des lignes. Un axe omis revient
à fournir `'fill'` partout sur cet axe. Un axe fourni contient exactement
une valeur par colonne ou ligne, dont au moins une valeur `'fill'`.

- Un nombre fini strictement positif réserve cette dimension en pixels CSS.
- Chaque `'fill'` reçoit une part égale de la place intérieure disponible
  sur l’axe après déduction des dimensions fixes.
- Toutes les cases d’une colonne partagent sa largeur et toutes les cases
  d’une ligne partagent sa hauteur. Une tuile commence après les colonnes
  et lignes qui la précèdent et occupe la somme de celles qu’elle couvre.
  Le contenu ne peut agrandir ni une ligne ni une colonne.

Par exemple, dans une boîte de contenu de `840 × 360px`,
`columns: [240, 'fill', 'fill']` donne `240px`, `300px` et `300px`, et
`rows: [64, 'fill']` donne `64px` et `296px`. Sur la deuxième ligne, une
tuile couvrant les deux dernières colonnes commence à `240px` du bord gauche
et à `64px` du haut et mesure `600 × 296px`. Ces dimensions incluent les
séparateurs attribués à la tuile. Aucune largeur de séparateur supplémentaire
n’est déduite du reste.

Le consommateur garantit une boîte de contenu suffisante pour les dimensions
fixes et les séparateurs dans toutes les dispositions utilisées, y compris
pendant le gel. Un manque de place n’est pas une erreur structurelle de
`tracks`. Le contrat de confinement des rectangles suppose cette condition
remplie.

À matrice et règles engagées constantes, changer la taille de Root conserve
les pixels fixes et recalcule les parts flexibles sur chaque axe. Ce
redimensionnement passif ne déclenche ni transition de Tiles ni `data-moving`
ni `data-animating`. Un remplacement de `tracks` à matrice inchangée suit
les mêmes règles de transition qu’un remplacement de `layout`.

### Gel et reprise de la disposition

`frozen={true}` maintient la matrice engagée, sa clé `data-layout` et ses
règles de taille. Le franchissement d’un seuil ne change aucune de ces valeurs.
Un redimensionnement de Root continue d’ajuster les rectangles selon les
règles engagées, sans lancer de mouvement. Ainsi, une colonne fixe de `240px`
garde cette largeur quand Root passe de `800px` à `600px`. Sur les axes sans
taille explicite, les pourcentages restent constants.

Les rectangles valides utilisent la boîte de bordure et restent dans la boîte
de contenu de Root. Sous la condition de place disponible, le gel ne crée
aucun dépassement géométrique ni barre de défilement. Le consommateur choisit
le traitement d’un éventuel dépassement du contenu des tuiles.

Si le gel est demandé en pleine transition, il attend la fin de cette
transition. La cible engagée, ses règles et `data-layout` restent les mêmes.
Redimensionner Root peut modifier les rectangles en pixels sans choisir une
autre matrice ni réorienter la transition. Une fois la cible atteinte, elle
reste gelée sans nouvelle transition ni nouvel état de mouvement.

Même au montage avec `frozen={true}`, Root sélectionne normalement la première
disposition mesurable. Sa matrice et ses règles sont alors gelées sans
transition.

Pendant le gel, tout changement de `layout` ou de `tracks` entraîne la
validation immédiate de la configuration complète reçue avec les tuiles
directes. Une configuration invalide lève immédiatement une `Error`
descriptive. Seule la dernière combinaison valide de `layout` et `tracks`
attend le dégel. Les autres props, le thème et le contenu restent actifs.

Quand `frozen` repasse à `false` ou `undefined`, Root sélectionne la matrice
à sa largeur intérieure courante dans la dernière configuration valide.
Il engage immédiatement sa clé et ses règles de taille. Seuls les rectangles
qui changent à la taille courante suivent la transition CSS habituelle. Si
les rectangles coïncident, les nouvelles règles s’appliquent sans mouvement,
même si `data-layout` change.

Un dégel avant la fin d’une transition annule le gel en attente. La sélection
reprend et peut réorienter la transition depuis la géométrie atteinte.
Chaque Root se gèle et reprend indépendamment de ses parents et descendants.

Le remplacement simultané de `layout` et de toutes les identités `area` des
tuiles directes pendant le gel ne bénéficie d’aucune garantie supplémentaire
de préservation atomique.

### Validation des matrices, des tailles et des enfants

Tiles valide toute configuration reçue, y compris les matrices inactives et
les remplacements pendant le gel, avec les tuiles directes du Root concerné.

- `base` est présente.
- Chaque matrice contient au moins une ligne non vide. Toutes ses lignes
  comptent le même nombre strictement positif de colonnes.
- Chaque zone est une chaîne non vide, sensible à la casse. Les occurrences
  d’une même zone remplissent son rectangle englobant. Les formes disjointes
  ou en L sont invalides.
- Chaque tuile directe a une `area` unique parmi les deux types de tuiles.
  Chaque matrice contient exactement toutes les zones des tuiles directes.
  L’enregistrement s’arrête au Root imbriqué suivant.
- Chaque clé fournie dans `tracks` correspond à une matrice fournie dans
  `layout`. Une clé qui ne fait qu’hériter d’une autre matrice ne peut pas
  avoir sa propre entrée dans `tracks`.
- Chaque axe fourni est une liste de la longueur exacte attendue, avec au
  moins un `'fill'` et uniquement des `'fill'` ou des nombres finis strictement
  positifs. Zéro, les nombres négatifs, `NaN`, les infinis et les autres
  chaînes, y compris `'240px'`, sont invalides.

TypeScript impose `base`, limite les clés de seuil, conserve les matrices
littérales en lecture seule et permet d’inférer une union commune des zones.
Le contrôle des tuples de `tracks` complète la validation à l’exécution.
La forme rectangulaire, la longueur des lignes, les matrices non vides,
la correspondance et l’unicité des tuiles directes, la stabilité de leur
identité et les règles de taille restent des contraintes à l’exécution.

Une configuration invalide est une erreur de programmation. Dans toutes les
versions, Tiles lève une `Error` descriptive avant de sélectionner ou
d’animer cette configuration. Le message indique la clé et, selon l’erreur,
la zone, l’axe (`columns` ou `rows`) et l’indice en cause. Pour un axe sans
part flexible, il précise l’absence de `'fill'`. Tiles ne propose aucun rappel
de récupération et ne corrige, supprime, duplique ni place automatiquement
une zone invalide.

### Géométrie, imbrication et dimensions fournies par le consommateur

Pour répartir les lignes et positionner les rectangles, Root a besoin d’une
hauteur déterminée non nulle. Les tuiles positionnées en absolu ne donnent
aucune hauteur intrinsèque à Root. Le consommateur fournit une hauteur, un
rapport de forme ou une géométrie équivalente via `className`, `style` ou
la disposition environnante.

Chaque Root délimite la sélection adaptative de ses tuiles directes. Un Root
imbriqué suit la largeur disponible dans la tuile qui le contient et
enregistre uniquement ses propres tuiles directes. Pendant une variation
continue de largeur de la tuile parente, il franchit ses seuils inclusifs
aux largeurs réelles correspondantes et peut changer plusieurs fois de cible.
Les transitions des deux niveaux suivent leurs seuils respectifs et peuvent
se chevaucher.

Le consommateur choisit de masquer, faire défiler ou laisser visible le
contenu qui déborde. Pendant une transition, il peut revenir à la ligne,
être coupé, défiler ou déborder. Root n’impose aucun style de dépassement
ni de défilement. Lorsque le consommateur fournit la place nécessaire, les
rectangles valides restent dans sa boîte de contenu, y compris pendant le
gel. Le contenu et les styles du consommateur peuvent néanmoins déborder.

Root et les tuiles se réservent les propriétés de positionnement, confinement,
séparateurs, couches et transitions nécessaires. Les éléments fournis par
`render` doivent accepter la géométrie positionnée. Les déclarations qui la
remplacent ou modifient ses transitions ne sont pas prises en charge.

### Composition de ScrollableTile et défilement natif

ScrollableTile utilise l’API publique de ScrollArea. Un même élément sert
de tuile positionnée et de racine à ScrollArea. Il porte la géométrie, le
confinement, le thème, les séparateurs, le mouvement, le remplacement par
`render`, les props natives, la ref et les attributs d’état publics. Les
props du consommateur ne sont pas dupliquées sur le Viewport interne.

Le Viewport remplit la surface attribuée à la tuile et assure le défilement
natif. Son Content contient les enfants du consommateur. Un dépassement
horizontal ou vertical active le défilement sur l’axe correspondant.
ScrollArea assemble toujours les deux axes et affiche uniquement les barres
des axes qui débordent. Ses règles de barres superposées, d’interaction
native, de focus, d’accessibilité, d’animation de visibilité et de réduction
des animations s’appliquent.

ScrollableTile occupe le rectangle attribué par la matrice et ses règles de
taille. L’étendue et la position du défilement ne changent ni la matrice, ni
les dimensions attribuées, ni la répartition des séparateurs, ni
`data-layout`, `data-moving` ou `data-animating`. Faire défiler ne crée aucun
mouvement de Tiles. Les barres ne réservent aucun espace et ne modifient pas
la sélection du seuil de Root.

La couche Stripes facultative décore toute la surface derrière le Viewport
et le contenu. Sœur du Viewport, elle reste fixe et n’entre pas dans
l’étendue du défilement. Les zones de défilement imbriquées suivent le
chaînage natif du navigateur. Tiles n’ajoute ni confinement du défilement
ni protocole de coordination.

### Thèmes, rayures et séparateurs

`theme="inherit"` reprend le thème effectif juste à l’extérieur de la partie.
`theme="inverse"` inverse le clair et le sombre pour la partie et ses
descendants jusqu’à la prochaine frontière de thème. La tuile se réfère à
Root et un Root imbriqué à sa tuile parente. Deux inversions successives
rétablissent le thème d’origine.

Changer `theme` ou le thème clair ou sombre environnant recalcule les couleurs
sémantiques sans remonter le contenu. Le contrat porte sur les valeurs de
`background`, `foreground` et des autres couleurs sémantiques, indépendamment
des classes utilisées.

Chaque tuile affiche son fond et son premier plan sémantiques. Sa couche
Stripes facultative, vide, remplit la surface derrière les enfants et hérite
du même thème. `stripesProps={true}` utilise toutes les valeurs par défaut de
Stripes. La forme objet transmet `angle`, `color`, `gap` et `width` à son API
publique. `undefined` et `false` omettent les rayures.

ScrollableTile applique les mêmes règles à sa surface commune. Le ScrollArea
interne n’ajoute ni fond, ni bordure, ni rayon, ni marge intérieure, ni
disposition particulière du contenu.

Par défaut, Root trace au repos un périmètre à angles droits et un seul
exemplaire de chaque frontière interne. `border` règle leur épaisseur en pixels.
La valeur par défaut `1` utilise `border-1` de Tailwind pour le périmètre et
les utilitaires d’un pixel sur les côtés concernés. Les autres valeurs
utilisent `border-0`, `border-2`, `border-4` ou `border-8` et les épaisseurs
latérales correspondantes. Les tuiles ne tracent pas chacune quatre bordures.

`hidePerimeter={true}` retire uniquement le périmètre du Root concerné. Les
quatre côtés ne réservent aucun espace. Les seuils utilisent toute la largeur
disponible et les tuiles se répartissent toute la largeur et toute la hauteur.
À largeur extérieure égale, le retrait du périmètre peut donc faire atteindre
un seuil supérieur. La valeur `false` ou l’omission de la prop conserve les
règles habituelles, y compris pour un Root imbriqué.

`border={0}` supprime le périmètre et tous les séparateurs quelle que soit
la valeur de `hidePerimeter`. À épaisseur positive, chaque tuile directe
porte uniquement les segments nécessaires en fin de bloc et en fin de ligne.
Toute frontière partagée est donc unique.
Le réseau entier utilise `border-border` du thème effectif de son Root, y
compris entre une tuile normale et une tuile inversée.

Un Root imbriqué qui remplit sa tuile supprime son propre périmètre. Le
réseau du parent reste l’unique frontière autour de cette tuile. Le Root
imbriqué conserve ses séparateurs internes à sa propre épaisseur `border`,
même si celle-ci diffère de celle du parent. Chaque Root règle son réseau
indépendamment. La continuité du périmètre suppose que le Root imbriqué
remplisse tout le rectangle attribué.

Le réseau utilise `border-box`. Changer `border` conserve les règles de
taille de la matrice, la répartition des séparateurs et le contrat géométrique
de `left`, `top`, `width` et `height`. À taille extérieure fixe, un périmètre
plus épais réduit la boîte de contenu de Root et peut changer le seuil
inclusif applicable. Tiles n’ajoute aucune compensation.

Pendant une transition qui modifie les frontières, les rectangles peuvent
temporairement se chevaucher ou laisser des espaces. Le réseau ne garantit
pas l’épaisseur configurée à chaque image. Au repos, il retrouve une seule
copie de chaque frontière. En cas de chevauchement, l’ordre du DOM détermine
l’ordre de peinture.

## Motion

Tiles utilise les transitions CSS sans Motion ni mise à l’échelle par
transformation. Lorsqu’une matrice ou ses règles de taille changent, les
tuiles dont le rectangle change effectuent simultanément la transition de
leur géométrie réelle.

| Propriété | Transition                                                |
| --------- | --------------------------------------------------------- |
| `left`    | `var(--tiles-layout-duration) var(--tiles-layout-easing)` |
| `top`     | `var(--tiles-layout-duration) var(--tiles-layout-easing)` |
| `width`   | `var(--tiles-layout-duration) var(--tiles-layout-easing)` |
| `height`  | `var(--tiles-layout-duration) var(--tiles-layout-easing)` |

La durée par défaut est `200ms` et la courbe par défaut est
`cubic-bezier(0.22, 1, 0.36, 1)`. Le texte, les images, les dispositions
imbriquées et les autres contenus se réorganisent selon les dimensions
intermédiaires réelles, sans étirement visuel.

Dès la première image visible, `data-layout` et les rectangles correspondent
à la matrice sélectionnée pour la largeur intérieure de Root et aux tailles
de cette matrice. La première géométrie mesurable s’applique sans transition
ni image intermédiaire, sans passage visible par `base` si un autre seuil
s’applique et sans étape à parts égales si des tailles fixes sont prévues.

La comparaison porte sur les rectangles à la taille courante de Root. Par
exemple, avec `480px` intérieurs, passer de deux colonnes égales à
`[240, 'fill']` ne déclenche aucun mouvement. Un redimensionnement ultérieur
conserve les `240px` de la première colonne et ajuste la seconde.

Si une nouvelle cible interrompt une transition, CSS repart de la géométrie
courante vers la dernière cible. Une tuile en mouvement garde `data-moving`
pendant une réorientation immédiate et le retire quand sa dernière cible
est atteinte. Root garde `data-animating` tant qu’une tuile directe bouge.

Le gel ne suspend, n’annule et ne raccourcit aucune transition en cours.
Elle atteint sa cible selon le cycle normal. Les attributs `data-moving`
restent présents jusqu’à la fin ou l’annulation normale des transitions
gérées par Tiles. `data-animating` reste présent tant qu’au moins une tuile
directe bouge. Les parts flexibles de la cible continuent de suivre Root.
Un redimensionnement ou un remplacement valide de `layout` ou de `tracks` en
attente ne sélectionne aucune nouvelle cible, ne lance aucune transition et
ne réoriente pas la transition active. Une fois la transition terminée, les
règles atteintes restent gelées sans autre mouvement.

Un redimensionnement après le gel modifie passivement les rectangles selon
les règles conservées. Au dégel, les rectangles qui changent pour rejoindre
la dernière configuration valide à la taille courante suivent le même cycle
de transition CSS. Un changement de `data-layout` à rectangles identiques ne
crée aucun mouvement. Un dégel anticipé annule le gel en attente et permet
de réorienter la transition depuis la géométrie atteinte.

Les indicateurs de mouvement sont absents au premier affichage, à géométrie
inchangée, pour une durée effective nulle ou en cas de réduction des
animations. Avec `prefers-reduced-motion: reduce`, chaque cible s’applique
immédiatement quelle que soit la durée normale configurée.

Le mouvement d’un conteneur peut modifier passivement la géométrie d’une
tuile. `data-moving` signale uniquement les transitions que Tiles engage vers
un nouveau rectangle.

Les transitions de `left`, `top`, `width` et `height` sollicitent la mise en
page et la peinture du navigateur. Le consommateur adapte la taille de la
matrice et le coût de rendu des descendants à une transition de `200ms`.

ScrollableTile suit le même cycle de transition géométrique CSS que Tile.
ScrollArea conserve son animation CSS indépendante de visibilité des barres.
Le défilement et la visibilité des barres ne déclenchent, n’arrêtent et ne
réorientent aucun mouvement géométrique de Tiles.

## Use Cases

### UC-001 - Répartir les tuiles dans une matrice à cases égales

Given un Root avec une matrice `base` valide sans tailles explicites et une
tuile directe par zone
When la disposition est au repos
Then Root divise son rectangle intérieur en lignes de même hauteur et en
colonnes de même largeur, chaque tuile occupant toute sa zone rectangulaire

### UC-002 - Valider la configuration complète

Given une matrice vide, des lignes inégales, une zone disjointe ou en L, une
tuile directe manquante, une zone absente ou des identités directes en double
When Tiles valide la configuration
Then dans toutes les versions, il lève une `Error` descriptive avant de
sélectionner ou d’animer cette configuration, sans réparation ni placement
automatique

### UC-003 - Sélectionner la disposition et hériter des seuils omis

Given un Root avec `base` et une partie des matrices de seuil disponibles
When la largeur de sa boîte de contenu change
Then il sélectionne la matrice du plus grand seuil fourni atteint, inclusivement,
ou `base` sous le premier seuil fourni. Les clés omises héritent ensemble de
la matrice et des tailles de la clé source.

### UC-004 - Adapter un Root imbriqué à sa largeur locale

Given un Root qui remplit une tuile d’un autre Root
When la largeur réelle de la tuile franchit un ou plusieurs seuils intérieurs
Then le Root imbriqué choisit sa cible selon sa propre largeur intérieure,
suit uniquement ses tuiles directes et peut bouger en même temps que le parent

### UC-005 - Déplacer et redimensionner les rectangles réels

Given un changement de matrice ou de tailles qui modifie le rectangle cible
d’une tuile
When la transition de disposition s’exécute
Then la même tuile montée anime simultanément ses propriétés `left`, `top`,
`width` et `height` modifiées en CSS et son contenu se réorganise sans mise
à l’échelle

### UC-006 - Afficher la matrice initiale puis animer les changements de disposition

Given un Root mesurable avec plusieurs matrices et une largeur intérieure donnée
When on observe le premier affichage image par image puis on franchit un seuil
Then dès la première image visible, `data-layout` et les rectangles correspondent
à la matrice et à ses tailles, sans étape intermédiaire, `data-animating` ni `data-moving`.
Le franchissement ultérieur du seuil anime les rectangles qui changent. Une
transition interrompue repart de la géométrie atteinte vers la dernière cible.
Une durée effective nulle ou la réduction des animations rend le changement
immédiat.

### UC-007 - Exposer la disposition et le mouvement

Given un Root avec une matrice engagée et des tuiles directes susceptibles de bouger
When le consommateur consulte les attributs de la famille
Then `data-layout` indique la clé source, `data-animating` suit uniquement
les tuiles directes en mouvement, chaque tuile expose son `data-area` exact
et garde `data-moving` pendant sa transition jusqu’à sa dernière cible

### UC-008 - Préserver l’ordre du DOM, le focus et l’état local

Given des tuiles avec des descendants qui ont le focus ou un état local
When une matrice adaptative les réorganise visuellement
Then les mêmes éléments restent montés dans l’ordre du DOM du consommateur,
sans clonage, remplacement, portail ni déplacement du contenu dans le DOM.
Le focus et l’état local restent intacts.

### UC-009 - Tracer un seul réseau de séparateurs au repos

Given un Root avec la bordure par défaut et des zones adjacentes ou un Root
imbriqué qui remplit une tuile
When les dispositions sont au repos
Then Root trace un périmètre `border-border` d’un pixel et un exemplaire de
chaque séparateur interne. Le Root imbriqué supprime son périmètre et garde
ses séparateurs internes.

### UC-010 - Hériter du thème ou l’inverser

Given un Root ou une tuile en mode `inherit` ou `inverse` dans un environnement
clair ou sombre
When la prop locale ou le thème environnant change
Then `inherit` conserve le thème extérieur, `inverse` l’inverse dynamiquement,
deux inversions rétablissent le thème d’origine et les séparateurs communs
gardent le thème de leur Root

### UC-011 - Omettre ou configurer les rayures décoratives

Given une tuile recevant `undefined`, `false`, `true` ou un objet via `stripesProps`
When elle s’affiche
Then les deux premières valeurs omettent les rayures, `true` utilise les
valeurs par défaut et l’objet configure la couche Stripes qui remplit la
surface derrière les enfants sans réagir au pointeur

### UC-012 - Remplacer les éléments rendus

Given un consommateur qui fournit `render` à Root ou à une tuile
When Tiles s’affiche
Then l’élément ou le composant de remplacement reçoit les props natives
fusionnées et la ref. La géométrie, les attributs et le comportement de
Tiles restent actifs.

### UC-013 - Conserver la sémantique du consommateur

Given un consommateur qui détermine l’ordre du DOM, les éléments rendus et
les attributs natifs ou ARIA
When une personne utilise le clavier ou une technologie d’assistance
Then cette sémantique et cet ordre de tabulation restent disponibles sans
ajout de rôle de grille, de sémantique composite, de modèle clavier ni de
correction par `tabIndex` ou `aria-flowto`

### UC-014 - Confier au consommateur les dimensions extérieures et le dépassement

Given un Root avec une hauteur déterminée non nulle, assez de place pour les
dimensions fixes et les séparateurs, et les styles de dépassement du consommateur
When Tiles répartit la surface, que le contenu se réorganise pendant le
mouvement ou que Root change de taille pendant le gel
Then Root utilise la géométrie fournie sans imposer de traitement du
dépassement. Les rectangles valides restent dans sa boîte de contenu.
Le contenu, indépendant du dimensionnement des lignes, peut être coupé,
défiler ou rester visible selon les styles du consommateur.

### UC-015 - Garder une identité stable pour chaque zone

Given un consommateur qui souhaite changer l’identité logique d’une tuile montée
When il fournit une nouvelle `area`
Then il fournit aussi une nouvelle `key` React qui provoque le remontage de
la tuile avec sa nouvelle identité

### UC-016 - Geler puis reprendre la sélection des seuils

Given une disposition valide et un gel demandé avant, pendant ou après une
transition déclenchée par un changement de seuil
When `frozen` passe à `true`, le conteneur change de taille puis `frozen`
repasse à `false` ou `undefined` avant ou après la fin de la transition
Then la transition éventuelle continue vers la cible engagée. Un dégel
anticipé autorise sa réorientation. Sinon, la matrice, `data-layout` et les
règles de taille restent gelés. Les dimensions fixes restent en pixels, les
parts flexibles suivent Root sans nouveau mouvement et le dégel anime
uniquement les rectangles qui changent à la taille courante.

### UC-017 - Régler le réseau de bordures de Root

Given un Root avec `border` à `0`, `1`, `2`, `4` ou `8`, éventuellement imbriqué
dans une tuile dont le Root parent a une autre épaisseur
When les dispositions sont au repos
Then chaque Root applique cette épaisseur Tailwind à chaque séparateur et au
périmètre éventuel. Zéro retire tout son réseau. Un Root imbriqué qui remplit
la tuile masque son périmètre et conserve ses propres séparateurs.

### UC-018 - Différer les remplacements de disposition

Given un Root gelé qui reçoit un ou plusieurs remplacements valides de
`layout` ou de `tracks`
When ces configurations arrivent puis que `frozen` repasse à `false` ou `undefined`
Then Tiles valide chaque combinaison immédiatement, garde uniquement la dernière
en attente et conserve entre-temps la matrice, `data-layout` et les règles de
taille engagées. Au dégel, il choisit la matrice et les tailles de la dernière
configuration à la largeur courante et anime uniquement les rectangles modifiés.

### UC-019 - Faire défiler le contenu dans un type de tuile stable

Given un Root avec une ScrollableTile dont le contenu dépasse le rectangle
attribué et éventuellement une tuile ordinaire
When une personne utilise le pointeur, le clavier ou le toucher, consulte
l’état public ou remplace un type de tuile par l’autre
Then ScrollableTile suit les règles d’enregistrement, de géométrie, de
séparateurs, de thème, de rayures et de mouvement de Tile. Son Viewport assure
le défilement natif et ses barres superposées suivent ScrollArea. La surface
commune expose les états de Tile et de la racine de ScrollArea. Les rayures
restent fixes hors du contenu défilant. Remplacer un type par l’autre remonte
la surface et ses descendants sans conserver le focus, l’état local, la ref
ni la position de défilement.

### UC-020 - Combiner dimensions fixes et parts flexibles sur les deux axes

Given une matrice avec des colonnes et lignes fixes ou flexibles, des tuiles
ordinaires et défilantes et une zone couvrant plusieurs cases
When Root affiche cette matrice puis change de largeur ou de hauteur sans
changer de configuration engagée
Then chaque dimension fixe garde sa valeur en pixels CSS, séparateur compris.
Les `'fill'` se partagent également le reste de chaque axe. Un axe omis se
partage en parts égales. Chaque tuile occupe la somme des colonnes et des
lignes couvertes, sans mouvement lors du redimensionnement passif.

### UC-021 - Changer les tailles de la matrice active

Given un Root avec des tailles propres à chaque matrice
When le consommateur remplace `tracks` à matrice constante ou franchit un
seuil qui change la matrice
Then les tailles de la clé sélectionnée s’appliquent aux deux axes. Une
matrice sans entrée utilise des parts égales. Seules les tuiles dont le
rectangle change à la taille courante suivent la transition CSS habituelle.
À rectangles identiques, les nouvelles règles s’appliquent au prochain
redimensionnement sans créer de mouvement.

### UC-022 - Refuser une configuration de tailles invalide

Given un axe sans `'fill'`, une clé sans matrice correspondante, une longueur
incorrecte ou une valeur de taille invalide
When le consommateur fournit la configuration, même sur une matrice inactive
ou pendant le gel
Then TypeScript refuse les tuples inférés sans position garantissant `'fill'`.
À l’exécution, Tiles lève une `Error` descriptive avant sélection ou transition.
Elle identifie la clé, l’axe et l’indice selon le cas. Un axe dynamique
entièrement fixe signale l’absence de `'fill'`.

### UC-023 - Retirer le périmètre en conservant les séparateurs

Given un seul Root avec `hidePerimeter`, une zone `sidebar` de `48px` et une
zone `content` flexible comme dans EX-011
When la largeur de Root franchit le seuil de `32rem` dans les deux sens
Then les tuiles disposent de toute la surface sans contour ni espace réservé.
La transition CSS habituelle s’applique. Au repos, le séparateur unique de
`1px` occupe le dernier pixel des `48px` de `sidebar`, en bas sous le seuil
et à droite dès le seuil atteint. La zone `content` reçoit le reste de la
hauteur ou de la largeur, sans déduction supplémentaire.
