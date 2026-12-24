---
"@powercoach/db": minor
"@powercoach/data-typebox": minor
---

La base attribue un slug unique aux athlètes existants et le calcule à chaque insertion. Il reste stable après une correction du prénom ou du nom. Les modèles Drizzle et TypeBox exigent ce champ en lecture et l’excluent des écritures.
