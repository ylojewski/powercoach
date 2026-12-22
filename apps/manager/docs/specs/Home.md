---
revision: 5
date: 2026-12-22
---

# Home

## Vue d’ensemble

Home occupe toute la surface disponible du Manager sur `/` et sur les cinq
routes des rubriques. Un seul
[Tiles](../../../../packages/ui/docs/design-system/components/Tiles.md)
de Powercoach UI contient exactement deux tuiles. La tuile `sidebar` contient
uniquement le lien de retour à l’accueil. Un seul
[Rails](../../../../packages/ui/docs/design-system/components/Rails.md)
remplit toute la largeur et toute la hauteur de `content`, même quand tous
les panneaux sont repliés. Les noms des deux tuiles ne sont pas affichés.

## Lien de retour à l’accueil

Sur `/` et les cinq routes des rubriques, le lien porte le nom accessible
« Accueil Powercoach ». Seul le P de Powercoach UI
([LogoIcon](../../../../packages/ui/docs/design-system/components/LogoIcon.md))
est visible. Il mesure `3rem` de côté, soit `48px` avec une taille de police
racine de `16px`. Home affiche la variante `glossy-on-white` par défaut et
`glossy-on-black` en mode sombre.

Le lien occupe le premier emplacement de `72 × 72px` dans le flux de
`sidebar`, à gauche de la barre horizontale ou en haut de la barre
verticale. Le P est centré sur les deux axes de cet emplacement. Le reste
de la barre est vide et inactif.

Au clic ou au clavier, le lien mène à `/` sans paramètres de recherche ni
fragment. Les cinq rails se replient sans rechargement. Précédent permet
de retrouver la rubrique quittée. Si l’adresse est déjà
exactement `/`, l’activation laisse l’adresse et l’historique inchangés.

## Rubriques et navigation

Les cinq rails présentent les libellés suivants dans cet ordre, quelle que
soit l’orientation. Les cinq panneaux restent vides, y compris à l’ouverture.

| Libellé    | Destination |
| ---------- | ----------- |
| `programs` | `/programs` |
| `reviews`  | `/reviews`  |
| `messages` | `/messages` |
| `notes`    | `/notes`    |
| `stats`    | `/stats`    |

L’URL détermine la sélection. Sur `/`, tous les rails sont repliés et
l’adresse reste `/`. Sur chacune des cinq routes, seul le rail correspondant
est ouvert. Les paramètres de recherche et le fragment ne changent pas la
sélection. Les chemins inconnus, y compris les sous-chemins non déclarés
des rubriques, conservent le traitement 404 habituel.

Activer un rail fermé au pointeur ou au clavier ouvre sa destination et
ajoute une étape à l’historique. Réactiver le rail ouvert laisse son panneau,
l’URL et l’historique inchangés. Précédent et Suivant rétablissent la
sélection de l’adresse retrouvée.

Lors d’un accès direct, la première image visible présente déjà la bonne
orientation et les panneaux dans l’état attendu. Pendant la navigation
interne entre ces adresses et les changements de disposition, Home conserve
la même instance de Rails, sans rechargement, clignotement ni sélection
intermédiaire. Les changements de rubrique conservent les transitions par
défaut de Rails.

## Disposition

À toute largeur, Tiles utilise toute la surface disponible sans tracer de
contour extérieur ni lui réserver de place (`hidePerimeter` sur `Tiles.Root`).
La largeur intérieure de `Tiles.Root` détermine la disposition. Le seuil
`3xl` de Tiles vaut `48rem`, soit `768px` avec une taille de police racine
de `16px`.

- Sous `48rem`, `sidebar` occupe toute la largeur en haut et mesure `72px` de
  haut. En dessous, `content` prend toute la largeur et la hauteur restante.
  Les cinq rails sont horizontaux et gardent uniquement leurs bordures
  haute et basse.
- À partir de `48rem` inclus, `sidebar` occupe toute la hauteur à gauche et
  mesure `72px` de large. À droite, `content` prend toute la hauteur et la
  largeur restante. Les cinq rails sont verticaux, leur orientation par
  défaut, et gardent uniquement leurs bordures gauche et droite.

Les `72px` sont des pixels CSS fixes et comprennent le séparateur de `1px`
entre `sidebar` et `content`. Les bordures de chaque rail suivent son
orientation (`railBorders="parallel"` sur `Rails.List`). Les jointures entre
rails conservent leur épaisseur habituelle. Home garde les transitions par
défaut de Tiles et de Rails.

## Exemples

### EX-001 - Home étroite

Pour une surface disponible de `390 × 800px` sous le seuil, `sidebar` mesure
`390 × 72px`. Le P `glossy-on-white` est centré dans le premier
carré de `72px` à gauche en mode clair.
Rails remplit les `390 × 728px` de `content` en dessous.
Sur `/`, les cinq rails horizontaux sont repliés, sans bordure à gauche
ni à droite.

### EX-002 - Home large

Pour une surface disponible de `1200 × 800px` au-dessus du seuil, `sidebar`
mesure `72 × 800px`. En mode sombre, le P `glossy-on-black` est centré
dans le premier carré de `72px` en haut de la barre.
Rails remplit les `1128 × 800px` de `content` à droite.
Sur `/reviews`, le panneau vide de `reviews` est ouvert entre les rails
verticaux `reviews` et `messages`. Aucun rail n’a de bordure en haut ou en bas.

