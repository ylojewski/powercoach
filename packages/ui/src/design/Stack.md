# Composer une maquette avec Stack

À quel exercice se rapportent les huit répétitions ? La personne qui consulte
sa séance entre deux séries doit pouvoir répondre d’un coup d’œil. Faites
varier la distance entre les lignes pour rendre les groupes visibles avant
même la lecture.

## Trois exercices, une même hauteur

Placez côte à côte deux copies du même contenu. Gardez la largeur, les caractères,
les interlignes et les marges identiques. Pour cette maquette, chaque nom occupe
24 px de haut et chaque prescription 20 px, sur une ligne chacun. Les positions
sont mesurées depuis le haut du premier titre, avec une racine à 16 px.

| Ligne                        | Écart uniforme avant | Haut de la ligne | Écart groupé avant | Haut de la ligne |
| ---------------------------- | -------------------: | ---------------: | -----------------: | ---------------: |
| **Fentes**                   |                    — |             0 px |                  — |             0 px |
| 8 répétitions par côté       |                12 px |            36 px |               4 px |            28 px |
| **Squats**                   |                12 px |            68 px |              24 px |            72 px |
| 12 répétitions               |                12 px |           104 px |               4 px |           100 px |
| **Planche**                  |                12 px |           136 px |              24 px |           144 px |
| 30 secondes                  |                12 px |           172 px |               4 px |           172 px |
| **Bas de la dernière ligne** |                      |       **192 px** |                    |       **192 px** |

Les six lignes occupent 132 px. Les deux versions leur ajoutent 60 px de blanc.
Dans la première, cinq intervalles de 12 px placent la prescription des fentes
à mi-chemin entre deux titres. Dans la seconde, trois petits espaces de 4 px
relient chaque nom à sa prescription. Deux espaces de 24 px signalent les
changements d’exercice. On peut masquer les caractères et encore compter trois
groupes.

Pour reproduire la comparaison, passez de `spacing={12}` à `spacing="auto"`
dans cet exemple. Les hauteurs de ligne du tableau servent au calcul de la
maquette. En situation réelle, laissez les blocs grandir avec leur contenu.

```tsx
import { Heading, Stack, Text } from '@powercoach/ui'

export function Circuit() {
  return (
    <Stack spacing="auto">
      <Heading render={<h2 />}>Fentes</Heading>
      <Text>8 répétitions par côté</Text>
      <Heading render={<h2 />}>Squats</Heading>
      <Text>12 répétitions</Text>
      <Heading render={<h2 />}>Planche</Heading>
      <Text>30 secondes</Text>
    </Stack>
  )
}
```

## Placer les repères avant de régler les écarts

1. **Délimitez la page.** Tracez les bords utiles de l’écran après les zones
   réservées au système et les marges de page. Alignez sur le bord de début
   le titre de la séance, les sections et les surfaces de premier niveau.
2. **Choisissez les surfaces.** Une carte peut réunir une illustration, des
   consignes et une action. Pour la liste simple ci-dessus, la proximité
   suffit. Si vous retenez des cartes, alignez leurs bords entre eux et leurs
   textes sur un second repère commun à l’intérieur. Le remplissage de la
   carte appartient à la carte.
3. **Réservez les retraits aux dépendances.** Dans une liste illustrée,
   placez chaque prescription sous le début du nom, après la colonne d’icônes.
   Une ligne supplémentaire garde ce retrait. Un nouveau titre de section
   revient au repère de la page. En lecture de droite à gauche, le repère
   de début passe à droite.
4. **Réglez les intervalles entre voisins.** Retirez les marges décoratives
   superposées sur les enfants. Mesurez du bord d’une boîte au bord de la
   suivante. Une ombre de focus ou le blanc interne d’une ligne peuvent
   modifier l’écart perçu. Vérifiez aussi l’ensemble à taille réelle.

### Repères pour les maquettes mobiles

| Référence                           | Application à une séance                                                                                                                                                                                                             |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Apple, Human Interface Guidelines   | Tenez compte des zones sûres, des marges de lecture et du texte agrandi avec Dynamic Type. Pour une action sur iPhone, prévoyez une cible de 44 × 44 pt.                                                                             |
| Android, accessibilité              | Dessinez les limites tactiles séparément du pictogramme. Prévoyez 48 × 48 dp pour une action et vérifiez que deux cibles voisines restent distinctes.                                                                                |
| Material 3, mise en page adaptative | Séparez les marges extérieures, les gouttières entre colonnes et l’espace interne des surfaces. Réévaluez les colonnes selon la largeur disponible. Pour une première esquisse, essayez un pas de 8 dp avec des ajustements de 4 dp. |

Une icône de 24 dp centrée dans une cible de 48 dp laisse 12 dp de chaque
côté **dans** cette cible. L’espace entre deux boutons se mesure ensuite entre
leurs cibles. Augmenter cet espace ne rend pas un petit bouton plus facile
à atteindre. Conservez les unités de chaque plateforme sur les maquettes.
Sur le Web, vérifiez séparément les dimensions des éléments interactifs en
pixels CSS. Les écarts automatiques de Powercoach suivent la taille racine en
`rem`.

