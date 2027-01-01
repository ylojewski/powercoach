---
revision: 8
date: 2026-12-31
---

# Home

## Vue d’ensemble

Home occupe toute la surface disponible du Manager sur l’accueil et les
cinq rubriques du coach ou d’un athlète. Un seul
[Tiles](../../../../packages/ui/docs/design-system/components/Tiles.md)
de Powercoach UI contient exactement deux tuiles. La tuile `sidebar` contient
le lien de retour à l’accueil du coach puis les menus du coach et des
athlètes. Un seul
[Rails](../../../../packages/ui/docs/design-system/components/Rails.md)
remplit toute la largeur et toute la hauteur de `content`, même quand tous
les panneaux sont repliés. Les noms des deux tuiles ne sont pas affichés.

## Lien de retour à l’accueil

Sur toutes ces routes, le lien porte le nom accessible
« Accueil Powercoach ». Seul le P de Powercoach UI
([LogoIcon](../../../../packages/ui/docs/design-system/components/LogoIcon.md))
est visible. Il mesure `3rem` de côté, soit `48px` avec une taille de police
racine de `16px`. Home affiche le P en couleur avec un contour
noir en mode clair (`black-outline`) et blanc en mode sombre (`white-outline`).

Le lien occupe le premier emplacement de `72 × 72px` dans le flux de
`sidebar`, à gauche de la barre horizontale ou en haut de la barre
verticale. Le P est centré sur les deux axes de cet emplacement.

Au clic ou au clavier, le lien mène à `/` sans paramètres de recherche ni
fragment. Les cinq rails se replient sans rechargement. Précédent permet
de retrouver la page quittée. Si l’adresse est déjà
exactement `/`, l’activation laisse l’adresse et l’historique inchangés.

## Personnes dans la barre

Home utilise le coach et les athlètes renvoyés par
[`GET /v1/coach/roster`](../../../api/docs/specifications/v1/coach/roster.md)
sans filtre d’organisation. Les athlètes apparaissent dans l’ordre reçu.
Chaque avatar affiche en majuscules l’initiale du prénom et celle du nom
de la personne. Le menu présente son prénom et son nom complets.

Dans la barre verticale, un séparateur horizontal de `1px` sur toute la
largeur suit le P. Viennent ensuite le coach, un second séparateur identique
puis un avatar par athlète, sans séparateur entre athlètes. Dans la barre
horizontale, cet ordre se lit de gauche à droite et les deux séparateurs
verticaux de `1px` occupent toute la hauteur. Si la liste est vide, le
coach reste seul entre les deux séparateurs.

Chaque personne occupe une case de `72 × 72px`. Le P, le coach et les
deux séparateurs restent fixes. Si la place manque, seule la liste des
athlètes défile dans l’axe de la barre. Les cases gardent leur taille.

## Menus des avatars

[AvatarMenu](../../../../packages/ui/docs/design-system/components/AvatarMenu.md)
suit l’orientation de la barre. Sur chaque accueil et dans chaque rubrique,
les avatars du coach et des athlètes sont en taille `xl`. Chaque bouton mesure
`3rem` de côté, soit `48px` avec une taille de police racine de `16px`.
Il reste centré sur les deux axes de sa case, même quand son menu est ouvert
ou sa rubrique active (`disableTranslation`). Son nom accessible suit le modèle
« Navigation de Prénom Nom ». Le menu ouvert conserve la taille `md`, y
compris pour le nom complet et les six liens.

Le survol de toute la case inactive, marges comprises, lui donne le fond
`bg-muted` de la variante `ghost` de
[Button](../../../../packages/ui/docs/design-system/components/Button.md).
Seul le bouton ouvre le menu. Le survol du bouton, le clic, l’appui tactile
et l’activation au clavier suivent le comportement d’AvatarMenu. Ces gestes
laissent l’URL, l’historique et la sélection inchangés. Les flèches suivent
l’orientation du menu. Les marges de la case ne déclenchent aucune action.

