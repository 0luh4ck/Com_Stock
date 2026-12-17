# REGLES.md — Règles permanentes du projet Gestion de Stock Locale

> Règles **contraignantes** appliquées à **chaque** intervention de Claude Code. Elles priment sur `README.md`, sur les recommandations des skills et sur les habitudes par défaut du modèle.
> Le cahier des charges, les décisions et le plan par phases sont dans `README.md`.

---

## 0. Règles de travail absolues

1. **Aucun commentaire dans le code** (`ts`, `tsx`, `sql` écrit à la main, `Dockerfile`, `yaml`, `sh`). Noms explicites et fonctions courtes. Le « pourquoi » va dans les messages de commit ou `docs/DECISIONS.md`. Exceptions : directives techniques indispensables (`#!/usr/bin/env bash`, `/// <reference ...>`) et fichiers générés.
2. **Une sous-tâche à la fois** : branche de travail depuis `develop` → coder → tester → `pnpm verify` → commit → fusion dans `develop` (section 7) → mettre à jour `docs/PROGRESSION.md` → compte rendu bref. Puis la suivante, sans attendre de validation sauf cas prévus en `README.md` §0.3.
3. **Jamais de co-auteur ni de mention « Generated with »** dans les commits ou PR. La phase 0 configure `.claude/settings.json` pour désactiver l'attribution automatique (clé `includeCoAuthoredBy: false` ou `attribution` selon la version de Claude Code installée — vérifier laquelle est reconnue).
4. **Commits** : Conventional Commits (`feat(api): ...`, `fix(web): ...`, `test(domain): ...`, `chore(db): ...`, `docs: ...`), en français ou en anglais mais de façon cohérente. Jamais de `push --force`, jamais de réécriture d'historique, jamais de `git push` vers un dépôt distant sans demande explicite.
5. **Aucune affirmation sans preuve** : ne jamais dire qu'un test, build ou contrôle passe sans l'avoir exécuté dans cette session et lu la sortie. Distinguer explicitement **implémenté et testé**, **implémenté non testé**, **simulé**, **à faire**.
6. **Limites de taille** (dans `apps/*/src/`, `apps/*/tests/`, `packages/*/src/`) :
   - **5 fonctions** maximum par fichier ;
   - **20 lignes** maximum par fonction (lignes vides exclues) ;
   - **100 lignes** maximum par fichier (lignes vides exclues) ;
   - **10 fichiers** maximum par dossier (sous-dossiers non comptés) ;
   - **aucun `any`**, **aucune assertion de type `as`** ni `<T>valeur`, **aucune assertion non-null `!`**. Seul `as const` est autorisé.
7. **Définition d'une « fonction » pour la limite de 5** : déclaration `function`, méthode de classe ou d'objet, fonction fléchée ou expression de fonction **assignée** à une variable, une propriété ou exportée, composant React. Les callbacks anonymes passés directement en argument (`items.map((item) => ...)`) ne comptent pas comme fonction séparée mais leurs lignes comptent dans la fonction parente.
8. **Exclusions des limites** (et seulement celles-ci) : code généré (client Prisma, `apps/web/src/components/ui/` produit par la CLI shadcn), migrations SQL générées, fichiers de configuration à la racine des paquets (`vite.config.ts`, `eslint.config.js`, `vitest.config.ts`, `tailwind`, `tsconfig`), `prisma/schema/*.prisma`, `scripts/`. Toute nouvelle exclusion exige une entrée dans `docs/DECISIONS.md`.
9. **Contrôle automatique** : les limites sont vérifiées par ESLint (`max-lines`, `max-lines-per-function`, `@typescript-eslint/no-explicit-any`, `@typescript-eslint/consistent-type-assertions` en mode interdit, `@typescript-eslint/no-non-null-assertion`) **et** par `scripts/check-limits.ts` (fonctions par fichier, fichiers par dossier, présence de commentaires). `pnpm verify` échoue si une limite est dépassée. Ne jamais désactiver une règle par `eslint-disable`.
10. **Relire `REGLES.md`** au début de chaque phase (il est importé par `CLAUDE.md`) et signaler toute contradiction avant d'agir.
11. **Chaque constat devient une règle** : une erreur rencontrée deux fois ou une bonne pratique validée est ajoutée à la section 9 de ce fichier.

