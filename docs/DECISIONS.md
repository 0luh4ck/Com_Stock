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

## D-007 — Prisma 7.10.1 épinglé (CLI et client)

- Contexte : le tag `latest` du CLI `prisma` pointe sur `8.0.0-rc.43` (préversion) alors que `@prisma/client` résout en 7.10.1.
- Décision : `prisma` et `@prisma/client` épinglés sur la même version stable 7.10.1, avec `@prisma/adapter-pg`.
- Conséquences : montée de version à décider explicitement. La configuration est dans `apps/api/prisma.config.ts` (URL de base, dossier de schéma, seed) ; le client généré va dans `apps/api/src/infrastructure/generated/prisma` (ignoré par Git, exclu des limites).

## D-008 — Types de mouvement d'ajustement

- Contexte : `StockMovement.quantity` est toujours strictement positive (CHECK) ; un ajustement d'inventaire peut être positif ou négatif.
- Décision : `ADJUSTMENT_IN` et `ADJUSTMENT_OUT` remplacent `ADJUSTMENT` ; le signe est porté par le type, comme pour `IN` / `OUT`.
- Conséquences : l'historique théorique / compté / écart reste dans `InventoryLine`.

## D-009 — Garde-fous SQL écrits à la main

- Contexte : Prisma ne modélise ni les `CHECK`, ni les triggers, ni les index sur expression ou partiels.
- Décision : migration `database_guards` écrite à la main : `CHECK` de positivité et de bornes, trigger `audit_logs` (UPDATE, DELETE et TRUNCATE interdits), index uniques `lower(email)`, `lower(sku)` et une seule alerte `OPEN` par couple produit / emplacement.
- Conséquences : `prisma migrate diff` ne les voit pas et ne génère aucune dérive (vérifié : diff vide). Limite : un index ou une contrainte de ce type ne sera jamais régénéré par Prisma ; toute modification passe par une migration manuelle.

## D-010 — Extension `pg_trgm` dans la migration initiale

- Contexte : `migrate dev` rejoue les migrations sur une base fantôme vierge ; l'index `gin_trgm_ops` y échouait.
- Décision : `CREATE EXTENSION IF NOT EXISTS pg_trgm;` en tête de la migration `init` (corrigée avant tout déploiement, base de dev vide réinitialisée avec l'accord de l'utilisateur).
- Conséquences : le script Docker crée aussi l'extension sur `stock` et `stock_test`, sans conflit.

## D-011 — Base de test et nettoyage

- Contexte : tests d'intégration sur PostgreSQL réel, base `stock_test`.
- Décision : les migrations sont appliquées une fois par `globalSetup` (`prisma migrate deploy`) ; avant chaque test, `TRUNCATE ... CASCADE` avec désactivation transitoire du seul trigger `audit_logs_no_truncate`, dans une transaction. Fichiers d'intégration exécutés séquentiellement.
- Conséquences : `pnpm verify` exige PostgreSQL démarré (`pnpm db:up`). Les triggers `UPDATE` / `DELETE` restent actifs pendant les tests.

## D-012 — Limite de 20 lignes et fichiers de test

- Contexte : `max-lines-per-function` s'applique aussi aux callbacks, donc à un `describe` englobant.
- Décision : les tests sont écrits en `it(...)` de premier niveau (callbacks de 20 lignes maximum), sans `describe` volumineux.
- Conséquences : le regroupement se fait par nom de fichier.

## D-013 — Livrables reportés dans leur phase

- `pnpm db:seed:volume` : phase 3 (pagination sur 50 000 produits) ; `pnpm db:backup` / `db:restore` : phase 13 (test de restauration exigé).