Sous le nom complet, le menu présente ces six liens dans cet ordre.
Le lien `home` mène à l’accueil de la personne. Les cinq autres liens
reprennent les libellés et l’ordre des cinq rails dans les deux orientations.

| Libellé    | Icône            | Coach       | Athlète            |
| ---------- | ---------------- | ----------- | ------------------ |
| `home`     | `Home`           | `/`         | `/<slug>`          |
| `programs` | `Dumbbell`       | `/programs` | `/<slug>/programs` |
| `reviews`  | `MonitorPlay`    | `/reviews`  | `/<slug>/reviews`  |
| `messages` | `MessagesSquare` | `/messages` | `/<slug>/messages` |
| `notes`    | `NotebookPen`    | `/notes`    | `/<slug>/notes`    |
| `stats`    | `ChartLine`      | `/stats`    | `/<slug>/stats`    |

## Adresses et sélection

Pour chaque athlète, `<slug>` désigne la valeur complète du champ
`athletes[].slug` reçu de l’API. Home la reprend telle quelle dans les six
adresses et compare le segment entier pour retrouver la personne. Le Manager
ne recompose le slug ni à partir du nom actuel ni à partir de l’identifiant.

En attendant les données, Home garde le P et les routes du coach utilisables
sans afficher d’avatar fictif. Un accès direct à une adresse d’athlète
attend les données pour identifier la personne. Après réception de la liste,
un slug sans correspondance suit le traitement 404 habituel. Les chemins
inconnus, y compris les sous-chemins non déclarés des rubriques, conservent
ce traitement.

L’URL détermine la personne et la sélection. Les paramètres de recherche et le
fragment ne les modifient pas. Les cinq panneaux restent vides.

- Sur `/` et `/<slug>`, tous les rails sont repliés et aucune case n’est
  active. L’adresse de l’accueil de l’athlète conserve son slug.
- Sur une rubrique, seul le rail correspondant est ouvert. Seuls l’avatar
  de la personne consultée et le lien de cette rubrique dans son menu sont
  actifs. Toute sa case passe en thème inversé, sombre en thème clair et
  claire en thème sombre. Cette inversion prime sur le fond de survol.
  Ouvrir un autre menu conserve la sélection.

## Navigation

Activer un lien de menu mène à la destination de la personne dont le menu
est ouvert et ferme le menu. Changer de personne par ce moyen reste possible
pour une même rubrique. Les rails, eux, conservent la personne de l’URL.

Activer un rail fermé au pointeur ou au clavier ouvre sa destination et
ajoute une étape à l’historique. Réactiver le rail ouvert laisse son panneau,
l’URL et l’historique inchangés. Précédent et Suivant rétablissent la personne
et la sélection de l’adresse retrouvée.

Lors d’un accès direct, la première image visible de Rails présente déjà la bonne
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
`390 × 72px`. Le P `black-outline` est centré dans le premier
carré de `72px` à gauche en mode clair.
Rails remplit les `390 × 728px` de `content` en dessous.
Sur `/`, les cinq rails horizontaux sont repliés, sans bordure à gauche
ni à droite.

### EX-002 - Home large

Pour une surface disponible de `1200 × 800px` au-dessus du seuil, `sidebar`
mesure `72 × 800px`. En mode sombre, le P `white-outline` est centré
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

### EX-005 - Consulter une athlète depuis le menu

Sur `/reviews`, la case du coach est active. Survoler le bouton « Navigation
de Léa Le Gall » affiche le nom de Léa puis ses six liens. La case du coach
reste active. Si l’API fournit le slug `lea-le-gall-42`, choisir `home`
mène à `/lea-le-gall-42`. Les cinq rails sont repliés et aucune case
n’est active. Activer le rail `notes` mène à `/lea-le-gall-42/notes`.
La case de Léa s’inverse et son menu signale `notes` comme lien actif.

### EX-006 - Retrouver un favori après une correction de nom

