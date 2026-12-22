---
revision: 1
date: 2026-12-22
---

# LogoIcon

## Overview

`LogoIcon` affiche l’icône de Powercoach. Sans `variant`, le composant
conserve le dessin historique en 32 × 25. Choisissez explicitement l’une des
douze variantes de la collection pour afficher son SVG au format 426 × 426.

## Anatomy

`LogoIcon` est un composant unique. Sa racine est le SVG auquel s’appliquent
les attributs natifs et la référence du consommateur.

```tsx
import { LogoIcon } from '@powercoach/ui'

export function Marque() {
  return <LogoIcon variant="glossy" width={96} height={96} role="img" aria-label="Powercoach" />
}
```

## Examples

### EX-001 - Comparer les douze variantes

Context: Une personne choisit un rendu pour un support de couleur. Elle peut changer la couleur du texte et le fond de la galerie, puis comparer les deux thèmes.

Expected behavior: Chaque légende désigne le SVG de référence du tableau. Le fond de la galerie reste visible derrière 01 et 08 à 12. Seule la silhouette
de 12 prend la couleur du texte. Les autres dessins gardent leurs couleurs, y compris les reflets de 01 à 03 et les aplats de 11.

Covers: UC-001, UC-002, UC-003

```tsx
import { LogoIcon } from '@powercoach/ui'

const variantes = [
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

export function Galerie({ fond = '#999999', couleur = '#15398a' }) {
  return (
    <div>
      {variantes.map((variant) => (
        <figure key={variant}>
          <figcaption>{variant}</figcaption>
          <div style={{ backgroundColor: fond, color: couleur }}>
            <LogoIcon variant={variant} width={96} height={96} aria-hidden="true" />
          </div>
        </figure>
      ))}
    </div>
  )
}
```

### EX-002 - Retrouver les rendus historiques

Context: Un écran existant utilise encore les deux variantes historiques. Le fond gris permet de les comparer en thème clair et en thème sombre.

Expected behavior: L’omission, `undefined` et `foreground` donnent le même dessin. `background` conserve son traitement inverse. Avec `null`, toute l’icône
hérite du `fill` violet de l’exemple. Chaque sortie montre la chaîne de classes associée, entre guillemets.

Covers: UC-004, UC-005, UC-008

```tsx
import { LogoIcon, logoIconVariants } from '@powercoach/ui'

export function Historique() {
  return (
    <div style={{ backgroundColor: '#999999', fill: 'purple' }}>
      <p>Sans variante</p>
      <LogoIcon aria-hidden="true" />
      <output>{JSON.stringify(logoIconVariants())}</output>
      {([undefined, 'foreground', 'background', null] as const).map((variant) => (
        <figure key={String(variant)}>
          <figcaption>{String(variant)}</figcaption>
          <LogoIcon variant={variant} aria-hidden="true" />
          <output>{JSON.stringify(logoIconVariants({ variant }))}</output>
        </figure>
      ))}
    </div>
  )
}
```

### EX-003 - Afficher deux exemplaires indépendants

Context: Deux emplacements présentent le même dessin. Le premier peut être masqué, remplacé ou retiré. Le second permet de lire la référence SVG et les classes calculées pour la variante choisie.

Expected behavior: Le second dessin reste intact à chaque changement du premier, y compris les reflets. Le bouton affiche le nom accessible lu sur le SVG. Le survol affiche le repère du second exemplaire. La sortie des classes contient la classe fournie par le consommateur.

Covers: UC-006, UC-007, UC-008

