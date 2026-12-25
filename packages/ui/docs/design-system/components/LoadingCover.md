---
revision: 6
date: 2026-12-24
---

# LoadingCover

## Overview

`LoadingCover` recouvre une zone de l’application ou tout l’écran pendant
un chargement. La couverture entre et se retire avec
[RevealAnimation](../animations/RevealAnimation.md). Elle montre au centre
[LogoIcon](LogoIcon.md) en couleur héritée. Lorsque le contenu est prêt, elle
laisse finir le tour du logo en cours avant de découvrir l’écran.

`LoadingCover.Cascade` permet à une couverture de rester en place jusqu’à
la disparition complète des couvertures qu’elle contient. Sans cette partie,
chaque couverture suit son propre cycle.

## Anatomy

```tsx
import { LoadingCover } from '@powercoach/ui'

export function Programme({ pageEnCours = true, panneauEnCours = true }) {
  return (
    <LoadingCover.Cascade>
      <LoadingCover.Root loading={pageEnCours} className="min-h-72">
        <main>
          <LoadingCover.Root loading={panneauEnCours} className="min-h-40">
            <section>Programme d’entraînement</section>
          </LoadingCover.Root>
        </main>
      </LoadingCover.Root>
    </LoadingCover.Cascade>
  )
}
```

- `LoadingCover.Cascade` coordonne les descendants sans ajouter de couche visuelle.
- `LoadingCover.Root` gère le contenu, le placement de la couche, l’annonce de chargement, le blocage des interactions et la sortie.
- `LoadingCover.Logo` présente l’icône décorative de la couverture. `Root` l’inclut automatiquement.

```text
Cascade
└── Root
    ├── Contenu de l’application
    └── Couche locale ou en plein écran
        ├── Annonce de chargement
        └── RevealAnimation
            ├── Source transparente, logo masqué
            └── Surface inversée découpée, logo visible
```

## Examples

### EX-001 - Charger une zone de la page

Context: Une personne lance un chargement local puis le termine, éventuellement pendant l’entrée. La zone garde sa hauteur même en l’absence du contenu.

Expected behavior: Le contenu reste visible dans la partie découverte et devient immédiatement inaccessible. La couverture entre de gauche à droite en 300 ms. Une fin anticipée laisse l’entrée se terminer et préserve le contenu. Lorsque la page est prête, le tour en cours se termine. La sortie se poursuit dans le même sens avec le logo complet et fixe. Le contenu redevient interactif au début du retrait. La sortie affiche les phases signalées par RevealAnimation.

Covers: UC-001, UC-002, UC-003, UC-004, UC-005, UC-010, UC-016, UC-017, UC-018, UC-022

```tsx
import { Button, LoadingCover } from '@powercoach/ui'
import * as React from 'react'

export function ChargementLocal() {
  const [loading, setLoading] = React.useState(false)
  const [phase, setPhase] = React.useState('hidden')

  return (
    <div className="grid gap-4">
      <Button type="button" onClick={() => setLoading((value) => !value)}>
        {loading ? 'Terminer' : 'Charger'}
      </Button>

      <LoadingCover.Root
        loading={loading}
        className="min-h-64 border border-foreground"
        revealAnimationProps={{
          onRevealStart: (revealed) => setPhase(revealed ? 'revealing' : 'unrevealing'),
          onRevealComplete: (revealed) => setPhase(revealed ? 'revealed' : 'hidden')
        }}
      >
        <section className="p-6">programme de l’athlète</section>
      </LoadingCover.Root>

      <output aria-live="polite">Phase de couverture {phase}</output>
    </div>
  )
}
```

### EX-002 - Commander la lecture et terminer un chargement

Context: La personne peut suspendre le logo, reprendre sa lecture ou le remettre au repos, terminer le chargement, puis le relancer pendant l’attente ou la sortie.

Expected behavior: L’icône de `4rem` de côté suit le thème. La boucle joue par défaut. La pause garde l’image courante, le repos présente le dessin complet. Une fin demandée en pause ou au repos laisse sortir la couverture sans attendre la lecture. Pendant le retrait, le logo reste au repos, même si la commande affichée change. Un nouveau chargement annule l’attente ou interrompt le retrait.

Covers: UC-009, UC-010, UC-014, UC-020, UC-022, UC-023, UC-024

```tsx
import { Button, LoadingCover } from '@powercoach/ui'
import { useState } from 'react'

export function LectureDuLogo() {
  const [chargement, charger] = useState(true)
  const [etat, choisir] = useState<'idle' | 'running' | 'paused'>('running')
  const [phase, afficher] = useState('hidden')

  return (
    <div className="grid gap-4">
      <div>
        <Button onClick={() => choisir('idle')}>Repos</Button>
        <Button onClick={() => choisir('running')}>Lire</Button>
        <Button onClick={() => choisir('paused')}>Pause</Button>
        <Button onClick={() => charger((valeur) => !valeur)}>
          {chargement ? 'Terminer' : 'Relancer'}
        </Button>
      </div>
      <LoadingCover.Root
        loading={chargement}
        animationState={etat}
        className="min-h-48"
        revealAnimationProps={{
          onRevealStart: (visible) => afficher(visible ? 'revealing' : 'unrevealing'),
          onRevealComplete: (visible) => afficher(visible ? 'revealed' : 'hidden')
        }}
      >
        <button type="button">Consulter la séance</button>
      </LoadingCover.Root>
      <output>
        Commande {etat} · Phase {phase} · {chargement ? 'En cours' : 'Prêt'}
      </output>
    </div>
  )
}
```