L’API renvoie désormais « Léa Martin » avec le même slug `lea-le-gall-42`.
À l’ouverture de `/lea-le-gall-42/notes?annee=2026#bilan`, la case `LM`
est active et le rail `notes` ouvert. Le menu présente « Léa Martin ».
Changer de rail vers `stats` utilise toujours le segment `lea-le-gall-42`.

### EX-007 - Ouvrir le menu d’un avatar agrandi

Sur `/`, avec une police racine de `16px`, le P, l’avatar du coach et celui
de Léa Martin mesurent chacun `48px` de côté. Ouvrir le menu du bouton
`LM` affiche « Léa Martin » et ses six liens en taille `md`. Choisir
`notes` mène à `/lea-le-gall-42/notes` si son slug est `lea-le-gall-42`.

## Cas d’utilisation

### UC-001 - Ouvrir Home

À l’ouverture de `/`, les deux tuiles couvrent ensemble la surface disponible
sans contour extérieur de Tiles. L’adresse reste `/`. La tuile `sidebar`
affiche le P puis les personnes dès que leurs données sont disponibles.
Dès la première image visible, `content` présente les cinq rails repliés
dans l’ordre prévu.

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

En ouvrant chacune des cinq destinations du coach, avec ou sans paramètres de
recherche et fragment, on voit dès la première image le seul panneau
correspondant déployé et vide. Par exemple, `/stats?periode=7#detail`
ouvre `stats`. Un sous-chemin non déclaré comme `/stats/detail` reste en 404.

### UC-006 - Ouvrir un rail au pointeur ou au clavier

Pour chacun des cinq rails, l’activer depuis `/` ou une autre rubrique
mène à sa destination en une étape d’historique. Seul le panneau
choisi est alors ouvert. Réactiver ce rail le laisse ouvert sans navigation
supplémentaire.

### UC-007 - Suivre l’historique sans recharger Rails

Après plusieurs changements de rubrique ou de personne, Précédent et Suivant
retrouvent la personne et le rail de chaque URL ou les cinq rails repliés
sur l’accueil correspondant. Pendant tout le
parcours, le même Rails reste affiché sans rechargement, clignotement ni
passage par une sélection provisoire.

### UC-008 - Repérer le lien dans les deux orientations

Sur chaque accueil et dans chaque rubrique, le lien « Accueil Powercoach » occupe les
`72px` à gauche de la barre du haut sous `48rem`, puis les `72px` en haut
de la barre de gauche dès `48rem`. Le P de `3rem` de côté reste centré sur les
deux axes dans ce premier emplacement quand on franchit le seuil dans les
deux sens. Cliquer dans une zone vide de la barre laisse l’URL et la
sélection inchangées.

### UC-009 - Activer le P au pointeur ou au clavier

Depuis l’accueil d’un athlète ou chacune des cinq rubriques de toute
personne, cliquer sur le lien ou le sélectionner au clavier puis appuyer
sur Entrée ramène à `/` et replie tous les rails
sans rechargement. Les paramètres de recherche et le fragment disparaissent,
y compris depuis une adresse telle que `/?periode=7#detail`. Une nouvelle
activation sur `/` ne crée aucune étape d’historique. Après un retour depuis
une rubrique, Précédent rétablit son adresse et son panneau ouvert.

### UC-010 - Changer de thème

Dans les deux orientations, sur chaque accueil et dans chaque rubrique,
le P reste visible quand on change de thème. La variante `black-outline`
du mode clair cède la place à `white-outline` en mode sombre. Revenir
au mode clair rétablit `black-outline`. Le P de `3rem` reste centré dans
le premier emplacement de `72 × 72px`. Le lien conserve son nom accessible
« Accueil Powercoach ».

### UC-011 - Afficher les personnes renvoyées par l’API

Avant réception des données, le P et les rails du coach fonctionnent déjà
et aucun avatar fictif n’apparaît. À réception de la réponse sans filtre,
le coach occupe la case entre les deux séparateurs. Chaque athlète reçu
a ensuite sa propre case, dans l’ordre de la réponse, même en cas
d’homonymie. Chacun porte les initiales de son prénom et de son nom.
Avec une liste vide, l’espace après le second séparateur reste vide.

