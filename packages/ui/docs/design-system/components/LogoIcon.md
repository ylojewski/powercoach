---
revision: 2
date: 2026-12-24
---

# LogoIcon

## Overview

`LogoIcon` affiche l’icône de Powercoach, composée des trois barres et du P sur fond transparent.
Choisissez le contour noir ou blanc pour le dessin en couleur, `current-color`
pour suivre la couleur du texte ou `animated` pour animer l’icône en une seconde.

## Anatomy

`LogoIcon` est un composant unique. Sa racine SVG reçoit les attributs natifs
et la référence du consommateur.

```tsx
import { LogoIcon } from '@powercoach/ui'

export function Marque() {
  return <LogoIcon width={96} height={96} role="img" aria-label="Powercoach" />
}
```

## Examples

### EX-001 - Choisir le dessin sur un support coloré

Context: Une personne compare les quatre variantes, le rendu par défaut et les classes obtenues. Elle peut modifier la couleur et le fond du support.

Expected behavior: Le support apparaît derrière chaque dessin. Le premier rendu est identique à `black-outline`. Les deux dernières icônes suivent la couleur du texte. La variante animée au repos présente l’icône complète.

Covers: UC-001, UC-002, UC-003, UC-008

```tsx
import { LogoIcon, logoIconVariants } from '@powercoach/ui'

const variantes = [
  undefined,
  'black-outline',
  'white-outline',
  'current-color',
  'animated'
] as const

export function Galerie({ fond = '#999999', couleur = '#15398a' }) {
  return (
    <div>
      {variantes.map((variant) => (
        <figure key={variant ?? 'défaut'}>
          <figcaption>{variant ?? 'Par défaut'}</figcaption>
          <div style={{ backgroundColor: fond, color: couleur }}>
            <LogoIcon variant={variant} width={96} height={96} aria-hidden="true" />
          </div>
          <output>{JSON.stringify(logoIconVariants({ variant }))}</output>
        </figure>
      ))}
    </div>
  )
}
```

### EX-002 - Piloter la lecture

Context: La personne peut lire la séquence une fois ou en boucle, la suspendre, la reprendre et revenir au repos. Elle peut aussi activer la réduction des animations de son environnement.

Expected behavior: La lecture dure 1 s par tour. La pause garde l’image courante et la reprise continue au même instant. Au repos, à la fin de la lecture unique et en mouvement réduit, le dessin est complet. Décochez la boucle pendant un tour pour voir le compteur augmenter une seule fois à sa fin, même après plusieurs répétitions.

Covers: UC-004, UC-005, UC-010, UC-011

```tsx
import { LogoIcon } from '@powercoach/ui'
import { useState } from 'react'

export function Lecture() {
  const [etat, choisir] = useState<'idle' | 'running' | 'paused'>('idle')
  const [boucle, repeter] = useState(false)
  const [fins, compter] = useState(0)

  return (
    <div>
      <LogoIcon
        variant="animated"
        width={160}
        height={160}
        animationState={etat}
        loop={boucle}
        onPlaybackComplete={() => compter((total) => total + 1)}
        role="img"
        aria-label="Powercoach"
      />
      <button type="button" onClick={() => choisir('running')}>
        Lire ou reprendre
      </button>
      <button type="button" onClick={() => choisir('paused')}>
        Pause
      </button>
      <button type="button" onClick={() => choisir('idle')}>
        Remettre au repos
      </button>
      <label>
        <input type="checkbox" checked={boucle} onChange={(e) => repeter(e.target.checked)} />
        En boucle
      </label>
      <output>Commande demandée {etat}</output>
      <output>Lectures terminées {fins}</output>
    </div>
  )
}
```

### EX-003 - Afficher deux exemplaires indépendants

Context: Deux emplacements présentent le même dessin. Le premier peut être masqué, remplacé ou retiré. Le second permet de lire la référence SVG et les classes obtenues.

Expected behavior: La lecture et le dessin du second restent intacts à chaque changement du premier. Le bouton affiche le nom accessible lu sur le SVG. Le survol affiche son repère. La chaîne de classes contient la classe fournie.

Covers: UC-006, UC-007, UC-008