---

## 1. Principes de conception

1. **Règles de Kent Beck** (par priorité) : passe les tests → révèle l'intention → aucune duplication → le moins d'éléments possible.
2. **SOLID** : une responsabilité par module ; extension par Strategy (PUMP / FIFO) ; inversion des dépendances par ports entre `application/` et `infrastructure/`.
3. **KISS & YAGNI** : la solution la plus simple qui satisfait le cahier des charges. Rien pour le cloud ou un serveur distant.
4. **DRY (règle de trois)** : types, enums, schémas, permissions et constantes partagés dans `packages/shared`. Pas d'abstraction avant la troisième occurrence réelle.
5. **Clean Architecture dans `apps/api/src/`** :
   - `domain/` : pur ; aucune importation de Fastify, Prisma, `node:*` ; bibliothèques pures autorisées (`decimal.js`) ;
   - `application/` : cas d'usage, dépend du domaine et des ports uniquement ;
   - `infrastructure/` : Prisma, transactions, verrous, SSE, PDF, Excel, Argon2 ;
   - `presentation/` : routes Fastify, schémas, hooks d'authentification et de permission, Swagger.
   La règle de dépendance est contrôlée par ESLint (`no-restricted-imports` par couche).
6. **Frontend sans autorité** : `apps/web` n'implémente aucune règle de sécurité ou de calcul de stock faisant foi ; il affiche ce que l'API renvoie.
7. **Fonctions pures** pour conversions, valorisation, écarts d'inventaire, validation BOM, transitions de statut.

---

## 2. Conventions de nommage et TypeScript

- Fichiers et dossiers : `kebab-case` (`stock-movement.use-case.ts`, `purchase-orders/`).
- Composants et types : `PascalCase`. Variables et fonctions : `camelCase` explicite, sans abréviation opaque.
- Constantes globales, rôles et permissions : `UPPER_SNAKE_CASE` (`ADMIN`, `MANAGER`, `STOREKEEPER`, `AUDITOR`, `STOCK_MOVE`).
- `tsconfig` : `strict`, `noUncheckedIndexedAccess`, `noImplicitOverride`, `exactOptionalPropertyTypes`, `noFallthroughCasesInSwitch`, `noImplicitReturns`, `verbatimModuleSyntax`.
- `catch (error: unknown)` puis garde de type ; jamais d'erreur avalée silencieusement.
- `readonly` par défaut, pas de mutation des paramètres.
- Pour sortir de `unknown` : schéma Zod (`parse`) ou garde de type (`function isX(value: unknown): value is X`), jamais `as`.
- Exports nommés uniquement (pas d'`export default`, sauf si un outil l'impose : configuration Vite, pages chargées paresseusement).

---

## 3. Backend (Fastify + Prisma + PostgreSQL)

1. `buildApp()` séparé de `listen()` ; tests via `app.inject`.
2. **Validation à la frontière** : 100 % des `body`, `params`, `query` validés par des schémas Zod stricts issus de `packages/shared` ; champs inconnus rejetés (`400`).
3. **Intégrité** :
   - toute mutation de stock dans **une seule** transaction interactive Prisma ;
   - `SELECT ... FOR UPDATE` via `$queryRaw` balisé, verrous acquis dans l'ordre trié `(productId, locationId)` ;
   - contrôle du stock négatif dans le domaine **et** contrainte `CHECK (quantity >= 0)` en base ;
   - clés étrangères `RESTRICT`, jamais `CASCADE` vers l'historique ou l'audit ;
   - soft delete (`deleted_at`) sur les entités référencées ;
   - audit écrit dans la même transaction que l'opération ; `UPDATE` et `DELETE` interdits par trigger sur `audit_logs`.
