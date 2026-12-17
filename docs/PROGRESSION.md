# Progression

Légende : `[ ]` à faire, `[x]` fait et prouvé (date, commit, résultat de `pnpm verify`).

## Phase 0 — Analyse et socle

- [x] 0.1 Vérification Node, pnpm, Docker, Git
- [x] 0.2 Commit initial sur `main`, création de `develop`
- [x] 0.3 Workspaces pnpm, tsconfig de base
- [x] 0.4 ESLint + Prettier
- [x] 0.5 `scripts/check-limits.ts`
- [x] 0.6 Vitest
- [x] 0.7 Preuve : `pnpm verify` vert (typecheck, lint, check:limits, 2 tests) ; `check:limits` a échoué (code 1) sur un fichier avec commentaire et 6 fonctions, fichier supprimé, `verify` de nouveau vert (2026-12-17)
- [x] Fusion `develop` vers `main`, tag `v0.0.0` (2026-12-17, `pnpm verify` vert sur `develop`)

## Phase 1 — Base de données (livrée : fusion dans `main`, tag `v0.1.0`, 2026-12-17, `pnpm verify` vert sur `develop`)

- [x] 1.1 Docker Compose (PostgreSQL 17 lié à 127.0.0.1, `pg_trgm`, Adminer sous profil `tools`), `.env.example`, `pnpm env:init`
- [x] 1.2 Schéma Prisma complet (C.7, 23 modèles, multi-fichiers) et migration `init`
- [x] 1.3 Migration `database_guards` : CHECK, trigger d'immutabilité de l'audit, index uniques et trigram
- [x] 1.4 Seed idempotent : 4 utilisateurs (un par rôle, Argon2id), devises et taux, unités, entrepôt / zone / allée / bac, 4 produits, 1 kit, tiers
- [x] 1.5 Tests d'intégration sur `stock_test` : audit immuable (UPDATE, DELETE, TRUNCATE refusés), stock négatif refusé, SKU unique insensible à la casse, suppression physique refusée
- Preuves (2026-12-17) : `pnpm db:up && pnpm db:migrate && pnpm db:seed` sans erreur ; persistance après `docker restart` (4 utilisateurs, 2 migrations) ; `prisma migrate diff` vide ; `pnpm verify` vert (typecheck, lint, check:limits 10 dossiers, 11 tests dont 9 d'intégration).
- Reportés : `db:seed:volume` (phase 3), `db:backup` / `db:restore` (phase 13) — voir D-013.

## Phase 2 — Socle API, authentification, RBAC, audit (livrée : fusion dans `main`, tag `v0.2.0`, 2026-12-17, `pnpm verify` vert sur `develop`)

- [x] 2.1 `packages/shared` : matrice RBAC unique (18 permissions, 4 rôles), schémas Zod stricts (auth, utilisateurs, audit, pagination, erreurs)
- [x] 2.2 Domaine et application : politique de blocage, classification du refresh, cas d'usage login / refresh / logout, gestion des utilisateurs, audit transactionnel (unité de travail)
- [x] 2.3 Infrastructure : configuration Zod (secrets >= 32 caractères), Argon2id, JWT (`jose`), refresh haché, dépôts Prisma
- [x] 2.4 Présentation : `buildApp` / `listen` séparés, Pino expurgé, helmet (CSP), cookies, limite de débit, contrôle d'Origin, gestionnaire d'erreurs unique, Swagger `/api/docs`
- [x] 2.5 Routes : `/api/v1/auth/{login,refresh,logout,me}`, `/api/v1/users` (CRUD, soft delete), `/api/v1/audit-logs`
- Preuves (2026-12-17) : `pnpm verify` vert (typecheck, lint, check:limits 37 dossiers, 139 tests : 38 unitaires hors base, le reste en intégration sur PostgreSQL réel). Couverts : 401 sans jeton (7 routes), matrice 403 par rôle (28 cas), blocage après 5 échecs puis déblocage, rotation, rejeu et famille révoquée, inactivité 30 min, jetons expirés / altérés / mauvais secret / `alg none`, réponses identiques utilisateur inconnu / mauvais mot de passe, limite 10 par minute (429), Origin étrangère (403), CSP, aucun secret dans les logs capturés, audit sans mot de passe, injection SQL dans un filtre, Swagger = routes enregistrées.
- Preuves de non-régression : deux mutations volontaires (rôle MANAGER avec `USER_MANAGE`, seuil de blocage décalé) ont fait échouer 11 tests ; fichiers restaurés, tout vert.
- Démarrage réel vérifié : `tsx src/server.ts` écoute sur 127.0.0.1:3000 uniquement ; connexion avec le compte seed réussie.
- Limites documentées : D-015 à D-018 et D-021.

## Phases 3 à 13

Détaillées au démarrage de chaque phase (`README.md` §F).
