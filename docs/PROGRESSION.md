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

## Phases 1 à 13

Détaillées au démarrage de chaque phase (`README.md` §F).
