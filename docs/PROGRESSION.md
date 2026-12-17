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

## Phase 3 — Catalogue et localisation (livrée : fusion dans `main`, tag `v0.3.0`, 2026-12-17, `pnpm verify` vert sur `develop`)

- [x] 3.1 `packages/shared` : schémas catalogue, emplacements, devises, taux, paramètres (sous-dossiers)
- [x] 3.2 Domaine et application : CRUD générique, conversions d'unités, règles de nomenclature (cycle, profondeur 5), hiérarchie des emplacements, règles de paramètres et de taux
- [x] 3.3 Infrastructure Prisma par entité, conflit `P2002` converti en `409`
- [x] 3.4 Routes : `/units`, `/products` (+ `/units`, `/components`), `/parties`, `/warehouses`, `/locations`, `/currencies`, `/exchange-rates` (+ `/effective`), `/settings`
- [x] 3.5 `pnpm db:seed:volume` (50 000 produits, 200 000 mouvements)
- Preuves (2026-12-17) : `pnpm verify` vert (typecheck, lint, check:limits 65 dossiers, 31 fichiers / 205 tests). Couverts : CRUD de 3 entités simples (création, lecture, liste, modification, archivage, 404 ensuite), SKU dupliqué insensible à la casse `409`, unité de base inconnue `422`, nomenclature (cycle, auto-référence, profondeur, quantité nulle), facteur de conditionnement `<= 0` `400`, hiérarchie d'emplacements `422`, archivage avec dépendances `409`, taux historisés, paramètres (méthode, TVA, devise de référence), RBAC de 20 routes pour les 4 rôles, `401` sans jeton, Swagger = routes enregistrées, injection SQL dans la recherche.
- Volumétrie mesurée sur la base de développement (50 000 produits, 200 000 mouvements), serveur réel, 100 requêtes par URL, p95 : `/products?page=1&pageSize=50` 61 ms ; recherche `q=` 15 à 17 ms ; `/products?page=500&pageSize=100&sortBy=name` **292,6 ms** (limite de 300 ms presque atteinte, pas d'index B-tree sur la désignation) ; `/locations`, `/warehouses`, `/parties` moins de 10 ms. La recherche `Ctrl+K` s'appuie sur la recherche `q=`.
- Limites : D-022 à D-028 ; le test de pagination sur 50 000 produits est une mesure manuelle, pas un test automatisé.

## Phase 4 — Mouvements et verrous (livrée : fusion dans `main`, tag `v0.4.0`, 2026-12-17, `pnpm verify` vert sur `develop`)

- [x] 4.1 Schémas partagés des mouvements et niveaux, codes d'erreur `STOCK_INSUFFICIENT` et `PERIOD_CLOSED`
- [x] 4.2 Domaine : règles de niveau (stock non négatif), dates, PUMP, FIFO ; ports de stock
- [x] 4.3 Infrastructure : verrous `FOR UPDATE` triés, niveaux, mouvements, valorisation, couches de coût, périodes
- [x] 4.4 Application : lot de mouvements, stratégies de valorisation, entrées, sorties, transferts, retours fournisseur et client, sorties de kit
- [x] 4.5 Routes : `/movements/{receipts,issues,transfers,supplier-returns,customer-returns,kit-issues}`, `GET /movements`, `GET /stock-levels`
- Preuves (2026-12-17) : `pnpm verify` vert (typecheck, lint, check:limits 80 dossiers, 43 fichiers / 253 tests). Couverts : 20 sorties simultanées sur un stock de 10 → exactement 10 réussies et 10 refusées, stock final 0, aucun deadlock ; 20 transferts croisés simultanés sans deadlock, total conservé ; entrées et sorties mêlées cohérentes ; kit avec composant manquant → rien modifié (409) ; PUMP et FIFO (tests unitaires et d'intégration) ; transfert à valorisation globale inchangée ; conversion de conditionnement et de devise ; période clôturée et antidatage `409` ; date future `422` ; tiers de mauvais type ou archivé `422` ; RBAC des 6 routes d'écriture ; audit transactionnel.
- Preuve de sensibilité : retrait temporaire des deux `FOR UPDATE` → les 3 tests de concurrence échouent (mises à jour perdues, deadlocks) ; fichiers restaurés, tout vert.
- Limites : D-029 à D-033. Alertes de seuil : phase 7. Gestion des clôtures et inventaires (mouvements `ADJUSTMENT`) : phase 5.

## Phase 5 — Inventaires et clôtures (livrée : fusion dans `main`, tag `v0.5.0`, 2026-12-17, `pnpm verify` vert sur `develop`)

- [x] 5.1 Clôtures : règles pures d'ordre (mois terminé, suite immédiate, activité antérieure), clôture mensuelle et annuelle, verrou consultatif, liste des périodes
- [x] 5.2 Inventaires : schémas, règles de transition, gel du stock théorique, comptages, validation avec mouvements `ADJUSTMENT_IN` / `ADJUSTMENT_OUT`, routes `/inventories`
- Preuves (2026-12-17) : `pnpm verify` vert (typecheck, lint, check:limits 93 dossiers, 50 fichiers / 283 tests). Couverts : parcours complet (manquant, surplus, produit absent du théorique) avec historisation théorique / compté / écart et audit ; théorique figé ; écart rendant le stock négatif `409` ; session déjà validée `409` ; transitions invalides `409` ; période clôturée `409` sans écriture ; deux validations simultanées (une seule réussit) ; périmètre (sous-arbre, hors périmètre `422`, doublon `400`) ; RBAC par rôle (STOREKEEPER compte mais ne crée ni ne valide) ; clôture hors ordre, répétée ou du mois courant refusée, clôture annuelle (12 mois), mouvement refusé ensuite.
- Limites : D-034, D-035 (pas de test de concurrence clôture / mouvement ; durée de validation des très gros inventaires non mesurée).

## Phase 6 — Achats (livrée : fusion dans `main`, tag `v0.6.0`, 2026-12-17, `pnpm verify` vert sur `develop`)

- [x] 6.1 Schémas partagés, règles de transition et de quantité, ports, stores Prisma, cas d'usage (création, modification de brouillon, commande, annulation, réception partielle ou totale par lot de mouvements `IN`)
- [x] 6.2 Routes `/purchase-orders` (liste, fiche, création, modification, `/order`, `/cancel`, `/receive`)
- Preuves (2026-12-17) : `pnpm verify` vert (typecheck, lint, check:limits 100 dossiers, 54 fichiers / 299 tests). Couverts : parcours DRAFT, ORDERED, PARTIAL, RECEIVED avec mouvements liés aux lignes ; dépassement cumulé `422` sans écriture ; annulation (brouillon, commandé, refusée après réception) ; transitions invalides `409` ; fournisseur de mauvais type ou inconnu `422` ; produit en double `400` ; RBAC par rôle (le magasinier réceptionne sans créer) ; `401` sans jeton ; 10 réceptions simultanées sur un bon de 5 : exactement 5 réussies ; Swagger = routes enregistrées.
- Limites : D-036.

## Phase 7 — Alertes et SSE (livrée : `pnpm verify` vert sur `develop`, fusionnée dans `main` par l'utilisateur via la PR #1)

- [x] 7.1 Règles pures d'alerte, port et store Prisma, évaluation dans le moteur de mouvements, `GET /alerts`
- [x] 7.2 `EventHub` en mémoire, diffusion après validation de la transaction, `GET /events` (SSE authentifié, heartbeat, fermeture propre)
- Preuves (2026-12-17) : `pnpm verify` vert (typecheck, lint, check:limits 107 dossiers, 58 fichiers / 315 tests). Couverts : ouverture sous le seuil, une seule alerte ouverte par couple, résolution puis réouverture, seuil nul ignoré, seuil d'emplacement prioritaire, sortie refusée sans alerte ; événement SSE `ALERT_OPENED` reçu sur un vrai serveur après une sortie passant sous le seuil, puis `ALERT_RESOLVED` ; heartbeat ; `401` sans jeton ou jeton invalide ; fermeture de l'application avec un flux ouvert ; Swagger = routes enregistrées.
- Limites : D-037.

## Phase 8 — Documents et codes-barres (livrée : `pnpm verify` vert sur `develop` ; PR #2 vers `main`)

- [x] 8.1 Modèle de tableau, bons de réception et de livraison, rapport d'inventaire, état de valorisation (fonctions pures), neutralisation des formules
- [x] 8.2 Rendus PDF (`pdfkit`), Excel (`exceljs`) et étiquettes PNG Code 128 / QR (`bwip-js`)
- [x] 8.3 Routes `/documents/*` et `/labels/*` avec RBAC `EXPORT_DOCUMENTS` / `EXPORT_REPORTS`
- Preuves (2026-12-17) : `pnpm verify` vert (typecheck, lint, check:limits, 63 fichiers / 331 tests). Fichiers générés puis relus dans les tests : PDF relu avec `pdfjs-dist` (titre, SKU), Excel relu avec `exceljs` (titre, en-têtes, ligne de données, nombre de lignes, valeur totale, écart d'inventaire `-3`), PNG vérifiés par leur signature, Code 128 différent de QR ; formule `=cmd|calc` neutralisée ; `404` référence inconnue ou mauvais type, `400` format ou type inconnu ; RBAC (magasinier refusé sur les rapports, autorisé sur les bons) ; `401` sans jeton ; Swagger = routes enregistrées.
- Limites : D-038.

## Phase 9 — Fondations frontend (livrée sur `develop`, `pnpm verify` vert)

- [x] 9.1 `apps/web` : Vite, React, Tailwind, shadcn/ui (CLI), polices auto-hébergées, jetons de la charte, `docs/DESIGN.md`, thème clair / sombre persisté
- [x] 9.2 Client API typé (schémas `@stock/shared`), jeton en mémoire, renouvellement partagé sur `401`, session restaurée par le cookie de refresh
- [x] 9.3 Routes protégées, mise en page (barre latérale, tiroir mobile, barre supérieure, menu du profil), page de connexion, page 404
- [x] 9.4 Scripts `pnpm dev`, `build`, `start` ; Fastify sert `apps/web/dist`
- Preuves (2026-12-17) : `pnpm verify` vert (typecheck API et web, lint, check:limits, 68 fichiers / 352 tests dont 5 fichiers / 20 tests `web`). Contrastes AA : 16 couples texte à 4,5:1 et 3 couples composants à 3:1 par thème, tous validés par test. Connexion réelle contre l'API : `login` puis `refresh` avec cookie, `200` (curl sur `pnpm start`). Captures Firefox de la page de connexion en clair et en sombre relues (Inter chargée, jetons appliqués). Tests de composants : formulaire de connexion (erreurs reliées par `aria-describedby`, e-mail normalisé, message identique en cas d'échec, serveur injoignable), garde de routes, bascule et persistance du thème, client API (renouvellement, fusion des renouvellements, `ApiError`, `NETWORK`).
- Non prouvé : le parcours cliqué complet dans un navigateur (Chromium snap bloqué dans cet environnement, voir D-039) ; capture du tableau de bord et vue mobile non réalisées.
- Limites : D-039.

## Phase 10 — Écrans métier I (livrée sur `develop`, `pnpm verify` vert)

- [x] 10.1 API : `GET /dashboard` (valeur du stock réservée aux rôles avec `REPORT_READ`, alertes ouvertes, ruptures), recherche produit par code-barres, recherche d'emplacement par code ou nom
- [x] 10.2 Tableau de bord, listes produits et emplacements (recherche et pagination serveur), alertes
- [x] 10.3 Mouvements : formulaires entrée et sortie (sélecteurs filtrés côté serveur, erreurs reliées par `aria-describedby`)
- [x] 10.4 Palette `Ctrl+K` (recherche serveur produits et emplacements), cloche d'alertes, flux SSE authentifié (`@microsoft/fetch-event-source`), détecteur de douchette
- Preuves (2026-12-17) : `pnpm verify` vert (typecheck, lint, check:limits, 72 fichiers / 365 tests dont 8 fichiers / 30 tests `web`). Tests API : compteurs du tableau de bord, valeur masquée au magasinier, `401`, recherche par code-barres et par code d'emplacement, Swagger = routes. Tests de composants : formulaire vide refusé avec erreurs reliées, entrée envoyée avec coût, sortie sans coût et quantité nulle refusée, palette ouverte et fermée par `Ctrl+K` avec requête serveur, détecteur de douchette (rapide, lent, trop court, remise à zéro). Serveur réel : connexion, `GET /dashboard` `200` avec les chiffres de la base de développement, `/produits` servi en HTML.
- Deux défauts attrapés par les tests : la validation d'une entrée ne signalait pas le coût manquant (raffinement Zod non exécuté après une erreur) ; `cmdk` filtrait côté client les résultats déjà filtrés par le serveur (`shouldFilter={false}`).
- Non prouvé : le parcours cliqué réception, sortie, alerte dans un navigateur (Chromium bloqué, voir D-039) ; le scan caméra n'est pas implémenté. Limites : D-040.

## Phase 11 — Écrans métier II (livrée sur `develop`, `pnpm verify` vert)

- [x] 11.1 Composants génériques : `ResourcePage` / `DataTable` pilotés par une configuration déclarative (champ, nature, libellés), formatage des cellules, pagination serveur
- [x] 11.2 Écrans : inventaires, achats, tiers, périodes, journal d'audit, utilisateurs, paramètres (réglages et devises), valorisation (export PDF / Excel authentifié)
- [x] 11.3 Contrôle d'accès à l'affichage : menu filtré par la matrice de `@stock/shared`, garde de route par permission (`RequirePermission`)
- [x] 11.4 Clôture d'une période (ADMIN) avec fenêtre de confirmation
- Preuves (2026-12-17) : `pnpm verify` vert (typecheck, lint, check:limits, 76 fichiers / 376 tests dont 12 fichiers / 41 tests `web`). Tests de composants : menu par rôle (ADMIN 13 entrées ; MAGASINIER sans audit, utilisateurs ni valorisation ; AUDITEUR avec audit et valorisation sans mouvements), accès direct refusé sans permission, liste paginée sans paramètre de recherche indu, formatage des cellules, clôture refusée hors bornes puis envoyée seulement après confirmation. Le refus côté API de chaque route reste prouvé par les tests RBAC des phases 2 à 8.
- Non prouvé : parcours cliqué dans un navigateur (D-039). Limites : D-041.

## Phase 12 — Import catalogue CSV / Excel (livrée sur `develop`, `pnpm verify` vert)

- [x] 12.1 Domaine : lecteur CSV sans dépendance (guillemets, CRLF, BOM), détection du type réel (signature zip, NUL, UTF-8 strict), règles de ligne (Zod partagé, doublons, formules, colonnes)
- [x] 12.2 Application et infrastructure : un import = une transaction (validation complète, SKU existants `409`, insertion par `unnest`, audit `PRODUCTS_IMPORTED`) ; lecteur Excel (`exceljs`, cellules de formule refusées)
- [x] 12.3 Route `POST /imports/products?filename=` (`CATALOG_IMPORT`, corps binaire 20 Mo, authentification avant lecture du corps)
- [x] 12.4 Écran « Import » (fichier, erreurs par ligne) réservé à `CATALOG_IMPORT`
- Preuves (2026-12-17) : `pnpm verify` vert (typecheck, lint, check:limits, 83 fichiers / 399 tests). Import de **50 000 lignes** réussi en 1,5 s (inclut la connexion) avec 50 000 produits en base et l'entrée d'audit ; fichier piégé rejeté sans écriture : formule CSV `=cmd|...` (`422`, ligne et colonne), formule Excel, extension falsifiée dans les deux sens, extension `.exe`, NUL, UTF-8 invalide, plus de 20 Mo (`413`), plus de 100 000 lignes (`422`) ; colonne inconnue ou absente, SKU en double, unité inconnue, TVA hors bornes listés ensemble ; SKU existant sans tenir compte de la casse et code-barres en double `409` ; RBAC (magasinier et auditeur `403`, anonyme `401`). Serveur réel : import `curl` de 2 lignes `201`, fichier piégé `422`, sans jeton `401` (les 2 produits de test ont été supprimés de la base de développement).
- Non prouvé : le parcours cliqué de l'écran dans un navigateur (D-039). Limites : D-042.

## Phase 13 — Audit final et documentation (livrée sur `develop`, `pnpm verify` vert)

- [x] 13.1 Authentification et permission avant la validation du corps (`onRequest`), test de régression écrit d'abord (échec `400`, puis succès)
- [x] 13.2 `pnpm db:backup` / `pnpm db:restore`, dépendances vulnérables corrigées (`pnpm.overrides`), `pnpm audit` propre
- [x] 13.3 Revue de l'interface selon `web-design-guidelines` : lien d'évitement, `theme-color`, `touch-action`, `autocomplete` / `spellCheck` / `name` sur les champs, icônes décoratives masquées, pages chargées à la demande
- [x] 13.4 `GUIDE_UTILISATION.md`, installation rejouée depuis un clone vierge
- [x] 13.5 `postinstall` : génération du client Prisma après `pnpm install` (défaut trouvé par le rejeu du clone vierge : `db:seed` échouait faute de client généré)
- Preuves (2026-12-17) : `pnpm verify` vert (typecheck, lint, check:limits 205 dossiers, 83 fichiers / 402 tests). `pnpm audit` : aucune vulnérabilité (4 avant). Sauvegarde de 15 Mo restaurée dans une base vierge : 4 utilisateurs, 50 005 produits, 200 004 mouvements, 7 lignes d'audit, identiques à la source ; trigger d'audit toujours actif (`UPDATE` refusé) ; une modification a été annulée par une seconde restauration.
- Clone vierge (`git clone`, `pnpm install --frozen-lockfile`, `env:init`, `db:migrate`, `db:seed`, `pnpm start`) : page `200`, connexion `200` pour les 4 comptes de démonstration. Limite du rejeu : le conteneur `stock-postgres` a un nom fixe et celui de l'utilisateur tournait déjà ; le clone a donc utilisé une base `stock_clone` (supprimée ensuite) dans ce conteneur et le port 3100, sans passer par `pnpm db:up`, déjà prouvé en phase 1.
- Performance C.8 (base de développement : 50 005 produits, 200 004 mouvements, serveur réel, 100 requêtes par URL, p95) : `/products?page=1&pageSize=50` 36 ms ; `q=VOL-0042` 85 ms ; `q=produit&pageSize=8` (Ctrl+K) 76 ms ; page 500 triée par désignation 154 ms (292 ms en phase 3), triée par SKU 39 ms ; `/locations?q=b` 7 ms ; `/movements` 19 ms ; `/stock-levels` 11 ms ; `/dashboard` 88 ms ; `/alerts` 6 ms ; `/audit-logs` 3 ms. Tout est sous 300 ms.
- Non prouvé : parcours cliqué dans un navigateur (D-039), revue visuelle mobile, `GUIDE_UTILISATION.md` suivi par une personne non technique. Limites : D-043.

### Checklist H.2

- [x] Flux C.1 à C.6 opérationnels sur PostgreSQL : tests d'intégration des phases 4 à 8 (mouvements, transferts, retours, kits, inventaires, clôtures, achats, alertes, documents) sur PostgreSQL réel.
- [x] Aucun stock négatif, y compris en concurrence : 20 sorties simultanées sur 10 (10 réussies, stock 0), `CHECK` en base, mutation sans `FOR UPDATE` détectée.
- [x] Clôture et soft delete : tests de phases 3 et 5 (`409` hors période, archivage `404` ensuite).
- [x] Audit alimenté et protégé par la base : trigger refusant `UPDATE`, `DELETE`, `TRUNCATE` (phase 1), toujours actif après restauration.
- [x] Authentification, rotation, blocage, RBAC, Swagger : tests de phase 2 et tests « Swagger = routes » de chaque module.
- [x] Charte clair et sombre, contrastes AA : 16 couples texte et 3 couples composants par thème validés par test (phase 9). Capture visuelle limitée à la page de connexion (D-039).
- [x] Objectif de performance C.8 mesuré : tableau ci-dessus.
- [x] `pnpm verify` vert : 83 fichiers / 402 tests.
- [x] Installation complète depuis un clone vierge : voir ci-dessus, avec la limite indiquée.
- [~] `GUIDE_UTILISATION.md` fidèle à l'application réelle : adresses de connexion, scripts et écrans vérifiés contre le code ; les écrans en lecture seule et les opérations réservées à l'API y sont signalés. Les parcours cliqués n'ont pas été exécutés dans un navigateur.

### Correctifs et formulaires d'action (après la phase 13)

- [x] Défaut corrigé : `lazy` de React Router est ignoré par `useRoutes` ; toutes les pages à la demande s'affichaient vides. Remplacé par `React.lazy` et `Suspense` (trouvé par le premier test de clic).
- [x] Défaut corrigé : le formulaire de sortie ne s'envoyait jamais (le champ `unitCost` non enregistré était `undefined`, la validation échouait sans message). Valeurs par défaut ajoutées.
- [x] Tests de parcours Playwright (`pnpm test:e2e`, Chromium, base `stock_test`, serveur réel sur 3200) : réception puis sortie sous le seuil puis alerte ; sortie refusée ; inventaire complet ; achat créé, commandé, réceptionné ; tiers ; utilisateur ; retour fournisseur. 7 tests verts.
- [x] Formulaires câblés par `features/actions` (spécifications déclaratives) : transfert, retour fournisseur, retour client, sortie de kit, création / démarrage / comptage / validation d'inventaire, création / commande / annulation / réception de bon de commande, création de tiers, création d'utilisateur et changement de rôle, saisie d'un taux de change.
- Preuves : `pnpm verify` vert (83 fichiers / 402 tests) et `pnpm test:e2e` : 7 passés. Non couverts par un test de clic : transfert (une seule alvéole dans les données de démonstration), retour client, sortie de kit, annulation de bon, changement de rôle, taux de change.
- Reste en API seulement : modification des réglages et devises, produits et emplacements (création, modification, archivage), désactivation d'un compte, clôture annuelle.
