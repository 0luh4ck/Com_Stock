# Journal de décisions

Format : contexte, décision, conséquences.

## D-001 — Installation de pnpm via npm (préfixe utilisateur)

- Contexte : `pnpm` absent ; `corepack` échoue à vérifier la signature des paquets (clés npm périmées dans la version de corepack installée).
- Décision : `npm install -g pnpm@10` dans le préfixe utilisateur `~/.npm-global`, sans droits administrateur.
- Conséquences : `~/.npm-global/bin` doit figurer dans le `PATH`. `packageManager` sera fixé dans le `package.json` racine.

## D-002 — Version de Node.js

- Contexte : Node v23.6.0 installé (non LTS) ; le cahier des charges impose une LTS active ≥ 22.
- Décision : `.nvmrc` à `22` et `engines.node >=22`. v23.6.0 satisfait `>=22` pour le développement local.
- Conséquences : aucune fonctionnalité propre à Node 23 ne doit être utilisée.

## D-003 — Clé d'attribution Claude Code

- Contexte : `REGLES.md` §0.3 impose de désactiver l'attribution automatique ; la clé reconnue dépend de la version (2.1.350 installée).
- Décision : `.claude/settings.json` déclare `attribution` (commit et pr vides) et `includeCoAuthoredBy: false`.
- Conséquences : aucun co-auteur ni « Generated with » dans commits et PR.

## D-004 — Dossier `do_not_push/`

- Contexte : le dépôt ignore `do_not_push/`, qui contient les exemplaires d'origine de `CLAUDE.md`, `README.md` et `REGLES.md`.
- Décision : les trois fichiers sont copiés à la racine et versionnés ; `do_not_push/` reste ignoré et n'est plus modifié.
- Conséquences : la racine fait foi.

## D-005 — TypeScript 5.x et non 7

- Contexte : `typescript@7` (compilateur natif) n'expose plus l'API JavaScript (`createSourceFile`, `forEachChild`...) utilisée par `scripts/check-limits.ts` et par `typescript-eslint`.
- Décision : épingler `typescript@5` dans `devDependencies`.
- Conséquences : à réexaminer quand `typescript-eslint` supportera officiellement TypeScript 7.

## D-006 — Périmètre de `check-limits` et des limites

- Contexte : `REGLES.md` §0.6 cite `apps/*/src`, `apps/*/tests` et `packages/*/src`.
- Décision : les contrôles couvrent aussi `packages/*/tests`, pour que les tests du paquet partagé respectent les mêmes limites.
- Conséquences : périmètre plus strict, jamais plus permissif. Exclusions : `components/ui`, `generated`, `node_modules`, `dist`.
