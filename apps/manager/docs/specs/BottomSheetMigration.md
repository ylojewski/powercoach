---
revision: 2
date: 2026-12-20
---

# BottomSheetMigration

## Vue d’ensemble

Le Manager retire le drawer de démonstration de Home. Il conserve la possibilité
d’ouvrir un drawer par son URL pour un usage ultérieur. Cette révision n’expose
aucun drawer de remplacement.

## Points d’entrée

- Sur `/`, Home ne présente plus le lien `Hello world` ni l’action qui ouvrait
  le drawer.
- `/drawer` et ses sous-chemins suivent le traitement habituel des routes
  inconnues. Aucun de ces chemins n’ouvre de drawer ni ne déclenche de
  redirection propre à l’ancienne démonstration.

## Navigation conservée

Pour une route de drawer déclarée, l’URL détermine l’ouverture du drawer.
Le Manager conserve les deux modes d’entrée et leur fermeture par navigation.

- Depuis une page, l’ouverture conserve cette page en arrière-plan. La
  fermeture y revient par l’historique.
- Lors d’un accès direct par URL sans page en arrière-plan, la fermeture
  navigue vers la destination de repli.

Ces mécanismes restent disponibles sans enregistrer de route de démonstration.

## Exemples

### EX-003 - Consulter Home

En arrivant sur `/`, l’utilisateur ne trouve plus le lien `Hello world`, y
compris dans la navigation au clavier.

### EX-004 - Suivre un ancien favori

L’utilisateur ouvre un favori qui pointe vers `/drawer`. Le Manager traite
cette adresse comme toute autre route inconnue. La boîte de dialogue
`Hello drawer` ne s’ouvre pas.

## Cas d’utilisation

### UC-010 - Retirer le déclencheur de Home

À l’ouverture de Home, le texte `Hello world`, le lien et son action ont
disparu. Aucun autre contrôle ou zone cliquable ne permet d’ouvrir l’ancien
drawer.

### UC-011 - Retirer la route de démonstration

Lors d’une navigation vers `/drawer` ou l’un de ses sous-chemins, le Manager
applique le comportement ordinaire d’une route inconnue, sans drawer ni
redirection spécifique.

### UC-012 - Conserver la navigation des drawers déclarés

Pour une route de drawer déclarée, une navigation depuis une page ouvre le
drawer au-dessus de cette page et la fermeture revient à la page d’origine.
Un accès direct par URL permet aussi l’ouverture et la fermeture rejoint alors
la destination de repli. La vérification de ces deux parcours ne nécessite
aucune nouvelle route dans le Manager livré.

## Hors périmètre

- Ajouter un drawer, une URL de remplacement ou un nouveau déclencheur.
- Modifier le comportement général des routes inconnues.
- Définir la présentation ou le contenu d’un futur drawer.