```tsx
import { LogoIcon, logoIconVariants } from '@powercoach/ui'
import { useRef, useState, type ComponentProps } from 'react'

export function Exemplaires({
  variant = 'glossy'
}: Pick<ComponentProps<typeof LogoIcon>, 'variant'>) {
  const [etat, choisir] = useState('visible')
  const [nom, afficher] = useState('')
  const [repere, signaler] = useState('')
  const ref = useRef<SVGSVGElement>(null)
  const dimensions = { width: 96, height: 96 }
  const remplacement = variant === 'mono-black' ? 'mono-white' : 'mono-black'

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
            {...dimensions}
            aria-hidden="true"
            style={{ display: etat === 'masqué' ? 'none' : 'block' }}
            variant={etat === 'remplacé' ? remplacement : variant}
          />
        )}
        <LogoIcon
          {...dimensions}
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

### EX-004 - Conserver la marque de chargement

Context: Un écran utilise la couverture de chargement par défaut.

Expected behavior: La couverture entièrement visible présente l’icône
historique de couleur Background sur le fond Foreground du thème de l’écran.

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

| Prop                 | Type                                                                                    | Défaut           | Effet                                                                                                                        |
| -------------------- | --------------------------------------------------------------------------------------- | ---------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `variant`            | `"foreground"`, `"background"`, une des douze valeurs ci-dessous, `null` ou `undefined` | `"foreground"`   | Sélectionne le dessin et son traitement.                                                                                     |
| `ref`                | `React.Ref<SVGSVGElement>`                                                              | Aucune           | Désigne le SVG de cet exemplaire.                                                                                            |
| Attributs SVG natifs | Props SVG React                                                                         | Selon l’attribut | Conservent notamment les dimensions fournies, `className`, `style`, les attributs ARIA et `data-*` et les événements natifs. |

#### Collection

Le numéro correspond à la ligne des planches de comparaison. Le fichier SVG
indiqué dans chaque ligne est la référence visuelle.

| Nº  | `variant`         | Dessin                         | Fond        | SVG original                                  |
| --- | ----------------- | ------------------------------ | ----------- | --------------------------------------------- |
| 01  | `glossy`          | Reflets et contour             | Transparent | `powercoach-icone-01-reflets-transparent.svg` |
| 02  | `glossy-on-white` | Reflets et contour             | Blanc       | `powercoach-icone-02-reflets-sur-blanc.svg`   |
| 03  | `glossy-on-black` | Reflets et contour             | Noir        | `powercoach-icone-03-reflets-sur-noir.svg`    |
| 04  | `black-on-white`  | Noir                           | Blanc       | `powercoach-icone-04-noir-sur-blanc.svg`      |
| 05  | `white-on-black`  | Blanc                          | Noir        | `powercoach-icone-05-blanc-sur-noir.svg`      |
| 06  | `black-on-amber`  | Noir                           | Ambre       | `powercoach-icone-06-noir-sur-ambre.svg`      |
| 07  | `amber-on-black`  | Ambre                          | Noir        | `powercoach-icone-07-ambre-sur-noir.svg`      |
| 08  | `mono-black`      | Noir                           | Transparent | `powercoach-icone-08-noir-transparent.svg`    |
| 09  | `mono-white`      | Blanc                          | Transparent | `powercoach-icone-09-blanc-transparent.svg`   |
| 10  | `mono-amber`      | Ambre                          | Transparent | `powercoach-icone-10-ambre-transparent.svg`   |
| 11  | `flat-outlined`   | Aplats et contour sans reflets | Transparent | `powercoach-icone-11-aplats-transparent.svg`  |
| 12  | `current-color`   | Couleur CSS courante           | Transparent | `powercoach-icone-12-currentColor.svg`        |

#### Fonction de classes

Les types publics existants restent disponibles. `logoIconVariants` renvoie une
chaîne de classes. Son argument facultatif accepte `variant` avec les mêmes
valeurs que le composant, ainsi que `class` ou `className` de type `ClassValue`.
Sans argument, avec `variant` omis ou avec `undefined`, la fonction applique
`foreground`. Avec `null`, elle renvoie une chaîne vide
avant l’ajout des classes du consommateur. Le composant produit le dessin SVG.

## Accessibility

Le consommateur peut fournir un nom accessible avec `role="img"` et
`aria-label="Powercoach"` ou signaler un usage décoratif avec
`aria-hidden="true"`, comme dans la galerie.
Dans [LoadingCover](LoadingCover.md#logo), la marque reste décorative et inerte.

## Behavior

### Fidélité des douze variantes

Le canevas source mesure 426 × 426 et conserve le `viewBox` `29 172 426 426`.
À taille, fond, couleur CSS, navigateur, zoom et densité de pixels identiques,
le résultat doit être identique pixel par pixel au SVG correspondant, y compris
les marges, le cadrage, les proportions, les ouvertures et les contours.
Chaque exemplaire garde son rendu propre, même lorsque son voisin utilise
le même dessin puis disparaît ou change de variante.

Les fonds de 02 à 07 sont opaques sur tout le canevas. Les autres variantes
laissent apparaître le support à travers les zones transparentes. Les damiers
des planches illustrent cette transparence.

Le thème ne recolore aucune des variantes 01 à 11. Les reflets et dégradés
de 01 à 03 suivent leur original. Les aplats utilisent le noir `#000000`,
le blanc `#FFFFFF` et l’ambre `#FFB400` selon le tableau. La variante 11
associe l’ambre du P et des disques au contour `#010103`. La variante 12 utilise
`currentColor` et suit donc la propriété CSS `color`, y compris par héritage.
Le bleu de la planche est un exemple de couleur.