### UC-012 - Parcourir une longue liste dans les deux orientations

En vertical, les deux séparateurs traversent toute la largeur de la barre.
En horizontal, ils traversent toute sa hauteur. Dans les deux cas, on peut
faire défiler les athlètes jusqu’au dernier dans l’axe de la barre, sans
déplacer le P, le coach ou les séparateurs. Les cases restent carrées,
sans séparateur entre athlètes. Le menu suit l’orientation de la barre.

### UC-013 - Survoler une case puis ouvrir un menu

Survoler la marge d’une case inactive colore tout le carré comme un bouton
`ghost` survolé. Le menu reste fermé. Atteindre le bouton centré ouvre
le menu sans déplacer l’avatar. Cliquer sur l’avatar ou ouvrir son menu
au tactile ou au clavier ne navigue pas. Le menu identifié par le nom
complet présente les six liens avec les libellés, icônes et destinations
prévus. Fermer le menu sans suivre de lien laisse la page et l’historique
inchangés.

### UC-014 - Choisir un accueil dans un menu

Depuis une rubrique, suivre `home` dans le menu du coach mène à `/`.
Dans le menu d’un athlète, le même lien mène à `/<slug>`. Dans les deux
cas, le menu se ferme, les rails se replient et aucune case ne reste
active. Le prochain rail ouvert conserve le contexte de cet accueil.

### UC-015 - Changer de personne ou de rubrique

Pour chacune des cinq rubriques, suivre le lien d’un athlète ouvre son
panneau à `/<slug>/<rubrique>`. Choisir cette même rubrique dans le menu
d’un autre athlète change le slug et déplace la sélection sur sa case.
L’ouvrir ensuite dans le menu du coach mène à `/<rubrique>`. À chaque
étape, seuls la case et le lien de rubrique de la personne consultée sont
actifs. Changer de rail au pointeur ou au clavier conserve le préfixe de
l’adresse de cette personne.

### UC-016 - Reconnaître la personne active

En thème clair, toute la case active est sombre. En thème sombre, elle
est claire. La survoler conserve cette inversion. Ouvrir le menu d’une
autre personne ne lui transfère pas la sélection. Revenir à l’un des
accueils retire l’inversion.

### UC-017 - Accéder directement à une adresse d’athlète

À l’ouverture d’un accueil ou d’une rubrique d’athlète, l’adresse demandée
est conservée pendant le chargement. Dès que les données permettent de
reconnaître le slug complet, la personne et les panneaux correspondent
à l’adresse, y compris avec paramètres et fragment. Deux homonymes sont
distingués par leurs slugs. Un changement de nom dans les données laisse
les anciens favoris utilisables avec le nom et les initiales à jour.
Un segment absent de la réponse reçue, même s’il partage la fin d’un slug
connu, ou un sous-chemin inconnu mène à la 404 habituelle.

### UC-018 - Garder la taille du menu avec les avatars agrandis

Dans la barre horizontale comme dans la barre verticale, chaque avatar
à initiales mesure `3rem` de côté et reste centré dans sa case de
`72 × 72px`. Ouvrir le menu du coach ou d’un athlète affiche le menu
en taille `md`. Suivre un lien ferme le menu et conserve la taille et le
centrage de tous les avatars sur la page de destination.

## Hors périmètre

- Ajouter des photos aux avatars.
- Ajouter du contenu aux panneaux ou une sélection d’organisation.
- Calculer ou modifier les slugs dans le Manager.
- Ajouter des écrans d’erreur, une relance ou des données de secours.
- Modifier le séparateur entre les tuiles ou les animations de Tiles, de
  Rails et d’AvatarMenu.
- Modifier le traitement des routes inconnues ou la navigation des drawers
  définie dans [BottomSheetMigration](./BottomSheetMigration.md).