```tsx
import { LogoIcon, logoIconVariants } from '@powercoach/ui'
import { useRef, useState, type ComponentProps } from 'react'

export function Exemplaires({
  variant = 'animated'
}: Pick<ComponentProps<typeof LogoIcon>, 'variant'>) {
  const [etat, choisir] = useState('visible')
  const [nom, afficher] = useState('')
  const [repere, signaler] = useState('')
  const ref = useRef<SVGSVGElement>(null)
  const remplacement = variant === 'white-outline' ? 'black-outline' : 'white-outline'
  const lecture = variant === 'animated' ? { animationState: 'running' as const, loop: true } : {}

  return (
    <div>
      {['visible', 'masqué', 'remplacé', 'retiré'].map((valeur) => (
        <button key={valeur} type="button" onClick={() => choisir(valeur)}>
          {valeur}
        </button>
      ))}
      <div style={{ backgroundColor: '#999999' }}>
        {etat !== 'retiré' && (
          <LogoIcon
            width={96}
            height={96}
            aria-hidden="true"
            style={{ display: etat === 'masqué' ? 'none' : 'block' }}
            variant={etat === 'remplacé' ? remplacement : variant}
            {...(etat === 'remplacé' ? {} : lecture)}
          />
        )}
        <LogoIcon
          width={96}
          height={96}
          {...lecture}
          ref={ref}
          variant={variant}
          className="marque"
          data-repere="Deuxième exemplaire"
          onPointerEnter={(event) => signaler(event.currentTarget.dataset.repere ?? '')}
          role="img"
          aria-label="Powercoach"
        />
      </div>
      <button type="button" onClick={() => afficher(ref.current?.getAttribute('aria-label') ?? '')}>
        Lire le nom
      </button>
      <output>{nom}</output>
      <output>{repere}</output>
      <output>{logoIconVariants({ variant, className: 'marque' })}</output>
    </div>
  )
}
```

### EX-004 - Reconnaître la marque de chargement

Context: L’écran présente sa couverture de chargement en thème clair ou sombre.

Expected behavior: La couverture montre l’icône animée décorative, de couleur Background sur le fond Foreground du thème.

Covers: UC-009

```tsx
import { LoadingCover } from '@powercoach/ui'

export function Chargement() {
  return (
    <LoadingCover.Root loading className="min-h-48">
      <p>Programme de la semaine</p>
    </LoadingCover.Root>
  )
}
```

## LogoIcon

### Props

| Prop                 | Type                                                                    | Défaut            | Effet                                                                                                                        |
| -------------------- | ----------------------------------------------------------------------- | ----------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `variant`            | `"black-outline"`, `"white-outline"`, `"current-color"` ou `"animated"` | `"black-outline"` | Sélectionne le dessin.                                                                                                       |
| `animationState`     | `"idle"`, `"running"` ou `"paused"`                                     | `"idle"`          | Commande la lecture de `animated`.                                                                                           |
| `loop`               | `boolean`                                                               | `false`           | Répète la séquence de `animated`.                                                                                            |
| `ref`                | `React.Ref<SVGSVGElement>`                                              | Aucune            | Désigne le SVG de cet exemplaire.                                                                                            |
| Attributs SVG natifs | Props SVG React                                                         | Selon l’attribut  | Conservent notamment les dimensions fournies, `className`, `style`, les attributs ARIA et `data-*` et les événements natifs. |

#### Fonction de classes

`logoIconVariants` renvoie une chaîne de classes. Son argument facultatif accepte
`variant` avec les mêmes quatre valeurs que le composant, ainsi que `class` ou
`className` de type `ClassValue`. Sans argument, avec `variant` omis ou avec
`undefined`, la fonction et le composant sélectionnent `black-outline`.
Les types publics conservent leurs noms. Les anciennes variantes et `null`
ne font plus partie des choix du composant ni de la fonction.

### Events

`onPlaybackComplete?: () => void` signale la fin effective de la lecture unique
ou du dernier tour de `animated`, une fois par lecture terminée et par
exemplaire. Le dessin complet reste affiché. Les répétitions intermédiaires,
les commandes de pause ou de remise au repos et les fins annulées ne déclenchent
aucune notification. Une lecture déjà terminée ne signale pas de nouvelle fin
si le parent réaffiche le même état.

## Accessibility