### Dessin historique

L’icône historique mesure 32 × 25, sans fond ni reflets. Le thème détermine
les couleurs sémantiques de la silhouette entière.

| `variant`                         | Couleur       | Thème clair       | Thème sombre                                        |
| --------------------------------- | ------------- | ----------------- | --------------------------------------------------- |
| Omis, `undefined` ou `foreground` | Foreground    | `neutral-800`     | `neutral-100`                                       |
| `background`                      | Background    | Blanc             | Mélange de 95 % de `neutral-950` et de 5 % de blanc |
| `null`                            | `fill` hérité | Noir initialement | Noir initialement                                   |

Avec `null`, le remplissage hérité ne s’inverse pas automatiquement au
changement de thème.

[LoadingCover.Logo](LoadingCover.md#logo) conserve le traitement historique
`foreground` par défaut. Sur la couverture inversée, l’icône apparaît donc
en Background sur le fond Foreground du thème de l’écran. Le choix
`variant={null}` de l’icône conserve un dessin, tandis que `logo={null}` sur
`LoadingCover.Root` retire la marque.

## Use Cases

### UC-001 - Reproduire chaque SVG de la collection

Given les douze SVG de référence et les douze valeurs de `variant` du tableau
When chaque variante est rendue dans les mêmes conditions que son original
Then le résultat est identique pixel par pixel, avec le canevas 426 × 426,
le cadrage, les marges, les ouvertures et les proportions de la source.

### UC-002 - Préserver les fonds et les traitements fixes

Given les douze variantes sur un support coloré
When le fond du support et le thème changent
Then 02 à 07 gardent leur fond opaque intégral, les autres laissent voir le
support dans les zones transparentes et 01 à 11 conservent leurs couleurs,
avec les reflets de 01 à 03 et le contour sans reflets de 11.

### UC-003 - Suivre la couleur courante

Given `current-color` à côté d’une variante monochrome fixe
When la propriété CSS `color` héritée change
Then seule la silhouette de `current-color` prend la nouvelle couleur et
les zones transparentes le restent.

### UC-004 - Afficher les variantes historiques

Given `LogoIcon` sans `variant`, avec `undefined`, `foreground` ou `background`
When le thème passe de clair à sombre puis revient en clair
Then les trois premiers affichent le rendu `foreground` et le dernier le rendu
`background`, chacun avec les couleurs historiques du thème et le format 32 × 25.

### UC-005 - Préserver le remplissage hérité

Given `variant={null}` avec des valeurs CSS `fill` et `color` distinctes
When le thème change
Then toute l’icône suit `fill` sans inversion automatique et le dessin reste
celui de la version historique.

### UC-006 - Isoler les exemplaires

Given deux exemplaires de la même variante de la collection
When le premier est masqué, change de variante ou est retiré
Then le second conserve exactement son dessin, y compris ses éventuels reflets.

### UC-007 - Utiliser le SVG natif

Given un consommateur qui fournit dimensions, classe, style, attributs ARIA,
attributs de données, événement natif et référence
When il affiche le composant et déclenche l’événement
Then la référence désigne le SVG portant ces attributs et le gestionnaire
fourni reçoit l’événement. Le même SVG peut servir d’image nommée ou décorative
selon les attributs transmis.

### UC-008 - Obtenir les classes de la variante

Given un appel à `logoIconVariants` avec ou sans classes supplémentaires
When le consommateur choisit une des douze variantes, une valeur historique,
`null`, `undefined` ou omet la variante ou l’argument
Then la fonction accepte le choix, applique les règles de défaut et de `null`
décrites plus haut et conserve les classes fournies dans la chaîne renvoyée.

### UC-009 - Conserver le rendu de chargement

Given une `LoadingCover.Root` qui utilise sa marque par défaut
When la couverture est entièrement visible en thème clair ou sombre
Then la marque visible reste l’icône historique décorative de couleur
Background sur le fond Foreground.