### EX-003 - Changer la direction de la couverture

Context: Une page demande une entrée de haut en bas et affiche la dernière étape signalée par l’animation.

Expected behavior: Les options de direction, d’alignement et de décalage sont transmises. La couverture garde la main sur les cibles, le mode de contenu, l’échelle et la sortie continue. Chaque rappel signale une seule fois son étape réelle. Un changement de direction place immédiatement la couche sur sa cible sans produire de rappel supplémentaire.

Covers: UC-006, UC-021

```tsx
import { Button, LoadingCover } from '@powercoach/ui'
import * as React from 'react'

export function SensDeLecture() {
  const [loading, setLoading] = React.useState(false)
  const [message, setMessage] = React.useState('hidden')

  return (
    <div className="grid gap-4">
      <Button type="button" onClick={() => setLoading((value) => !value)}>
        Changer le chargement
      </Button>
      <LoadingCover.Root
        loading={loading}
        className="min-h-48"
        revealAnimationProps={{
          direction: 'top-to-bottom',
          alignX: 'start',
          offsetX: 8,
          onRevealChange: (revealed) => setMessage(revealed ? 'cible visible' : 'cible masquée'),
          onRevealStart: (revealed) =>
            setMessage(revealed ? 'début de l’entrée' : 'début de la sortie'),
          onRevealComplete: (revealed) =>
            setMessage(revealed ? 'entrée terminée' : 'sortie terminée')
        }}
      >
        <section className="p-6">contenu à dévoiler</section>
      </LoadingCover.Root>
      <output aria-live="polite">{message}</output>
    </div>
  )
}
```

### EX-004 - Attendre la disparition du panneau

Context: Une page reste couverte tant qu’un panneau imbriqué charge, y compris si ce panneau redémarre pendant la sortie de la page.

Expected behavior: Pendant l’entrée de la page, les descendants montés restent visibles dans la zone découverte et participent à la coordination. La couverture opaque attend que le panneau soit masqué puis termine son propre tour. Si le panneau redémarre pendant la sortie de la page, celle-ci repart de la position atteinte, bloque le contenu sans le démonter et attend à nouveau.

Covers: UC-011, UC-014, UC-023

```tsx
import { Button, LoadingCover } from '@powercoach/ui'
import * as React from 'react'

export function PageEtPanneau() {
  const [pageEnCours, setPageLoading] = React.useState(true)
  const [panneauEnCours, setPanelLoading] = React.useState(true)

  return (
    <div className="grid gap-4">
      <div className="flex gap-2">
        <Button type="button" onClick={() => setPageLoading((value) => !value)}>
          Charger ou terminer la page
        </Button>
        <Button type="button" onClick={() => setPanelLoading((value) => !value)}>
          Charger ou terminer le panneau
        </Button>
      </div>

      <LoadingCover.Cascade>
        <LoadingCover.Root loading={pageEnCours} className="min-h-72">
          <main className="p-6">
            <LoadingCover.Root loading={panneauEnCours} className="min-h-40">
              <section>données du panneau</section>
            </LoadingCover.Root>
          </main>
        </LoadingCover.Root>
      </LoadingCover.Cascade>
    </div>
  )
}
```

### EX-005 - Ajouter et retirer des membres de la cascade

Context: Un résumé et un panneau facultatif partagent une cascade intérieure. Une zone extérieure charge indépendamment.

Expected behavior: La cascade intérieure compte pour un seul membre auprès de la cascade extérieure. Son état est résolu quand elle est vide ou que tous ses membres sont masqués. Le retrait d’un membre le libère immédiatement. Un chargement sous une couverture déjà masquée ne réactive pas ses ancêtres.

Covers: UC-012, UC-013, UC-018

```tsx
import { Button, LoadingCover } from '@powercoach/ui'
import * as React from 'react'

export function CascadesImbriquees() {
  const [pageEnCours, setPageLoading] = React.useState(true)
  const [summaryLoading, setSummaryLoading] = React.useState(true)
  const [showDetails, setShowDetails] = React.useState(true)
  const [detailsLoading, setDetailsLoading] = React.useState(true)

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap gap-2">
        <Button type="button" onClick={() => setPageLoading((value) => !value)}>
          Charger ou terminer la page
        </Button>
        <Button type="button" onClick={() => setSummaryLoading((value) => !value)}>
          Charger ou terminer le résumé
        </Button>
        <Button type="button" onClick={() => setShowDetails((value) => !value)}>
          {showDetails ? 'Retirer les détails' : 'Ajouter les détails'}
        </Button>
        <Button type="button" onClick={() => setDetailsLoading((value) => !value)}>
          Charger ou terminer les détails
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
        <LoadingCover.Root loading={pageEnCours} className="min-h-72">
          <LoadingCover.Cascade
            render={(props, state) => (
              <section {...props}>
                <output>Cascade intérieure {state.resolved ? 'resolved' : 'pending'}</output>
                {props.children}
              </section>
            )}
          >
            <LoadingCover.Root loading={summaryLoading} className="min-h-32">
              Résumé
            </LoadingCover.Root>
            {showDetails ? (
              <LoadingCover.Root loading={detailsLoading} className="min-h-32">
                Détails
              </LoadingCover.Root>
            ) : null}
          </LoadingCover.Cascade>
        </LoadingCover.Root>
      </LoadingCover.Cascade>

      <LoadingCover.Root loading={detailsLoading} className="min-h-20">
        contenu indépendant
      </LoadingCover.Root>
    </div>
  )
}
```