### EX-003 - Parcourir les rubriques et revenir à l’accueil

Depuis `/`, activer `messages` puis `notes` mène à `/messages` puis à
`/notes`. Précédent rouvre `messages`. Un second retour retrouve `/` avec
tous les rails repliés. Suivant rouvre `messages`.

### EX-004 - Revenir à l’accueil par le P

Depuis `/stats?periode=7#detail`, cliquer sur le P mène à `/` et replie
`stats`. Même après un second clic sur le P, Précédent rétablit directement
`/stats?periode=7#detail` avec `stats` ouvert.

## Cas d’utilisation

### UC-001 - Ouvrir Home

À l’ouverture de `/`, les deux tuiles couvrent ensemble la surface disponible
sans contour extérieur de Tiles. L’adresse reste `/`. La tuile `sidebar`
affiche uniquement le P. Dès la première image visible, `content`
présente les cinq rails repliés dans l’ordre prévu.

### UC-002 - Redimensionner Home sous le seuil

Tant que la largeur intérieure reste inférieure à `48rem`, la tuile du haut
garde une hauteur de `72px`. Les deux tuiles suivent toute la largeur et
`content` absorbe toute variation de hauteur disponible. Rails reste
horizontal et remplit `content` sur les deux axes. Le séparateur horizontal
de `1px` reste compris dans la hauteur de `sidebar`. Chaque rail garde ses
bordures haute et basse, sans bordure à gauche ni à droite.

### UC-003 - Redimensionner Home au seuil ou au-dessus

Dès que la largeur intérieure atteint `48rem`, la tuile de gauche mesure
`72px` de large. Elle conserve cette largeur au-delà du seuil. Les deux
tuiles suivent toute la hauteur et `content` absorbe toute variation de
largeur disponible. Rails reste vertical et remplit `content` sur les deux
axes. Le séparateur vertical de `1px` reste compris dans la largeur de
`sidebar`. Chaque rail garde ses bordures gauche et droite, sans bordure
en haut ni en bas.

### UC-004 - Franchir le seuil dans les deux sens

En passant de moins de `48rem` à `48rem` ou plus, puis en repassant sous le
seuil, `sidebar` passe du haut à gauche puis revient en haut. À chaque
changement, Rails suit les dimensions de `content` pendant la transition
par défaut de Tiles. Il passe de l’horizontale à la verticale puis revient
à l’horizontale. Les bordures des cinq rails suivent chaque changement
d’orientation sans interrompre la transition ni modifier l’épaisseur des
jointures. L’URL et la sélection restent identiques. Un panneau déjà ouvert
reste déployé sans clignotement ni nouvelle ouverture.

### UC-005 - Accéder directement à une rubrique

En ouvrant chacune des cinq destinations, avec ou sans paramètres de
recherche et fragment, on voit dès la première image le seul panneau
correspondant déployé et vide. Par exemple, `/stats?periode=7#detail`
ouvre `stats`. Un sous-chemin non déclaré comme `/stats/detail` reste en 404.

### UC-006 - Ouvrir un rail au pointeur ou au clavier

Pour chacun des cinq rails, l’activer depuis `/` ou une autre rubrique
mène à sa destination en une étape d’historique. Seul le panneau
choisi est alors ouvert. Réactiver ce rail le laisse ouvert sans navigation
supplémentaire.

### UC-007 - Suivre l’historique sans recharger Rails

Après plusieurs changements de rubrique, Précédent et Suivant retrouvent
le rail de chaque URL ou les cinq rails repliés sur `/`. Pendant tout le
parcours, le même Rails reste affiché sans rechargement, clignotement ni
passage par une sélection provisoire.

### UC-008 - Repérer le lien dans les deux orientations

Sur `/` et dans chaque rubrique, le lien « Accueil Powercoach » occupe les
`72px` à gauche de la barre du haut sous `48rem`, puis les `72px` en haut
de la barre de gauche dès `48rem`. Le P de `3rem` de côté reste centré sur les
deux axes dans ce premier emplacement quand on
franchit le seuil dans les deux sens. Cliquer ailleurs dans la barre
laisse l’URL et la sélection inchangées.

### UC-009 - Activer le P au pointeur ou au clavier

Depuis chacune des cinq rubriques, cliquer sur le lien ou le sélectionner
au clavier puis appuyer sur Entrée ramène à `/` et replie tous les rails
sans rechargement. Les paramètres de recherche et le fragment disparaissent,
y compris depuis une adresse telle que `/?periode=7#detail`. Une nouvelle
activation sur `/` ne crée aucune étape d’historique. Après un retour depuis
une rubrique, Précédent rétablit son adresse et son panneau ouvert.

### UC-010 - Changer de thème

Dans les deux orientations, sur `/` comme dans chaque rubrique, le P
s’affiche en `glossy-on-white` par défaut. Activer le mode sombre affiche
`glossy-on-black`. Revenir au mode clair rétablit `glossy-on-white`.
Le P conserve sa taille et son centrage dans le lien « Accueil Powercoach ».

## Hors périmètre

- Ajouter du contenu aux panneaux ou un autre élément dans `sidebar`.
- Modifier l’épaisseur des séparateurs ou les animations de Tiles et de Rails.
- Modifier le traitement des routes inconnues ou la navigation des drawers
  définie dans [BottomSheetMigration](./BottomSheetMigration.md).
