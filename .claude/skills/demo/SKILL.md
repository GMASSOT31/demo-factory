---
name: demo
description: Génère et publie une application de démonstration à partir d'un problème métier décrit librement (CRM, suivi de chantiers, planning, stock, simulateur, site vitrine…). À utiliser dès que l'utilisateur décrit un métier, un besoin ou un problème, ou demande « une démo ».
---

# Générer une démonstration

Entrée : la description libre du besoin (`$ARGUMENTS` ou le dernier message).

Suis **exactement** la section « Procédure » de `CLAUDE.md` (déjà chargé), sans poser de question et sans commentaire intermédiaire :

1. `npm ci` si `node_modules` est absent ; `git fetch origin main && git switch -c <branche> origin/main`.
2. Décide : fonctionnalité centrale, pages, nom, identité visuelle (section « Identité visuelle »).
3. Édite `demo.config.json`, `src/theme.css`, `src/main.tsx` (police), `src/data.ts`, `src/App.tsx`. Ne touche pas à `src/kit/`.
4. `npm run build && npm run og && npm run check` jusqu'à ce que tout passe ; regarde une capture de la page centrale.
5. `npm run ship -- "Démonstration <Nom>"`.
6. Réponds seulement : nom et accroche, lien, identifiants gaby / gaby, trois choses à montrer.

Budget : moins de 5 minutes. Priorité à une fonctionnalité centrale impeccable plutôt qu'à beaucoup de pages.
