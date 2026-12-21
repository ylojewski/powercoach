---
name: ngrok
description: Ouvrir ou réutiliser deux tunnels ngrok HTTPS pour partager le Manager Powercoach sur 3000 et Storybook sur 6006. Vérifier pnpm dev, autoriser les hôtes exacts dans Vite et Storybook et rendre les deux URL. Pour une demande de partage ou de liens ngrok, hors QA navigateur.
---

# Partager Manager et Storybook

Opérer depuis la racine du dépôt, sur le Mac, avec le Node de `.nvmrc`.
L’ouverture rend publics les serveurs de développement et le proxy `/api` du
Manager. Une demande de partage autorise cette ouverture. Pour un diagnostic
local ou un test de la skill, garder les tunnels fermés et utiliser les tests
en fin de page. Respecter les [règles de navigation](../shared/chrome-target-preparation.md#navigation).
Ne jamais ouvrir les URL ngrok dans un navigateur.

## 1. Réutiliser la pile locale

Suivre [le démarrage et les contrôles des services](../shared/services.md).
Identifier le PID racine, son terminal, le checkout et les enfants Turbo.
Attendre la génération et les reconstructions en cours. Si nécessaire, démarrer
une seule fois `pnpm dev` dans un terminal persistant. Exiger Manager sur
`3000`, Storybook sur `6006` et les deux réponses de santé API avant de partager.
En cas de conflit, donner le port et son propriétaire. Garder les ports imposés.

## 2. Obtenir deux tunnels

Vérifier `ngrok version`, `ngrok config check` et le propriétaire de `4040`
avec `lsof -nP -iTCP:4040 -sTCP:LISTEN`. Ne pas afficher ni copier les secrets.
Si l’agent local ngrok tourne déjà, consulter son API sur
`http://127.0.0.1:4040/api/tunnels` sans suivre de redirection. Réutiliser les
tunnels HTTPS qui ciblent exactement les deux services locaux, quel que soit
leur ordre. Si un tunnel manque, créer seulement celui qui manque via
`POST /api/tunnels` sur ce même agent avec le nom et les options correspondants
de [la configuration](assets/ngrok.yml) en JSON. Vérifier le résultat avant
toute nouvelle création. Ne pas toucher aux autres tunnels. En cas de port occupé par un autre processus ou d’agent ambigu, arrêter.

Si aucun agent ne tourne, utiliser le chemin indiqué par `ngrok config check`
et la configuration du dépôt en complément. Depuis un terminal persistant,
lancer **un seul agent** pour les deux noms.

```sh
config="$HOME/Library/Application Support/ngrok/ngrok.yml"
tunnels=".agents/skills/ngrok/assets/ngrok.yml"
ngrok config check --config "$config" --config "$tunnels" &&
  ngrok start powercoach-manager powercoach-storybook --config "$config" --config "$tunnels" --log=stdout --log-level=warn
```

Attendre les deux entrées de l’API locale pendant au plus 30 secondes.
En cas de refus du compte, de quota ou de domaine déjà utilisé, rapporter
le code ngrok sans secret. Ne pas activer le partage de domaine entre services.

## 3. Valider les hôtes et relancer seulement si nécessaire

```sh
node .agents/skills/ngrok/scripts/check.mjs
```

Le contrôle associe chaque URL à sa cible et envoie les en-têtes `Host`
uniquement en local. Il vérifie les pages, les clients Vite, l’iframe
Storybook et le rejet de l’hôte de l’autre service.

- **Code 0** — conserver la session et passer au résultat.
- **Code 1** — diagnostiquer la cause indiquée. Un problème de tunnel ou
  de disponibilité ne justifie pas une deuxième pile.
- **Code 2** — un hôte est refusé avec HTTP 403. Garder ngrok actif pour
  conserver ses URL. La dernière ligne donne la commande de redémarrage
  avec les deux noms DNS complets, sans schéma ni port. Turbo transmet
  `__VITE_ADDITIONAL_SERVER_ALLOWED_HOSTS` au seul Manager et
  `POWERCOACH_STORYBOOK_HOST` à Storybook, dont le builder transmet
  `core.allowedHosts` à Vite. Conserver ces valeurs dans le processus.
  Garder les fichiers suivis et les `.env` intacts. Ne jamais utiliser un
  joker, un suffixe partagé ou `allowedHosts: true`.

Pour le code 2, interrompre proprement avec Ctrl-C uniquement le lancement
racine identifié et contrôlé ou explicitement confié pour redémarrage.
Si la session appartient à Yann et que son interruption n’est pas autorisée,
demander son accord. Ne jamais tuer des processus par nom ou par port.
Attendre la fin de cet arbre **et** la libération de `3000`, `6006` et `8080`.
Laisser PostgreSQL actif. Recontrôler les processus et les ports juste avant
de lancer la commande affichée une seule fois depuis la racine. Vite impose
`strictPort` et Storybook `--exact-port`. Refuser tout port de remplacement.
Attendre à nouveau les [services](../shared/services.md#verify-readiness),
puis relancer le contrôle. Si le refus persiste, arrêter les tentatives.

## 4. Rendre les liens

Après le code 0, laisser tourner ngrok et `pnpm dev`. Rendre deux liens
cliquables **Manager (3000)** et **Storybook (6006)** à partir de la sortie.
Préciser que le routage et les hôtes ont été vérifiés localement. En cas
d’échec, fermer seulement les tunnels créés par cette tentative (Ctrl-C pour
son propre agent dédié, sinon suppression ciblée via l’URI de l’API locale).
Préserver les services et tunnels préexistants. Signaler le blocage et la
condition de reprise sans présenter de lien non validé.

## Test hors ligne

```sh
node --test .agents/skills/ngrok/scripts/check.test.mjs
ngrok config check --config .agents/skills/ngrok/assets/ngrok.yml
```