### EX-006 - Combiner une zone locale et le plein écran

Context: Une séquence automatique commence par la page locale. Une fois son entrée terminée, elle finit le chargement local et lance une seule fois celui de l’éditeur en plein écran.

Expected behavior: La couverture plein écran passe devant la couverture locale encore bloquante. Elle intercepte le pointeur sur la fenêtre et rend inerte son seul sous-arbre. L’annonce de l’éditeur prend la priorité. Quand le retrait de l’éditeur commence, la page encore occupée peut reprendre l’annonce. Elle attend la disparition de l’éditeur avant de finir son tour et de sortir.

Covers: UC-008, UC-015, UC-017

```tsx
import { Button, LoadingCover } from '@powercoach/ui'
import * as React from 'react'

export function ChargementMixte() {
  const [pageEnCours, setPageLoading] = React.useState(false)
  const [dialogLoading, setDialogLoading] = React.useState(false)
  const [message, setMessage] = React.useState('idle')

  function runSequence() {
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
  }

  return (
    <div className="grid gap-4">
      <Button type="button" onClick={runSequence}>
        Lancer la séquence
      </Button>
      <output aria-live="polite">{message}</output>

      <LoadingCover.Cascade>
        <LoadingCover.Root loading={pageEnCours} className="min-h-64">
          <main>
            <LoadingCover.Root
              loading={dialogLoading}
              fullscreen
              aria-label="Chargement de l’éditeur de séance"
            >
              <section>éditeur de séance</section>
            </LoadingCover.Root>
          </main>
        </LoadingCover.Root>
      </LoadingCover.Cascade>
    </div>
  )
}
```

### EX-007 - Composer les éléments à partir de leur état

Context: Une page utilise ses propres éléments pour la cascade et la racine et affiche leurs états publics.

Expected behavior: Les éléments fournis conservent leurs attributs natifs, références et enfants. Les fonctions de rendu et de style reçoivent l’état de la partie. Le contenu, la couche locale, l’annonce et l’animation restent sous le contrôle de la couverture.

Covers: UC-001, UC-018, UC-019

```tsx
import { LoadingCover } from '@powercoach/ui'
import * as React from 'react'

export function CouvertureComposee() {
  const rootRef = React.useRef<HTMLElement | null>(null)

  return (
    <LoadingCover.Cascade
      render={(props, state) => (
        <section {...props} data-visible-cascade-state={state.resolved ? 'resolved' : 'pending'}>
          <output>Cascade {state.resolved ? 'resolved' : 'pending'}</output>
          {props.children}
        </section>
      )}
    >
      <LoadingCover.Root
        ref={rootRef}
        loading={false}
        className={(state) => (state.busy ? 'outline-2 outline-foreground' : 'outline-0')}
        render={(props, state) => (
          <article {...props} data-visible-root-state={state.visualState}>
            {props.children}
            <output>Racine {state.visualState}</output>
          </article>
        )}
      >
        contenu composé
      </LoadingCover.Root>
    </LoadingCover.Cascade>
  )
}
```

### EX-008 - Réduire les animations

Context: La réduction des animations est active avant ou pendant le chargement.

Expected behavior: Le logo reste complet. Les deux cibles sont atteintes immédiatement dans l’ordre prévu. La couverture respecte le blocage et le montage du contenu ainsi que la coordination des descendants. Le relevé des cibles confirme chaque fin.

Covers: UC-007, UC-024

```tsx
import { Button, LoadingCover } from '@powercoach/ui'
import * as React from 'react'

export function MouvementReduit() {
  const [loading, setLoading] = React.useState(false)
  const [completions, setCompletions] = React.useState<string[]>([])

  return (
    <div className="grid gap-4">
      <Button type="button" onClick={() => setLoading((value) => !value)}>
        Changer le chargement
      </Button>
      <LoadingCover.Root
        loading={loading}
        className="min-h-48"
        revealAnimationProps={{
          onRevealComplete: (revealed) =>
            setCompletions((values) => [...values, revealed ? 'revealed' : 'hidden'])
        }}
      >
        contenu avec réduction des animations
      </LoadingCover.Root>
      <output>Cibles atteintes {completions.join(', ') || 'aucune'}</output>
    </div>
  )
}
```

## Cascade

### Props

`LoadingCoverCascadeProps` conserve les attributs natifs du `div` et la
composition `useRender` de Base UI avec `className`, `style` et `ref`
redéclarés. Les alias publics sont `LoadingCover.Cascade.Props` et
`LoadingCover.Cascade.State`.

