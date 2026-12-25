---
revision: 2
date: 2026-12-24
---

# Logo

## Overview

`Logo` affiche la signature complète de Powercoach sur fond transparent.
Choisissez le contour noir ou blanc pour le dessin en couleur, `current-color`
pour suivre la couleur du texte ou `animated` pour jouer l’introduction de trois secondes.

## Anatomy

`Logo` est un composant unique. Sa racine SVG reçoit les attributs natifs
et la référence du consommateur.

```tsx
import { Logo } from '@powercoach/ui'

export function Marque() {
  return <Logo width={300} height={100} role="img" aria-label="Powercoach" />
}
```

## Examples

### EX-001 - Choisir le dessin sur un support coloré

Context: Une personne compare les quatre variantes, le rendu par défaut et les classes obtenues. Elle peut modifier la couleur et le fond du support.

Expected behavior: Le support apparaît derrière chaque dessin. Le premier rendu est identique à `black-outline`. Seul le dessin `current-color` suit la couleur du texte. La variante animée au repos présente le nom complet avec ses reflets.

Covers: UC-001, UC-002, UC-003, UC-008

```tsx
import { Logo, logoVariants } from '@powercoach/ui'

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
            <Logo variant={variant} width={300} height={100} aria-hidden="true" />
          </div>
          <output>{JSON.stringify(logoVariants({ variant }))}</output>
        </figure>
      ))}
    </div>
  )
}
```

### EX-002 - Piloter la lecture

Context: La personne peut lire la séquence une fois ou en boucle, la suspendre, la reprendre et revenir au repos. Elle peut aussi activer la réduction des animations de son environnement.

Expected behavior: La lecture dure 3 s par tour. La pause garde l’image courante et la reprise continue au même instant. Au repos, à la fin de la lecture unique et en mouvement réduit, le dessin est complet. La boucle recommence après le reflet et le maintien du nom complet.

Covers: UC-004, UC-005

```tsx
import { Logo } from '@powercoach/ui'
import { useState } from 'react'

export function Lecture() {
  const [etat, choisir] = useState<'idle' | 'running' | 'paused'>('idle')
  const [boucle, repeter] = useState(false)

  return (
    <div>
      <Logo
        variant="animated"
        width={320}
        height={180}
        animationState={etat}
        loop={boucle}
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
    </div>
  )
}
```

### EX-003 - Afficher deux exemplaires indépendants

Context: Deux emplacements présentent le même dessin. Le premier peut être masqué, remplacé ou retiré. Le second permet de lire la référence SVG et les classes obtenues.

Expected behavior: La lecture et le dessin du second restent intacts à chaque changement du premier. Le bouton affiche le nom accessible lu sur le SVG. Le survol affiche son repère. La chaîne de classes contient la classe fournie.

Covers: UC-006, UC-007, UC-008

```tsx
import { Logo, logoVariants } from '@powercoach/ui'
import { useRef, useState, type ComponentProps } from 'react'

export function Exemplaires({
  variant = 'animated'
}: Pick<ComponentProps<typeof Logo>, 'variant'>) {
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
          <Logo
            width={300}
            height={100}
            aria-hidden="true"
            style={{ display: etat === 'masqué' ? 'none' : 'block' }}
            variant={etat === 'remplacé' ? remplacement : variant}
            {...(etat === 'remplacé' ? {} : lecture)}
          />
        )}
        <Logo
          width={300}
          height={100}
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
      <output>{logoVariants({ variant, className: 'marque' })}</output>
    </div>
  )
}
```

## Logo

### Props

| Prop                 | Type                                                                    | Défaut            | Effet                                                                                                                        |
| -------------------- | ----------------------------------------------------------------------- | ----------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `variant`            | `"black-outline"`, `"white-outline"`, `"current-color"` ou `"animated"` | `"black-outline"` | Sélectionne le dessin.                                                                                                       |
| `animationState`     | `"idle"`, `"running"` ou `"paused"`                                     | `"idle"`          | Commande la lecture de `animated`.                                                                                           |
| `loop`               | `boolean`                                                               | `false`           | Répète la séquence de `animated`.                                                                                            |
| `ref`                | `React.Ref<SVGSVGElement>`                                              | Aucune            | Désigne le SVG de cet exemplaire.                                                                                            |
| Attributs SVG natifs | Props SVG React                                                         | Selon l’attribut  | Conservent notamment les dimensions fournies, `className`, `style`, les attributs ARIA et `data-*` et les événements natifs. |