4. **Dates** : `timestamptz` en UTC ; horloge injectée dans les cas d'usage.
5. **Nombres** : `Decimal` Prisma + `decimal.js` ; jamais de `number` pour une quantité ou un montant ; sérialisation en chaîne.
6. **Listes** : pagination serveur, `pageSize` ≤ 100, tri déterministe (colonne + `id`).
7. **SQL brut** : uniquement `$queryRaw` / `$executeRaw` en gabarit balisé ; `$queryRawUnsafe` et `$executeRawUnsafe` interdits.
8. **Logs** : Pino de Fastify, `redact` sur `req.headers.authorization`, `req.headers.cookie`, `*.password`, `*.token`, `*.secret` ; aucun `console.log` dans `src/`.
9. **Configuration** : variables d'environnement validées par Zod au démarrage ; arrêt immédiat avec message clair si invalides.
10. **Erreurs** : erreurs de domaine typées (`StockInsufficientError`, `PeriodClosedError`...) converties en HTTP dans un seul gestionnaire d'erreurs de `presentation/`.

---

## 4. Frontend (React + Vite + Tailwind + shadcn/ui)

1. Composants courts et purs ; appels réseau dans `features/<module>/api/` avec TanStack Query ; logique dans des hooks.
2. Pas de `useEffect` pour dériver une valeur ; réinitialiser un état avec `key`.
3. Pas de duplication de styles : composants réutilisables, pas de `@apply` massif ; couleurs uniquement via les jetons de la charte (aucun code hexadécimal en dur dans les composants).
4. **Charte absolue** (`README.md` §E) : clair par défaut (`#f8fafc`, `#ffffff`, `#1e3a8a`, `#06b6d4`), sombre par bascule persistée, Inter + JetBrains Mono, Lucide `strokeWidth={1.75}`, `Ctrl+K`, notifications sobres. Une recommandation de skill contraire est ignorée.
5. **Accessibilité WCAG 2.2 AA** : contraste, navigation clavier complète, focus visible, labels explicites, erreurs reliées en texte, `prefers-reduced-motion` respecté.
6. `dangerouslySetInnerHTML` interdit, ainsi que toute injection HTML.
7. Access token en mémoire uniquement ; jamais de jeton dans `localStorage`, `sessionStorage` ou une URL.
8. Les composants shadcn sont ajoutés avec la CLI officielle puis personnalisés via les jetons ; les composants métier qui les composent respectent toutes les limites.

---

## 5. Sécurité permanente (OWASP)

1. Mots de passe : Argon2id, jamais stockés ni journalisés en clair.
2. Sessions : access token court, refresh en cookie `HttpOnly` + `SameSite=Strict`, rotation, révocation à la déconnexion.
3. Anti-énumération : réponse identique pour utilisateur inconnu et mot de passe erroné.
4. RBAC sur chaque route privée côté backend ; matrice unique dans `packages/shared`.
5. Secrets : `.env` ignoré par Git, `.env.example` avec valeurs factices, aucun secret dans un fichier versionné ni dans un test.
6. Réseau : ports Docker liés à `127.0.0.1` ; aucun appel sortant à l'exécution.
7. Imports de fichiers : extension, type réel, taille, neutralisation des formules.
8. **Interdits** : `eval`, `new Function`, `child_process.exec` avec entrée utilisateur, `trustProxy: true`, `$queryRawUnsafe`, désactivation de CSP ou de helmet.

---

## 6. Erreurs et tests

1. Codes HTTP sémantiques (`400`, `401`, `403`, `404`, `409`, `422`, `429`, `500`, `503`) tels que définis dans `README.md` §B et §C.
2. Jamais de stacktrace, de SQL ni de chemin système dans une réponse HTTP.
3. Pyramide : unitaires sur le domaine (nominal + limites : vide, `null`, négatif, zéro, doublon, Unicode, très long) ; intégration avec PostgreSQL réel (transactions, verrous, contraintes, RBAC, contrats) ; jamais de mock de la base dans un test d'intégration.
4. Tout bug corrigé reçoit d'abord un test de régression qui échoue.
5. Tests isolés : indépendants de l'ordre, base de test `stock_test` distincte, nettoyage avant chaque test.
6. Un test qui échoue n'est jamais supprimé, ignoré (`.skip`) ou affaibli pour faire passer `pnpm verify` ; on corrige le code ou on documente le blocage.