Le consommateur peut fournir un nom accessible avec `role="img"` et
`aria-label="Powercoach"` ou signaler un usage décoratif avec
`aria-hidden="true"`, comme dans la galerie.
Dans [LoadingCover](LoadingCover.md#logo), l’icône reste décorative et inerte.

## Behavior

Les dessins utilisent un canevas carré de 426 × 426. Les trois variantes
statiques conservent le `viewBox` `29 172 426 426`. La séquence animée reprend
le cadrage de `powercoach-loader.svg`.
Le support du parent apparaît dans toutes les zones transparentes, dans les deux thèmes.

| `variant`       | Rendu                                                    |
| --------------- | -------------------------------------------------------- |
| `black-outline` | Trois barres et P moutarde `#FFB400`, contour `#010103`. |
| `white-outline` | Même dessin moutarde, contour blanc `#FFFFFF`.           |
| `current-color` | Silhouette entière en `currentColor`, sans contour.      |
| `animated`      | Trois barres et P en `currentColor`, sans contour.       |

Les variantes en aplats et la séquence animée sont sans reflets. Les contours et les
couleurs fixes restent identiques lorsque le thème change. `currentColor`
suit la propriété CSS `color`, y compris par héritage.

À conditions de rendu identiques, `black-outline` et `current-color` conservent
la fidélité pixel par pixel à `powercoach-icone-11-aplats-transparent.svg` et
`powercoach-icone-12-currentColor.svg` respectivement. `white-outline` conserve
les marges, proportions, ouvertures et contours du premier dessin avec les
couleurs du tableau. Chaque exemplaire garde son dessin et sa lecture propres
lorsqu’un voisin change ou disparaît.

## Motion

Seule la variante `animated` joue la séquence CSS. En 1 s, les trois barres
arrivent l’une après l’autre, puis le P se déploie. Le dessin se stabilise à
720 ms. En boucle, l’effacement oblique commence à 745 ms avant le tour
suivant, comme dans `powercoach-loader.svg`. En lecture unique, le dessin
reste complet jusqu’à l’échéance de 1 s et au-delà.

Le parent contrôle `animationState`. `idle` présente le dessin complet et remet
la lecture à zéro. `running` lance la séquence ou reprend au même instant une
lecture suspendue. `paused` fige l’image courante. Avant toute lecture, une
pause présente le dessin complet. Avec réduction des animations, le dessin
complet reste fixe.

Sans répétition, le dessin complet reste affiché après 1 s. Pour rejouer,
revenez à `idle` puis demandez `running`. Avec `loop` activé, la séquence
recommence à chaque échéance.

Si `loop` passe à `false` en cours de lecture, le tour engagé devient le
dernier, même après plusieurs répétitions. Il se termine à 1 s de temps
joué dans ce tour, hors pauses, sans revenir au début. Le dernier tour
n’efface pas la marque. Si l’effacement a déjà commencé, le dessin complet
réapparaît immédiatement et reste affiché. Le signal de fin attend l’échéance
du tour. Réactiver la boucle avant cette échéance annule la fin demandée.

## Use Cases

### UC-001 - Choisir l’une des quatre variantes

Given `LogoIcon` sans variante, avec `undefined` ou une des quatre variantes
When le consommateur affiche la galerie
Then l’omission et `undefined` donnent `black-outline` et chaque choix
présente le dessin et le cadrage définis dans le tableau et les références.

### UC-002 - Préserver les couleurs et la transparence

Given les quatre dessins sur un support coloré
When le fond et le thème changent
Then le support reste visible autour des dessins, les couleurs des variantes
à contour restent fixes et aucune icône ne présente de reflets.

### UC-003 - Suivre la couleur courante

Given `current-color` et `animated` à côté des variantes en couleur
When la propriété CSS `color` héritée change
Then les deux silhouettes sans contour prennent la nouvelle couleur.

### UC-004 - Lire et répéter la séquence

Given `animated` au repos avec son dessin complet
When le parent demande `running` sans répétition puis essaie une lecture en boucle
Then la séquence CSS de 1 s reproduit les étapes du SVG sans effacement en lecture unique,
garde le dessin complet à la fin de la lecture unique et recommence à chaque
échéance en boucle.

### UC-005 - Suspendre, reprendre et réinitialiser

Given une lecture commandée par le parent
When il demande `paused`, `running` puis `idle`
Then l’image se fige, reprend au même instant puis revient au dessin complet
avec lecture réinitialisée. Une pause initiale ou la réduction des animations
présente directement le dessin complet.

### UC-006 - Isoler les exemplaires

Given deux exemplaires de la même variante
When le premier est masqué, change de variante ou est retiré
Then le second conserve exactement son dessin et sa progression éventuelle.

### UC-007 - Utiliser le SVG natif

Given un consommateur qui fournit dimensions, classe, style, attributs ARIA,
attributs de données, événement natif et référence
When il affiche le composant et déclenche l’événement
Then la référence désigne le SVG portant ces attributs et le gestionnaire
fourni reçoit l’événement. Le même SVG peut servir d’image nommée ou décorative
selon les attributs transmis.

### UC-008 - Obtenir les classes de la variante

Given un appel à `logoIconVariants` avec ou sans classes supplémentaires
When le consommateur choisit une des quatre variantes, passe `undefined`
ou omet la variante ou l’argument
Then la fonction accepte les quatre choix, applique le même défaut que le
composant et conserve les classes fournies dans la chaîne renvoyée.

### UC-009 - Présenter l’icône de chargement

Given une `LoadingCover.Root` en thème clair ou sombre
When la couverture est entièrement visible pendant le chargement
Then elle utilise l’icône `animated` décorative de couleur Background sur
le fond Foreground.

### UC-010 - Terminer le tour engagé

Given la séquence en boucle, y compris après plusieurs tours ou une pause
When le parent désactive `loop` avant ou pendant l’effacement
Then la lecture finit à l’échéance du tour en cours sans redémarrage.
L’effacement est supprimé ou le dessin complet rétabli immédiatement si
l’effacement avait commencé.

### UC-011 - Signaler une seule fin de lecture

Given une lecture avec `onPlaybackComplete`
When la lecture unique ou le dernier tour atteint son terme
Then le consommateur reçoit une seule notification pour cette lecture.
Les tours intermédiaires et une fin annulée par le retour au repos ou
la réactivation de la boucle ne produisent aucune notification.