```ts
type LoadingCoverCascadeState = {
  resolved: boolean
}

type LoadingCoverCascadeProps = Omit<
  useRender.ComponentProps<'div', LoadingCoverCascadeState>,
  'className' | 'style' | 'ref'
> & {
  className?: string | ((state: LoadingCoverCascadeState) => string | undefined)
  style?:
    | React.CSSProperties
    | ((state: LoadingCoverCascadeState) => React.CSSProperties | undefined)
  ref?: React.Ref<HTMLElement>
}
```

Le `div` par défaut utilise `display: contents`. `children` contient les
membres coordonnés. `resolved` vaut `true` si la cascade est vide ou si
tous ses membres sont résolus. Les propriétés de rendu, de style et de
référence suivent les [règles communes](#composition-du-rendu).

### Events

Les événements natifs sont transmis à l’élément final. La cascade ne définit
aucun événement propre ni rappel de changement d’état.

### Data Attributes

| Attribut                                      | Signification                                         |
| --------------------------------------------- | ----------------------------------------------------- |
| `data-loading-cover-cascade`                  | Identifie la cascade.                                 |
| `data-loading-cover-cascade-state="resolved"` | Tous les membres sont résolus ou la cascade est vide. |
| `data-loading-cover-cascade-state="pending"`  | Au moins un membre reste à résoudre.                  |

La cascade n’expose ni identifiants, ni nombre ou ordre des membres, ni
profondeur, ni répartition des placements ou des annonces.

## Root

### Props

`LoadingCoverRootProps` conserve les attributs natifs du `div` et la
composition `useRender` de Base UI. Les alias publics sont
`LoadingCover.Root.Props` et `LoadingCover.Root.State`.

```ts
type LoadingCoverVisualState = 'hidden' | 'revealing' | 'revealed' | 'unrevealing'

type LoadingCoverRootState = {
  busy: boolean
  fullscreen: boolean
  loading: boolean
  visualState: LoadingCoverVisualState
}

type LoadingCoverRevealAnimationProps = Omit<
  RevealAnimationProps,
  'children' | 'contentMode' | 'render' | 'reveal' | 'scale' | 'unrevealBehavior'
>

type LoadingCoverRootProps = Omit<
  useRender.ComponentProps<'div', LoadingCoverRootState>,
  'className' | 'style' | 'ref'
> & {
  loading: boolean
  fullscreen?: boolean
  revealAnimationProps?: LoadingCoverRevealAnimationProps
  animationState?: 'idle' | 'running' | 'paused'
  'aria-label'?: string
  className?: string | ((state: LoadingCoverRootState) => string | undefined)
  style?: React.CSSProperties | ((state: LoadingCoverRootState) => React.CSSProperties | undefined)
  ref?: React.Ref<HTMLElement>
}
```

| Prop                   | Défaut      | Effet                                                                                                                                 |
| ---------------------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `loading`              | Obligatoire | Demande la couverture locale de ce contenu. Une valeur `false` permet la sortie quand les conditions sont réunies.                    |
| `fullscreen`           | `false`     | Place uniquement la couche visuelle dans `document.body` pour couvrir la fenêtre.                                                     |
| `animationState`       | `"running"` | Commande la boucle du logo pendant le chargement. `paused` fige l’image, `idle` affiche le dessin complet et remet la lecture à zéro. |
| `revealAnimationProps` | Aucun       | Objet de configuration du sens, de l’alignement, des décalages et des rappels de RevealAnimation.                                     |
| `aria-label`           | `"Loading"` | Texte de l’annonce de chargement, consommé par le statut.                                                                             |
| `children`             | Aucun       | Contenu de l’application, placé dans son enveloppe stable et distinct des surfaces de l’animation.                                    |

La prop `logo` a disparu. La marque fait partie de la couverture et ne peut
être ni retirée ni remplacée. Les propriétés natives, de rendu, de style et
de référence suivent les [règles communes](#composition-du-rendu).

`Root` impose `render`, `children`, `contentMode="flow"`, `reveal`,
`scale={1}` et `unrevealBehavior="continue"` à l’animation, même si du
JavaScript non typé fournit des options contradictoires. Le sens par défaut
est `left-to-right`. Les propriétés `direction`, `alignX`, `alignY`,
`offsetX`, `offsetY`, `onRevealChange`, `onRevealStart` et `onRevealComplete`
conservent leurs types et sens publics.

### Events

Les événements natifs sont transmis. Les trois rappels de `revealAnimationProps`
accompagnent le cycle de la couverture. Ils signalent chacun une seule fois
leur étape pour la cible effective. Une cible interrompue n’émet pas de fin
et la remise à zéro après la sortie continue reste silencieuse.

La fin du chargement et l’attente du tour du logo ne déclenchent aucun rappel
de sortie avant la demande réelle de retrait. Le changement de direction
atteint immédiatement la cible sans rappel synthétique. La couverture poursuit
alors son cycle. `Root` n’ajoute aucun événement ou rappel de cycle propre.

### Data Attributes

| Attribut                     | Élément et signification                                                                         |
| ---------------------------- | ------------------------------------------------------------------------------------------------ |
| `data-loading-cover-root`    | Racine.                                                                                          |
| `data-loading`               | Sur la racine quand `loading` vaut `true`.                                                       |
| `data-fullscreen`            | Sur la racine quand `fullscreen` vaut `true`, même sans couche.                                  |
| `data-loading-cover-state`   | Sur la racine, valeur de `visualState` parmi `hidden`, `revealing`, `revealed` et `unrevealing`. |
| `data-loading-cover-content` | Enveloppe stable du contenu de l’application.                                                    |
| `data-loading-cover-layer`   | Couche locale ou plein écran active, absente en `hidden`.                                        |
| `data-loading-cover-status`  | Annonce active de cette racine dans sa branche.                                                  |

`busy` vaut `true` en `revealing` et `revealed`, y compris pendant la fin
du tour du logo. Il vaut `false` en `unrevealing` et `hidden`. Aucun autre
attribut n’expose l’occupation, les étapes de sortie, les membres, les
inscriptions, les niveaux d’empilement ou la répartition des annonces.

`RevealAnimation` conserve la propriété de `data-motion="reveal"`,
`data-content-mode`, `data-unreveal-behavior`, `data-active-unreveal-behavior`
et de tous les attributs `data-reveal-*` sur ses éléments.

## Logo

### Props

`LoadingCover.Logo` compose toujours `LogoIcon` avec `variant="animated"`.
Il présente les trois barres et le P en `currentColor`, sans contour, reflets
ou fond propre. L’icône centrée mesure par défaut `4rem` de côté, soit 64 × 64 px
avec une police racine de 16 px. La couverture inversée lui donne la couleur
Background sur le fond Foreground du thème de l’écran.

`LoadingCoverLogoProps` conserve les attributs SVG natifs, dont `className`,
`style`, les attributs de données, les événements natifs et la référence
`React.Ref<SVGSVGElement>`. La prop `variant` disparaît. La commande de
lecture de la couverture se règle sur `Root`. `LoadingCoverLogoState` est
un objet vide. Les alias publics restent `LoadingCover.Logo.Props` et
`LoadingCover.Logo.State`.

### Events

Les événements SVG natifs restent transmis. La marque est décorative et ne
sert jamais de commande. `Logo` ne définit aucun événement propre.

### Data Attributes

`data-loading-cover-logo` identifie chaque présentation de la marque dupliquée
par `RevealAnimation`.

## Accessibility

La racine est par défaut un `div` sans rôle de statut, de dialogue ou de
progression et sans sémantique modale. Elle reçoit les attributs ARIA du
consommateur, sauf `aria-label` réservé au statut.

L’enveloppe du contenu est inerte, absente de l’arbre d’accessibilité,
bloquée au pointeur et porte `aria-busy="true"` pendant `revealing` et
`revealed`. Les enfants montés restent visibles dans la zone découverte.
Le blocage, le masquage accessible et `aria-busy` disparaissent au début
effectif de `unrevealing`. Le contenu reste interactif jusque dans `hidden`.

L’annonce est un nœud distinct de l’animation et du contenu bloqué, masqué
visuellement, avec `role="status"`, `aria-live="polite"` et `aria-atomic="true"`.
Son texte est `Loading` ou la valeur exacte de `aria-label`.

Seules les racines occupées peuvent annoncer le chargement. Dans chaque
branche, le plein écran a priorité sur les ancêtres ou descendants locaux.
À placement égal, la racine occupée la plus extérieure porte l’annonce.
Dès le retrait d’un descendant plein écran, un ancêtre local encore occupé
peut reprendre l’annonce. Des branches sœurs peuvent annoncer indépendamment,
sans classement visuel implicite entre couvertures de même niveau.

Les deux surfaces et leurs marques sont décoratives, `aria-hidden`, inertes,
non focalisables et sans interaction. La couche découpée ignore le pointeur.
En plein écran, la couche de chargement bloque les interactions au pointeur
sur la fenêtre. La racine doit entourer le contenu à bloquer pour le clavier
et l’assistance technique. Les sous-arbres étrangers ne deviennent pas inertes.

## Behavior

La famille est disponible sous `LoadingCover` et par les exports directs
`LoadingCoverCascade`, `LoadingCoverRoot` et `LoadingCoverLogo`. Les types des
trois parties, `LoadingCoverVisualState` et `LoadingCoverRevealAnimationProps`
restent disponibles depuis la famille et le point d’entrée du paquet. Aucune
partie ne définit de variable CSS publique propre. Les variables publiques
de `RevealAnimation` restent disponibles sur ses éléments.

### Entrée et disponibilité du contenu

En `hidden`, le contenu est monté et interactif, la couche absente et la racine
résolue. Dès que la racine observe `loading={true}`, y compris au montage,
elle devient occupée et non résolue, bloque ses enfants sans les démonter et
passe à `revealing`. Une valeur annulée avant que la racine l’observe ne
produit aucun cycle.

La couverture part de la géométrie masquée de `RevealAnimation` et demande
ensuite `reveal={true}`. L’entrée est visible. Pendant ce trajet, `loading`
peut repasser à `false`. La couverture retient cette information et termine
son entrée, sans inversion du trajet, demande de sortie ni démontage.
Les descendants montés continuent à participer à la coordination.

En `revealed`, la couverture est opaque. Si le chargement reste actif ou
redémarre à ce stade, la racine peut démonter les enfants sans devenir
résolue, même un instant. Si `loading` vaut déjà `false` à la fin de l’entrée,
elle conserve le sous-arbre et les membres sans interruption. Si les enfants
étaient démontés, elle les remonte derrière la couverture opaque quand
`loading` repasse à `false`. Dans les deux cas, elle attend que les membres
soient établis pour cette présentation. Une liste provisoirement vide
pendant le remontage ne suffit pas à autoriser la sortie.

### Fin du tour et retrait

Quand l’entrée est terminée, que `loading` vaut `false`, que le contenu est
prêt et que les descendants coordonnés sont résolus, la couverture termine
le tour du logo en cours. Elle reste en `revealed`, opaque, occupée et non
résolue. Le contenu reste monté et bloqué. Les règles d’annonce restent
actives. La cible de `RevealAnimation` reste `true`.

En `running`, la couverture désactive `loop` sur l’icône et attend la fin
effective du tour déjà engagé, signalée par `onPlaybackComplete` de
[LogoIcon](LogoIcon.md#events). Seule la fin de la présentation visible pour
la demande encore active permet la sortie. La copie masquée ne déclenche
ni ne retarde le retrait. Aucune durée fixe ne s’ajoute à l’attente.
En `idle`, en `paused` ou avec réduction des animations, le dessin complet
s’affiche et la couverture peut sortir sans attendre le logo.

Une reprise du chargement local ou l’activité d’un descendant coordonné
annule l’attente. La commande du parent reprend effet, la couverture reste
en `revealed` et une fin devenue obsolète ne peut pas provoquer de retrait.
Si seul un descendant retient la couverture, son sous-arbre reste monté.

Lorsque toutes les conditions sont réunies, la couverture place l’icône en
`idle` et demande `reveal={false}`. Au début de `unrevealing`, elle libère
les interactions et cesse d’annoncer le chargement. Elle conserve l’icône
complète et fixe pendant toute la sortie, quelle que soit la commande du
parent. Le découpage progressif de la couverture masque le dessin. La
couverture retire la couche et se déclare résolue seulement en `hidden`,
après la fin du trajet et la remise à zéro silencieuse de `RevealAnimation`.

### Reprise pendant le retrait

Si `loading` repasse à `true` ou qu’un descendant coordonné redevient actif
pendant `unrevealing`, la racine repasse à `revealing` et reprend la commande
de lecture du parent. Elle bloque immédiatement le contenu encore monté et
demande une entrée depuis la géométrie atteinte. Elle reste non résolue.

Même si le chargement se termine à nouveau avant la fin de cette reprise,
la couverture atteint l’opacité complète avant de réévaluer les conditions
de retrait. Le sous-arbre reste continu pendant la reprise. Si seul un
descendant reste actif, la racine le garde monté. Si la demande locale est
encore active à l’arrivée, elle peut alors démonter les enfants.

### Coordination

Une racine ou cascade imbriquée rejoint une seule fois le coordinateur le plus
proche. Dans une cascade, chaque racine coordonne également ses descendants.
Une cascade imbriquée forme un seul membre pour son parent et ouvre son
propre groupe. Un membre non résolu met son groupe en attente. Un démontage
retire le membre immédiatement et peut résoudre son groupe. Chaque racine
attend sa propre fin de tour après la résolution de ses descendants.

Une racine masquée reste résolue face à un nouveau chargement plus profond
et arrête sa propagation vers les ancêtres jusqu’à sa propre réactivation.
Hors cascade, les racines restent indépendantes. Le placement en plein écran
ne change pas les relations de l’arbre React.

### Surfaces de chargement

`data-loading-cover-content` est le seul emplacement des enfants applicatifs.
La couverture fournit à `RevealAnimation` sa surface de chargement par `render`
et la marque par `children`. L’animation duplique uniquement ces éléments
décoratifs. Les commandes, identifiants uniques, effets et références de
l’application restent dans le sous-arbre unique.

La surface `data-reveal-source` reste transparente avec son logo masqué
pendant toute la présence de la couche. Seule la surface inversée
`data-reveal-overlay-surface` apporte la couleur et la marque visibles.
La zone découverte expose donc les enfants montés pendant l’entrée, les
reprises et le retrait. Ces deux attributs publics portent la distinction
entre les surfaces.

### Placement et empilement

Par défaut, `Root` est en position relative avec `isolation: isolate`.
L’enveloppe du contenu reste dans le flux normal et la couche locale en
position absolue couvre la racine avec `inset: 0`. La racine doit garder
des dimensions non nulles indépendamment de ses enfants, par exemple grâce
à une hauteur explicite ou à un étirement par la grille. Elle n’impose aucune
dimension minimale. L’ordre entre couvertures locales qui se chevauchent
n’est pas garanti.

En plein écran, seule `data-loading-cover-layer` est portée dans
`document.body`, en position fixe, `inset: 0` et `z-index: 2147483647`.
La racine, ses références, ses attributs, l’enveloppe et le contenu restent
sur place. La couche surplombe les couches ordinaires de la page, sous les
éléments de la couche supérieure du navigateur. Dans une même cascade,
toute couverture plein écran passe devant les couvertures locales, quels
que soient la profondeur, l’ordre de montage et l’ordre de chargement.
Deux couvertures plein écran partagent le même niveau sans ordre garanti.

La famille ne propose ni réglage du niveau ou de la profondeur, ni cible de
portail personnalisée, ni partie `Portal`, ni option `keepMounted`.

### Composition du rendu

`Cascade` et `Root` suivent `useRender` de Base UI. Le consommateur peut passer
un élément ou une fonction à `render`. Il conserve les propriétés reçues,
les enfants et la référence `HTMLElement` sur l’élément final. La fonction
reçoit l’état public en deuxième argument. `className` et `style` acceptent
une valeur ou une fonction de cet état.

`Cascade` conserve ses enfants pour maintenir la coordination. `Root` produit
un élément DOM local qui accepte ses enfants et conserve le contenu et la
couche locale sur place. Les fragments, éléments vides, portails ou rendus
déplaçant ces enfants ne sont pas pris en charge.

Les classes et styles du consommateur s’appliquent après les valeurs par
défaut. Les événements suivent la composition Base UI. Une surcharge qui
modifie la géométrie, l’empilement, le découpage, les interactions ou la
visibilité place le résultat correspondant sous la responsabilité du
consommateur.

## Motion

`LoadingCover` utilise le moteur CSS de `RevealAnimation` pour les deux
trajets et celui de `LogoIcon` pour sa boucle de 1 s dès l’entrée.
La marque et la couverture ont des durées distinctes.

Par défaut, l’entrée va de gauche à droite de `inset(0 100% 0 0)` à
`inset(0 0 0 0)`. La sortie continue dans le même sens jusqu’à
`inset(0 0 0 100%)` avant la remise à zéro silencieuse. Chaque transition
utilise une durée de 300 ms et `cubic-bezier(0.4, 0, 0.2, 1)`. Une autre
direction suit les géométries publiques de `RevealAnimation`.

Une nouvelle entrée interrompant le retrait repart de la géométrie courante.
À couverture complète, le trajet de sortie interrompu est abandonné. La
prochaine sortie recommence depuis la couverture complète. Un changement
de direction annule le trajet et place immédiatement la couche sur la cible.
La racine en tient compte pour poursuivre son cycle et appliquer la décision
de montage correspondant à la dernière demande locale.

En réduction des animations, même si elle est activée pendant l’attente,
la marque reste complète et les cibles de l’animation sont atteintes
immédiatement avec les rappels prévus. La couverture respecte l’ordre du
blocage, de la fin d’entrée, de la préparation du contenu et des descendants,
de la libération des interactions et de la disparition.

## Use Cases

### UC-001 - Utiliser la famille publique

Given un consommateur de la famille ou des trois exports directs
When il utilise les parties, types et alias publics
Then les propriétés, états, attributs natifs, références et rendus documentés
restent disponibles sans exposer la coordination interne.

### UC-002 - Recouvrir une zone locale

Given une racine dont les dimensions sont indépendantes des enfants
When la couche locale est active
Then la racine isolée en position relative place la couche absolue au-dessus
de son propre contenu sur toute sa surface.

### UC-003 - Entrer depuis la position masquée

Given une racine masquée ou montée avec un chargement en cours
When la racine observe la demande de chargement
Then elle devient non résolue, bloque ses enfants sans les démonter et révèle
progressivement la couverture depuis la position masquée. Les enfants restent
visibles dans la région découverte.

### UC-004 - Terminer l’entrée avant de sortir

Given une entrée en cours
When `loading` repasse à `false`
Then la racine conserve ses enfants, termine l’entrée sans rappel de sortie
anticipé et attend la stabilisation des membres avant d’évaluer la fin du tour.

### UC-005 - Préparer le contenu et le retrait

Given une couverture opaque qui a pu démonter le contenu pendant le chargement
When le chargement finit et les descendants sont résolus
Then le contenu et les membres sont en place derrière la couverture avant
la fin du tour. La sortie continue libère les interactions dès son début,
puis la couche disparaît et la racine se déclare résolue en `hidden`.

### UC-006 - Configurer le Reveal

Given une configuration de direction, alignement, décalages et rappels
When la couverture atteint les différentes étapes de son trajet
Then les options permises remplacent les valeurs par défaut, les propriétés
réservées restent imposées et chaque rappel signale une seule fois son étape.

### UC-007 - Réduire les animations

Given la réduction des animations active
When un cycle de chargement complet a lieu
Then l’icône est complète et les cibles sont atteintes immédiatement dans
l’ordre, avec blocage, fin d’entrée, montage ou maintien du contenu, résolution
des membres, début de sortie, libération des interactions et fin du retrait.

### UC-008 - Recouvrir la fenêtre

Given `fullscreen` actif sur une racine qui entoure son contenu
When sa couche est présente
Then seule la couche rejoint `document.body` en position fixe sur toute la
fenêtre. Elle bloque le pointeur sur la fenêtre et seule la branche concernée
devient inerte pendant l’occupation.

### UC-009 - Commander la marque obligatoire

Given une couverture avec `animationState` omis, `running`, `paused` ou `idle`
When le chargement est en cours
Then le logo centré de `4rem` de côté joue en boucle par défaut ou en `running`,
reste suspendu en `paused` ou présente le dessin complet en `idle`.
La commande porte sur la lecture de la même icône décorative.

### UC-010 - Présenter les couleurs du thème

Given une couverture en thème clair ou sombre
When elle entre puis atteint la couverture complète
Then la source reste transparente et seule la surface inversée présente
le fond Foreground et `LogoIcon` en variante `animated` de couleur Background.

### UC-011 - Attendre une racine imbriquée

Given une racine coordonnée qui a fini son chargement pendant l’entrée
When elle atteint la couverture complète avec un descendant non résolu
Then le descendant reste monté et la racine attend `hidden` chez ce descendant
avant de terminer son propre tour.

### UC-012 - Agréger les cascades récursives

Given des racines et cascades imbriquées
When des membres sont ajoutés, retirés ou masqués
Then chacun rejoint le coordinateur le plus proche, une cascade imbriquée
compte pour un membre et tout groupe vide ou entièrement résolu est résolu.

### UC-013 - Respecter les limites de coordination

Given des racines indépendantes ou une racine coordonnée déjà masquée
When un descendant charge
Then les racines hors cascade restent indépendantes et la racine déjà masquée
reste résolue sans propager cette demande à ses ancêtres.

### UC-014 - Interrompre le retrait

Given une couverture en cours de retrait
When le chargement local reprend ou un descendant coordonné redevient actif
Then la racine bloque à nouveau le contenu monté, reprend la commande de
lecture du parent et revient de sa position courante à l’opacité complète
avant toute nouvelle sortie. Le trajet interrompu ne signale pas de fin.

### UC-015 - Respecter les niveaux d’empilement

Given des couvertures locales et plein écran dans la même cascade
When leurs surfaces se chevauchent
Then le plein écran passe devant les couches locales quel que soit l’ordre
de chargement, sans garantie d’ordre entre pairs de même niveau.

### UC-016 - Bloquer puis libérer le contenu

Given une racine qui change de phase
When la couverture entre, reste opaque puis se retire
Then le contenu est inerte, masqué pour l’assistance technique, marqué occupé
et bloqué au pointeur uniquement en `revealing` et `revealed`. Il redevient
accessible et interactif au début effectif de `unrevealing`.

### UC-017 - Annoncer le chargement par branche

Given des couvertures occupées imbriquées ou sœurs
When leurs phases ou placements changent
Then le statut annonce poliment le texte par défaut ou fourni, avec priorité
au plein écran puis à l’ancêtre de même niveau. Une racine qui sort ne porte
plus l’annonce et les branches sœurs peuvent annoncer indépendamment.

### UC-018 - Observer les attributs publics

Given une cascade et ses racines
When leurs états changent
Then les attributs décrivent la résolution de la cascade et les phases, le
placement, le contenu, la couche, le statut et les logos. `data-loading`
disparaît dès que `loading` vaut `false`, même si la racine reste occupée.

### UC-019 - Composer le rendu et les styles

Given des éléments ou fonctions de rendu qui conservent les enfants et références
When le consommateur utilise `render`, `className`, `style` et les attributs natifs
Then la composition Base UI transmet les propriétés et l’état public aux
éléments finaux tout en conservant la couche, le contenu et la coordination.

### UC-020 - Isoler les deux présentations du logo

Given une couverture qui affiche l’icône et possède un contenu applicatif
When `RevealAnimation` présente ses deux surfaces
Then seules les présentations décoratives de chargement sont dupliquées.
Le contenu applicatif reste unique et la marque de la source reste masquée.

### UC-021 - Changer de direction

Given une cible en cours de transition
When la direction change
Then la couverture reconnaît immédiatement la cible atteinte, tient compte
du dernier chargement pour le montage et poursuit le cycle sans rappel de fin
synthétique.

### UC-022 - Laisser finir le tour visible puis retirer la couverture

Given un logo en lecture et les autres conditions de sortie satisfaites
When la couverture demande la fin du tour
Then elle reste opaque et bloquante jusqu’à la fin effective du tour visible,
sans délai fixe ajouté ni retrait déclenché par la copie masquée. Une seule
sortie commence alors, avec le logo complet en `idle` pendant tout le retrait,
même si le parent change sa commande.

### UC-023 - Annuler l’attente du logo

Given une couverture opaque qui termine le tour en cours
When le chargement reprend ou un descendant coordonné redevient actif
Then la couverture reste opaque, reprend la commande du parent et ignore
toute fin devenue obsolète. La prochaine sortie dépend à nouveau de toutes
les conditions de retrait.

### UC-024 - Sortir sans attendre un logo immobile

Given les conditions de retrait réunies en `idle`, en `paused` ou avec
réduction des animations
When la couverture peut sortir ou que la réduction est activée pendant l’attente
Then elle présente l’icône complète et quitte la phase bloquante sans attendre
la fin d’un tour. En mouvement réduit, elle atteint immédiatement `hidden`.
