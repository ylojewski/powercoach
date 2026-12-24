---
revision: 1
date: 2026-12-22
---

# Identifier un athlète dans l’effectif du coach

## Overview

Le Manager utilise le `slug` de chaque athlète comme segment d’URL. À l’ouverture d’un lien, la comparaison du segment complet avec les slugs de l’effectif permet de retrouver la même personne, même en cas d’homonymie ou de changement de nom. Cette opération lit l’effectif. Elle ne crée ni ne modifie de fiche et ne propose aucune recherche par slug.

## Public Contract

### Lecture de l’effectif

Le client envoie `GET /v1/coach/roster` sans corps. Le seul paramètre de requête est `organizationId`, une chaîne facultative représentant un entier strictement positif sans zéro initial (`^[1-9]\d*$`). En son absence, l’API utilise l’organisation par défaut du coach de démonstration. Le client ne choisit pas le coach.

La réponse HTTP 200 porte l’en-tête `x-feature-name: powercoach.v1.coach.roster.feature`. Son objet `application/json` contient exactement les trois champs suivants.

- `coach` contient `id`, `firstName`, `lastName` et `email`.
- `organizations` liste les organisations du coach par `id` croissant. Chaque objet contient `id` et `name`.
- `athletes` liste uniquement les athlètes de ce coach dans l’organisation retenue, par `id` croissant. Chaque objet contient `id`, `organizationId`, `firstName`, `lastName`, `email` et `slug`. Si la sélection est vide, le tableau vaut `[]`.

Tous ces champs sont obligatoires et non nullables. Les identifiants sont des entiers signés sur 32 bits. Les autres valeurs élémentaires sont des chaînes, avec le format `email` pour les adresses. Aucun mot de passe ni `coachId` ne figure dans la réponse.

Un `organizationId` mal formé donne HTTP 400. Une organisation demandée explicitement et inaccessible au coach donne HTTP 404. L’absence du coach ou l’impossibilité de déterminer une organisation par défaut lorsqu’elle est nécessaire donne HTTP 500.

### Stabilité du segment d’URL

Pour chaque athlète, l’API renvoie tel quel le `slug` non vide [enregistré par la DB](../../../../../../packages/db/docs/specifications/athlete-slug.md). Ce segment réunit trois parties séparées par des tirets. Le prénom et le nom normalisés lors de l’attribution du slug précèdent l’identifiant décimal de l’athlète. Deux athlètes de l’effectif ont toujours des slugs distincts.

À chaque lecture, avec ou sans filtre, l’API renvoie les noms à jour et le slug d’origine. Elle ne recalcule pas ce champ à partir des noms courants. Le consommateur peut utiliser la chaîne entière comme segment d’URL sans transformation.

### OpenAPI et client React

Le document `@powercoach/api/openapi.json` publie `GET /v1/coach/roster` sous l’identifiant `v1CoachRosterGet` et le tag `roster`. Dans le schéma de la réponse 200, chaque élément de `athletes` utilise le modèle `Athlete`. Sa propriété `slug` est une chaîne obligatoire et non nullable.

Le client compilé `@powercoach/data-react/rtk` expose `apiSlice.endpoints.v1CoachRosterGet` et `useV1CoachRosterGetQuery`. L’argument `V1CoachRosterGetApiArg` a la forme `{ organizationId?: string }`. Le client passe `{}` pour l’organisation par défaut. Le résultat `V1CoachRosterGetApiResponse` contient `coach` de type `Coach`, `organizations` de type `Organization[]` et `athletes` de type `Athlete[]`. Le champ `slug: string` de chaque `Athlete` conserve la valeur reçue.

## Examples

### EX-001 - Distinguer deux homonymes dans l’organisation par défaut

Context: Le coach 3 a une seule organisation, la 7. Ses deux athlètes s’appellent Léa Martin. Le Manager appelle `GET /v1/coach/roster`.

Expected behavior: HTTP 200 avec les deux slugs distincts dans l’ordre des identifiants.

```json
{
  "coach": { "id": 3, "firstName": "Alex", "lastName": "Roy", "email": "alex@example.org" },
  "organizations": [{ "id": 7, "name": "Club Nord" }],
  "athletes": [
    {
      "id": 42,
      "organizationId": 7,
      "firstName": "Léa",
      "lastName": "Martin",
      "email": "lea42@example.org",
      "slug": "lea-martin-42"
    },
    {
      "id": 57,
      "organizationId": 7,
      "firstName": "Léa",
      "lastName": "Martin",
      "email": "lea57@example.org",
      "slug": "lea-martin-57"
    }
  ]
}
```

Covers: UC-001

### EX-002 - Relire un effectif filtré après une correction

Context: Dans l’effectif précédent, le prénom de l’athlète 42 devient Lou, puis son nom devient Roy. Après chaque correction, le Manager appelle deux fois `GET /v1/coach/roster?organizationId=7`.

Expected behavior: Chaque réponse 200 donne le prénom et le nom à jour, d’abord Lou Martin puis Lou Roy. Le slug de l’athlète 42 reste `lea-martin-42` et celui de l’athlète 57 reste `lea-martin-57`.

Covers: UC-001, UC-002

### EX-003 - Vérifier la présence du slug dans le contrat publié

Context: Un consommateur importe `@powercoach/api/openapi.json`, consulte `GET /v1/coach/roster` et suit la référence des éléments de `athletes` dans le schéma JSON de la réponse 200.

Expected behavior: L’opération est `v1CoachRosterGet`. Le modèle `Athlete` inclut `slug` dans `required` et déclare pour ce champ le type `string` sans possibilité de valeur nulle.

Covers: UC-003

### EX-004 - Retrouver la personne ciblée par un lien

Context: Le Manager dispose d’un store Redux configuré avec le client compilé. Après les corrections décrites dans EX-002, il reçoit le segment `lea-martin-42`.

```js
import { apiSlice } from '@powercoach/data-react/rtk'

const request = apiSlice.endpoints.v1CoachRosterGet.initiate(
  { organizationId: '7' },
  { subscribe: false, forceRefetch: true }
)
const { athletes } = await store.dispatch(request).unwrap()
const matches = athletes.filter((athlete) => athlete.slug === 'lea-martin-42')
```

Expected behavior: Le résultat contient une seule correspondance, Lou Roy, d’identifiant 42. Le consommateur lit directement `slug` comme une chaîne obligatoire.

Covers: UC-002, UC-004

## Use Cases

### UC-001 - Lire un segment propre à chaque athlète

Given un effectif pouvant contenir des homonymes
When le client demande l’effectif de l’organisation par défaut ou précise une organisation accessible
Then chaque athlète sélectionné apparaît avec son slug enregistré, non vide et distinct de tous les autres slugs de cet effectif.

### UC-002 - Conserver un lien après un changement de nom

Given un athlète dont le prénom ou le nom a changé depuis l’attribution de son slug
When le client relit plusieurs fois l’effectif
Then chaque réponse contient les noms actuels et exactement le même segment d’URL qu’avant le changement.

### UC-003 - Découvrir la propriété obligatoire dans OpenAPI

Given le document OpenAPI publié
When le consommateur consulte le modèle des athlètes de la réponse 200 de `v1CoachRosterGet`
Then le schéma exige la présence de `slug` et une valeur de type chaîne non nullable.

### UC-004 - Comparer le segment complet dans le client compilé

Given un segment d’URL correspondant à un athlète de l’effectif
When le consommateur interroge `v1CoachRosterGet` via `@powercoach/data-react/rtk` et compare ce segment à chaque `Athlete.slug`
Then la comparaison directe des chaînes reçues identifie exactement cet athlète.