---

## 7. Documentation et Git

1. `README.md` : cahier des charges. `REGLES.md` : ce fichier. `docs/PROGRESSION.md` : état d'avancement réel. `docs/DECISIONS.md` : décisions. `docs/DESIGN.md` : système de design. `GUIDE_UTILISATION.md` : uniquement ce qui existe réellement. Swagger aligné sur les routes enregistrées.
2. **Modèle de branches obligatoire** :
   - `main` : versions stables uniquement. Aucun commit direct, jamais.
   - `develop` : branche d'intégration, créée depuis `main` en phase 0. Aucun commit direct, sauf le commit initial de la phase 0 avant sa création.
   - Branches de travail créées **depuis `develop`** : `feat/<sujet>`, `fix/<sujet>`, `test/<sujet>`, `chore/<sujet>`, `docs/<sujet>` ; courtes, minuscules, tirets, sans accent (`feat/auth-rbac`, `fix/stock-negative-lock`). Une branche par sous-tâche ou groupe cohérent de sous-tâches d'une même phase.
3. **Cycle d'intégration** :
   1. `git switch develop` puis `git switch -c feat/<sujet>` ;
   2. commits Conventional Commits sur la branche, `pnpm verify` vert avant chaque commit ;
   3. avant fusion : `git merge develop` dans la branche si `develop` a avancé, puis `pnpm verify` à nouveau ;
   4. fusion dans `develop` avec `git merge --no-ff feat/<sujet>`, puis `pnpm verify` sur `develop` ;
   5. suppression de la branche fusionnée (`git branch -d`).
4. **Passage de `develop` à `main`** : uniquement quand la définition de « terminé » d'une phase (`README.md` §F) est prouvée et que `pnpm verify` est vert sur `develop`. Fusion par `git switch main && git merge --no-ff develop`, puis tag annoté `v0.<numéro de phase>.0` (`v1.0.0` à la fin de la phase 13). Résultat consigné dans `docs/PROGRESSION.md`.
5. **Correctif sur une version déjà dans `main`** : branche `fix/<sujet>` depuis `develop`, puis cycle normal ; jamais de correction directe sur `main`.
6. Avant de commencer une sous-tâche, vérifier la branche courante (`git branch --show-current`) : si c'est `main` ou `develop`, créer la branche de travail avant toute modification.

---

## 8. Interdictions absolues (récapitulatif)

- Commentaires dans le code source.
- `any`, `as` (sauf `as const`), `!` non-null dans le code soumis aux limites.
- Dépassement des limites `5 / 20 / 100 / 10`, ou `eslint-disable` pour les contourner.
- Logique métier ou requête Prisma dans une route Fastify ou un composant React.
- Déploiement distant, dépendance cloud, appel réseau sortant, PostgreSQL exposé hors `127.0.0.1`.
- Stock négatif ou modification d'un mouvement en période clôturée.
- `DELETE` physique d'une entité liée à l'historique ou d'une ligne d'audit.
- Co-auteur ou « Generated with » dans un commit ou une PR.
- Commit direct sur `main` ou `develop`, fusion d'une branche de travail directement dans `main`, fusion avec `pnpm verify` rouge.
- Installation d'un skill ou d'un service externe sans accord de l'utilisateur.

---

## 9. Constats

> Section alimentée au fil du projet (règle 0.11). Format : date — constat — règle adoptée.

- 2026-12-17 — Une migration qui dépend d'une extension PostgreSQL échoue sur la base fantôme de `prisma migrate dev` — toute migration qui utilise une extension commence par `CREATE EXTENSION IF NOT EXISTS`.
- 2026-12-17 — Prisma refuse `migrate reset --force` lancé par un agent sans consentement explicite de l'utilisateur — ne jamais définir la variable de consentement sans accord exprès de l'utilisateur pour l'action concernée.
- 2026-12-17 — `max-lines-per-function` compte aussi les callbacks anonymes — pas de `describe` englobant plus de 20 lignes ; tests en `it(...)` de premier niveau.