#### Fonction de classes

`logoVariants` renvoie une chaîne de classes. Son argument facultatif accepte
`variant` avec les mêmes quatre valeurs que le composant, ainsi que `class` ou
`className` de type `ClassValue`. Sans argument, avec `variant` omis ou avec
`undefined`, la fonction et le composant sélectionnent `black-outline`.
Les types publics conservent leurs noms. Les anciennes variantes et `null`
ne font plus partie des choix du composant ni de la fonction.

## Accessibility

Le consommateur peut fournir un nom accessible avec `role="img"` et
`aria-label="Powercoach"` ou signaler un usage décoratif avec
`aria-hidden="true"`, comme dans la galerie.

## Behavior

Les trois variantes statiques utilisent le canevas de 2172 × 724 et le
`viewBox` `0 0 2172 724`. La variante animée conserve le cadrage 16:9
de `powercoach-intro.svg`, y compris au repos.
Le support du parent apparaît dans toutes les zones transparentes, dans les deux thèmes.

| `variant`       | Rendu                                                                                                        |
| --------------- | ------------------------------------------------------------------------------------------------------------ |
| `black-outline` | Barres de gauche et POWER moutarde `#FFB400`, COACH et barres de droite blancs `#FFFFFF`, contour `#010103`. |
| `white-outline` | Même dessin avec COACH et les barres de droite en noir `#000000`, contour blanc `#FFFFFF`.                   |
| `current-color` | Silhouette entière en `currentColor`, sans contour.                                                          |
| `animated`      | Introduction en couleur avec contour noir et reflets du SVG de référence, sans le fond blanc.                |

Les variantes en aplats sont sans reflets. Les contours et les
couleurs fixes restent identiques lorsque le thème change. `currentColor`
suit la propriété CSS `color`, y compris par héritage.

À conditions de rendu identiques, `black-outline` et `current-color` conservent
la fidélité pixel par pixel à `powercoach-logo-11-aplats-transparent.svg` et
`powercoach-logo-12-currentColor.svg` respectivement. `white-outline` conserve
les marges, proportions, ouvertures et contours du premier dessin avec les
couleurs du tableau. Chaque exemplaire garde son dessin et sa lecture propres
lorsqu’un voisin change ou disparaît.

## Motion

Seule la variante `animated` joue la séquence CSS. En 3 s, les trois barres
et le P apparaissent, le cadrage s’élargit pour dévoiler le nom, puis les
barres de droite se placent. Un reflet balaie la marque et le dessin se
stabilise comme dans `powercoach-intro.svg`.

Le parent contrôle `animationState`. `idle` présente le dessin complet et remet
la lecture à zéro. `running` lance la séquence ou reprend au même instant une
lecture suspendue. `paused` fige l’image courante. Avant toute lecture, une
pause présente le dessin complet. Avec réduction des animations, le dessin
complet reste fixe.

Sans répétition, le dessin complet reste affiché après 3 s. Pour rejouer,
revenez à `idle` puis demandez `running`. Avec `loop` activé, la séquence
recommence à chaque échéance.

## Use Cases

### UC-001 - Choisir l’une des quatre variantes

Given `Logo` sans variante, avec `undefined` ou une des quatre variantes
When le consommateur affiche la galerie
Then l’omission et `undefined` donnent `black-outline` et chaque choix
présente le dessin et le cadrage définis dans le tableau et les références.

### UC-002 - Préserver les couleurs et la transparence

Given les quatre dessins sur un support coloré
When le fond et le thème changent
Then le support reste visible autour des dessins, les couleurs des variantes
à contour restent fixes et seule l’introduction animée présente des reflets.

### UC-003 - Suivre la couleur courante

Given `current-color` à côté des variantes en couleur
When la propriété CSS `color` héritée change
Then seule la silhouette sans contour prend la nouvelle couleur.

### UC-004 - Lire et répéter la séquence

Given `animated` au repos avec son dessin complet
When le parent demande `running` sans répétition puis essaie une lecture en boucle
Then la séquence CSS de 3 s reproduit les étapes du SVG,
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

Given un appel à `logoVariants` avec ou sans classes supplémentaires
When le consommateur choisit une des quatre variantes, passe `undefined`
ou omet la variante ou l’argument
Then la fonction accepte les quatre choix, applique le même défaut que le
composant et conserve les classes fournies dans la chaîne renvoyée.