## Choisir une composition Powercoach

Commencez par une pile verticale automatique. Écrivez les enfants dans l’ordre
de lecture. Le plus grand des deux besoins en regard détermine l’intervalle.
À 16 px pour 1 rem, voici des points de départ vérifiables dans Storybook.

| Situation            | À suivre                                                                                                                                                       | À éviter                                                                                                            |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Titre et consigne    | Enchaînez directement `Heading` et `Text` pour obtenir 4 px. Le texte garde 12 px avant un autre texte et 24 px avant un nouveau titre.                        | Entourer chaque ligne d’un `div` rend tous ces blocs neutres.                                                       |
| Titre et deux cartes | Placez les deux `Card.Root` au même niveau après le titre. Vous obtenez 8 px puis 12 px sur les deux axes.                                                     | Ajouter une marge aux cartes ou ouvrir une pile par carte masque la relation entre les cartes.                      |
| Formulaire           | Gardez le libellé, la saisie et son aide dans un même `Field.Root`. Les champs et le bouton qui les suit gardent 16 px entre eux, même si une erreur apparaît. | Sortir l’erreur du champ crée un voisin indépendant et fragilise son association avec la saisie.                    |
| Deux sections        | Donnez `profile="section"` aux piles des sections pour obtenir 32 px entre elles. Réglez séparément le rythme de chacune.                                      | Appliquer 32 px à tous les descendants éloigne chaque prescription de son titre.                                    |
| Actions en ligne     | Utilisez `orientation="horizontal"` si les libellés tiennent, avec 8 px entre les boutons. Revenez en colonne quand ils deviennent longs.                      | Inverser les enfants pour le mode RTL modifie leur ordre de lecture. Utilisez `dir` ou héritez du sens du document. |

Une pile imbriquée forme un groupe neutre par défaut. Pour qualifier une
introduction composée de plusieurs lignes, utilisez par exemple
`<Stack profile="description">`. Le profil informe la pile parente. Le
réglage `spacing` agit à l’intérieur du groupe. Un fragment, lui, laisse
ses enfants participer directement à la pile.

### Adapter la densité

- **Consultation rapide.** Rapprochez le nom et la quantité à lire ensemble.
  Gardez un changement de rythme entre exercices, même sur un petit écran.
  Si la page déborde, laissez-la défiler.
- **Éléments équivalents.** Pour une rangée de commandes comparables, essayez
  un espacement uniforme comme `spacing={16}`. La valeur est en pixels CSS
  et remplace les préférences des voisins dans cette pile.
- **Surfaces jointives.** Réservez `spacing={0}` aux blocs dont les bords
  doivent se toucher. Vérifiez les bordures, le focus et la séparation des
  cibles. Les remplissages internes restent en place.

## Relire avant de valider

1. Masquez le texte et comptez les groupes. Rétablissez-le et demandez à
   quelle ligne appartient chaque quantité.
2. Doublez la taille du texte et essayez « Fentes arrière alternées avec
   haltères ». Le nom peut occuper deux lignes. La prescription reste
   entière, sans hauteur imposée ni chevauchement.
3. Testez les deux sens de lecture et la navigation au clavier. Vérifiez les
   niveaux de titres, les libellés et les contours de focus. Les espacements
   visuels complètent ces repères accessibles.
4. Affichez une erreur longue puis retirez la consigne qui précède une saisie.
   Vérifiez les nouveaux voisins, la valeur saisie et les cibles tactiles.
   Gardez les clés React des éléments conservés.

## Prompts à réutiliser

**Comparer deux rythmes**

> Crée deux versions côte à côte d’une séance avec Fentes, Squats et Planche,
> chaque nom suivi d’une prescription. Conserve le même contenu, la largeur,
> les marges et la typographie. Répartis 60 px de blanc en cinq écarts égaux
> dans la première version, puis en 4, 24, 4, 24 et 4 px dans la seconde.
> Annote les intervalles et vérifie que les deux hauteurs totales coïncident.

**Composer un écran**

> Maquette [écran] pour [largeur disponible] en partant de [contenu].
> Trace les marges de page, les alignements, les retraits et les limites
> tactiles. Regroupe les lignes à lire ensemble. Propose les piles Powercoach
> correspondantes et indique quels écarts relèvent des surfaces intérieures.
> Justifie chaque écart uniforme par la relation entre les blocs.

**Évaluer la lisibilité**

> Relis [maquette] en mode compact, avec texte agrandi puis en lecture de
> droite à gauche. Simule un libellé sur trois lignes et une erreur de saisie.
> Pour chaque confusion possible, nomme les deux voisins concernés, donne
> l’écart actuel et propose une correction qui préserve les cibles et le focus.

Consultez la [spécification de Stack](../../docs/design-system/components/Stack.md)
pour le détail des profils, des exemples et des exceptions.
