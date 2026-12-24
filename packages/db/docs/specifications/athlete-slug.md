---
revision: 1
date: 2026-12-22
---

# Slug des athlètes en lecture seule

## Overview

L’API lit dans `@powercoach/db` le segment d’URL enregistré pour chaque athlète. Le modèle de lecture de `@powercoach/data-typebox` expose ce même champ. Les athlètes existants, futurs et de démonstration suivent la même règle.

## Public Contract

Allowed states: Chaque ligne de `athletes` possède un seul `slug` enregistré, non vide et propre à son `id`. Deux athlètes distincts ont des slugs distincts, même dans un même effectif.

À la migration et à chaque insertion, la DB applique ces étapes séparément à `firstName` et à `lastName`.

1. Décomposer en Unicode NFD et retirer les caractères de U+0300 à U+036F inclus.
2. Passer en minuscules et remplacer chaque suite de caractères hors de `a-z` et `0-9` par un tiret.
3. Enlever les tirets aux extrémités. Remplacer un résultat vide par `prenom` pour le prénom ou `nom` pour le nom.

La DB joint le prénom obtenu, le nom obtenu et l’`id` effectif en décimal avec un tiret entre chaque partie. Elle calcule et stocke toujours cette valeur, que l’identifiant soit fourni ou attribué. À l’insertion, elle ignore toute valeur forcée pour `slug`, y compris `null` ou la chaîne vide.

Dans `@powercoach/db` et `@powercoach/data-typebox`, `slug` est une chaîne obligatoire et non nullable en lecture. Les types publics Drizzle et les modèles TypeBox le déclarent en lecture (`selectSchemas.athletes`) et l’omettent des champs d’insertion et de modification (`insertSchemas.athletes`, `updateSchemas.athletes`). Pour ce calcul, l’API fournit uniquement `firstName` et `lastName`. La DB protège la valeur même si une écriture contourne ces modèles.

Rejected states: La DB refuse toute modification qui remplacerait le slug établi par une autre valeur, y compris `null` ou la chaîne vide. Elle refuse alors l’écriture entière et conserve les données et les liens. Une réécriture à l’identique est admise.

Preservation: La migration conserve chaque ligne, son identifiant, ses autres champs et ses relations. Elle utilise les noms présents lors de la migration. Les lectures successives et les changements de prénom ou de nom conservent le slug enregistré.

## Examples

### EX-001 - Conserver les liens de deux homonymes

Context: Avant migration, deux athlètes du même effectif portent le nom Éva-Lou D’Ávila sur les fiches 42 et 43. La première est liée à une discipline et à un mouvement.
Après la migration, un consommateur relit les deux fiches.
Expected behavior: Les slugs sont `eva-lou-d-avila-42` et `eva-lou-d-avila-43`. Chaque fiche conserve ses données, son coach, son organisation et ses liens d’origine.
Covers: UC-001, UC-002

### EX-002 - Remplacer séparément les parties vides

Context: La migration traite 李 王 (57), 李 Morel (58) et Nina 王 (59).
Expected behavior: Les valeurs enregistrées sont `prenom-nom-57`, `prenom-morel-58` et `nina-nom-59`.
Covers: UC-001

### EX-003 - Lire une fiche après correction du nom

Context: L’athlète 42 a le slug `eva-lou-d-avila-42`. Son prénom devient Ève, puis son nom devient Roy.
Expected behavior: Après chaque correction, deux lectures successives donnent les noms à jour et `eva-lou-d-avila-42`.
Covers: UC-002, UC-003

### EX-004 - Établir la valeur à la première insertion

Context: Sur une base neuve migrée, les données de démonstration sont chargées, puis Ana 2 Martin est insérée sans `id` ni `slug`.
Expected behavior: Chaque fiche de démonstration suit la règle. Si Ana reçoit l’identifiant 60, sa première lecture donne `ana-2-martin-60`.
Covers: UC-002, UC-004

### EX-005 - Protéger le slug contre une écriture forcée

Context: Léa Roy (61) est insérée avec `lea-roy-62` comme slug forcé. Une modification tente ensuite de changer son prénom en Lou et son slug en `lou-roy-61`.
Expected behavior: L’insertion enregistre `lea-roy-61`. La modification échoue en entier et le prénom reste Léa. Avec le slug inchangé `lea-roy-61`, la correction du prénom en Lou est acceptée.
Covers: UC-005

## Use Cases

### UC-001 - Migrer l’ensemble des athlètes

Given des athlètes existants avec leurs données et leurs relations
When la migration est appliquée
Then chaque fiche conserve son identité, ses données et ses liens et reçoit le slug calculé à partir de ses propres champs.

### UC-002 - Exposer le slug en lecture seule

Given une fiche enregistrée
When un consommateur la lit et consulte les contrats publics Drizzle et TypeBox
Then le slug stocké est restitué tel quel, obligatoire en lecture et absent des champs déclarés en insertion et en modification.

### UC-003 - Corriger les noms sans changer le segment d’URL

Given une fiche avec un slug établi
When le prénom ou le nom change sans fournir de slug
Then la correction est enregistrée et chaque lecture conserve la valeur initiale.

### UC-004 - Initialiser les nouvelles fiches et les données de démonstration

Given une base migrée
When les données de démonstration sont chargées ou une fiche est insérée sans slug
Then chaque fiche possède dès la première lecture le slug correspondant aux noms initiaux et à son identifiant effectif.

### UC-005 - Protéger la valeur enregistrée

Given une écriture par ailleurs valide avec une valeur de slug forcée
When la DB reçoit cette écriture
Then elle calcule toujours le slug à l’insertion et n’accepte la modification que si le slug reste identique.
