# Gestion de Stock Locale — Cahier des charges et instructions de développement

> **Document de référence principal** destiné à **Claude Code** pour concevoir, développer, tester et documenter l'application **de bout en bout**, en autonomie, sur plusieurs sessions.
> À lire **conjointement** avec `REGLES.md` (règles permanentes). Ordre de priorité en cas de conflit : **`REGLES.md` > `README.md` > `docs/DECISIONS.md` > recommandations des skills > habitudes par défaut du modèle**.
> Toute contradiction découverte entre ces documents est consignée dans `docs/DECISIONS.md` avec la résolution retenue, puis signalée dans le compte rendu de l'étape.

---

## 0. Mode d'emploi pour Claude Code (à lire en premier)

### 0.1 Démarrage de chaque session
1. Lire `REGLES.md`, puis ce `README.md`, puis `docs/PROGRESSION.md` et `docs/DECISIONS.md` s'ils existent.
2. Reprendre exactement à la première case non cochée de `docs/PROGRESSION.md`. Ne jamais recommencer une phase déjà validée.
3. Vérifier l'état réel avant d'agir : `git status`, `git branch --show-current` (jamais de travail sur `main` ou `develop`), `git log --oneline -10`, `docker compose ps`, puis `pnpm verify` si le socle existe.
4. Charger les skills indiqués pour la phase en cours (section F) **avant** d'écrire le code de cette phase.

### 0.2 Fichiers de suivi obligatoires (créés en phase 0)
| Fichier | Rôle |
| :--- | :--- |
| `docs/PROGRESSION.md` | Liste à cocher des phases et sous-tâches de la section F, mise à jour à la fin de chaque sous-tâche (date, commit, résultat de `pnpm verify`). Sert de mémoire entre les sessions. |
| `docs/DECISIONS.md` | Journal de décisions (format ADR court : contexte, décision, conséquences). Toute décision technique non prévue ici y est écrite **avant** l'implémentation. |
| `docs/DESIGN.md` | Système de design dérivé de la section E (jetons, composants, états). Créé en phase 9. |

### 0.3 Règle d'autonomie
- Quand une information manque : choisir l'option **la plus simple, locale, réversible et conforme à `REGLES.md`**, la consigner dans `docs/DECISIONS.md` et continuer.
- S'arrêter et demander à l'utilisateur **uniquement** pour : une action destructrice sur des données existantes, l'ajout d'un service cloud ou réseau externe, l'installation d'un nouveau skill, ou une contradiction impossible à résoudre avec l'ordre de priorité ci-dessus.
- Ne jamais déclarer une sous-tâche terminée sans avoir exécuté `pnpm verify` et lu son résultat.

### 0.4 Skills disponibles et usage
Les skills sont dans `~/.claude/skills/`. Les invoquer explicitement (outil Skill ou `/nom-du-skill`) au début de la phase concernée. **Les skills conseillent, la charte et les règles décident** : si un skill propose une palette, une police, un style ou une structure contraire à la section E ou à `REGLES.md`, la charte du projet l'emporte.

| Skill | Quand l'utiliser | Limite d'usage dans ce projet |
| :--- | :--- | :--- |
| `fastify-best-practices` | Phases 2 à 8 : plugins, routes, schémas, hooks, gestion d'erreurs, Pino, sécurité HTTP, SSE. | Ignorer tout ce qui concerne le déploiement en production ou le cloud. |
| `prisma-client-api` | Phases 1 à 8 : requêtes, `$transaction` interactive, `$queryRaw` paramétré, filtres, pagination. | Aucune requête Prisma hors de `infrastructure/`. |
| `database-migrations` | Phases 1, 4, 5 : migrations Prisma, contraintes `CHECK`, triggers, index (`pg_trgm`, composites). | Ignorer les stratégies zero-downtime et expand-contract (application locale, une seule base). Utiliser `prisma migrate dev` en développement. |
| `vitest` | Toutes les phases : configuration, tests unitaires, intégration PostgreSQL, couverture. | Pas de mock de PostgreSQL dans les tests d'intégration. |
| `ui-ux-pro-max` | Phases 9 à 11 : pile React + Tailwind + shadcn, accessibilité, tableaux, formulaires, responsive. | Ne pas reprendre ses palettes ou polices : celles de la section E sont imposées. |
| `impeccable` | Phase 9 (rédaction de `docs/DESIGN.md`) et phase 13 (critique et finition). | Le `DESIGN.md` produit doit retranscrire la section E, pas inventer une autre identité. |
| `frontend-design` | Phase 9 : choix de mise en page, hiérarchie, éviter le rendu « gabarit par défaut ». | Rester dans l'esprit sobre Linear / Apple ; aucun effet décoratif gratuit. |
| `apple-design` | Phases 9 à 11 : typographie (tracking, interlignage), matériaux translucides des modales, transitions, `prefers-reduced-motion`, tiroirs mobiles. | Deux skills portent ce nom dans `~/.claude/skills/` (`apple-design` et `emilkowalski-skills-apple-design`) : utiliser `apple-design`. |
| `emil-design-eng` | Phases 10 et 11 : états survol / pression, popovers, toasts, palette `Ctrl+K`, finition des interactions. | Durées limitées à 150–200 ms (section E). |
| `web-design-guidelines` | Phase 13 : audit final de l'interface (accessibilité, conformité). | Corriger chaque écart relevé ou le justifier dans `docs/DECISIONS.md`. |
| `find-skills` | Uniquement si un besoin n'est couvert par aucun skill ci-dessus. | **Ne jamais installer** un skill sans l'accord de l'utilisateur. |

---

## A. Présentation et objectifs du projet

### A.1 Présentation générale
Application web de **gestion de stock à forte volumétrie** : backend **TypeScript / Fastify (Clean Architecture)**, frontend **React / Vite (Tailwind CSS + shadcn/ui)**, base **PostgreSQL** pilotée par **Prisma ORM**. Interface en **français**.

### A.2 Contrainte fondamentale d'exécution
- Fonctionnement **exclusivement local** (poste Linux du développeur, compatible macOS / Windows avec Docker Desktop).
- **Aucun déploiement distant, aucun service cloud, aucun appel réseau sortant** à l'exécution.
- PostgreSQL tourne via **Docker Compose**, ports liés à `127.0.0.1`.
- Installation, démarrage, arrêt et sauvegarde réalisables par des commandes `pnpm` documentées.

### A.3 Problématique
Gérer de façon fiable, traçable et rapide un catalogue de plus de 50 000 références réparties sur plusieurs entrepôts et emplacements, sans doubles sorties concurrentes, sans stock négatif, sans modification rétroactive après clôture et avec une piste d'audit complète.

### A.4 Objectifs
- Intégrité transactionnelle (verrouillage pessimiste, blocage du stock négatif en base et dans le domaine, clôture de période).
- Traçabilité immuable (journal d'audit protégé au niveau PostgreSQL).
- Réactivité sur forte volumétrie (pagination serveur, index, alertes temps réel SSE).
- Interface sobre bleu marine et blanc, esprit Apple / Linear, responsive (PC prioritaire, tablettes et mobiles d'entrepôt).
- API documentée par Swagger / OpenAPI.

### A.5 Rôles (noms techniques imposés)
| Rôle technique | Libellé affiché | Mission |
| :--- | :--- | :--- |
| `ADMIN` | Administrateur | Paramétrage, utilisateurs, clôtures, audit. |
| `MANAGER` | Gestionnaire de stock | Catalogue, approvisionnements, transferts, inventaires, valorisation, rapports. |
| `STOREKEEPER` | Magasinier | Opérations physiques quotidiennes, réceptions, scans, comptages. |
| `AUDITOR` | Auditeur | Lecture seule des stocks, rapports et du journal d'audit. |

---

## B. Décisions tranchées (anciens points en attente)

Ces valeurs sont **les valeurs par défaut de la V1**. Elles sont centralisées dans la configuration (`.env` ou table `settings`) pour pouvoir être modifiées sans toucher au code.

| Sujet | Décision V1 |
| :--- | :--- |
| Valorisation | **PUMP** par défaut. **FIFO** implémenté aussi (pattern Strategy, couches de coût). Méthode choisie dans `settings` et **verrouillée dès le premier mouvement enregistré**. |
| Access Token (JWT) | 15 minutes, conservé **en mémoire** côté frontend (jamais dans `localStorage`). |
| Refresh Token | 7 jours, cookie `HttpOnly`, `SameSite=Strict`, `Path=/api/auth`, **rotation à chaque usage**, stocké haché en base, révoqué à la déconnexion. Réutilisation d'un jeton déjà tourné : révocation de toute la famille de jetons. |
| Inactivité | 30 minutes sans appel de rafraîchissement : la session est refusée et l'utilisateur doit se reconnecter. |
| Blocage | 5 échecs consécutifs : compte bloqué 15 minutes. Limite de débit sur `/api/auth/login` : 10 requêtes par minute et par IP (`429`). |
| Devises | Devise de référence **XOF** (0 décimale). Devises secondaires **EUR** et **USD**. Taux de change saisis manuellement (aucun appel externe), historisés avec date d'effet. |
| TVA | Taux par produit, valeurs proposées : 0 %, 18 % (modifiable). |
| Import CSV / Excel | Inclus en **phase 12** (catalogue produits uniquement), après validation de toutes les autres phases. |
| Temps réel | **SSE** uniquement (pas de WebSockets). |
| Gestionnaire de paquets | **pnpm** (workspaces). |
| Qualité | **ESLint (flat config) + Prettier**. Pas de Biome. |
| Validation | **Zod** dans `packages/shared`, branché sur Fastify via `fastify-type-provider-zod` ; génération OpenAPI depuis les schémas Zod. |
| Nombres | Quantités en `Decimal(18,3)`, montants en `Decimal(18,4)`, taux en `Decimal(18,8)`. **Aucun `number` flottant** pour les quantités ou montants côté backend (`decimal.js` dans le domaine, sérialisés en chaînes dans l'API). |
| Kits | Un kit n'a **pas de stock propre** : sa disponibilité est le minimum, sur ses composants, de `stock du composant / quantité requise`. Sa sortie décrémente les composants. |
| Clôture | Périodes **mensuelles**. La clôture annuelle clôture tous les mois restants de l'année. Une période ne peut être clôturée que si la précédente l'est. Pas de réouverture en V1. |
| Dates de mouvement | Antidatage autorisé hors période clôturée ; date future de plus de 5 minutes refusée (`422`). |
| Codes HTTP ambigus | Lecture d'une entité archivée : `404`. Référence à une entité archivée dans une opération : `422`. Période clôturée : `409`. |

---

## C. Exigences fonctionnelles

### C.1 Mouvements de stock et kits (BOM)

| Fonctionnalité | Fonctionnement attendu | Effets | Erreurs |
| :--- | :--- | :--- | :--- |
| **Entrées / sorties** (`IN` / `OUT`) | Produit, quantité, unité, emplacement (`BIN`), date, coût unitaire pour les entrées. Transaction atomique avec `SELECT ... FOR UPDATE` sur la ligne `stock_levels`. | Stock de l'emplacement, valorisation, contrôle de seuil, audit. | Stock insuffisant `409`, période clôturée `409`, quantité ≤ 0 `400`, produit ou emplacement archivé `422`. |
| **Transferts** (`TRANSFER_OUT` + `TRANSFER_IN`) | Une transaction, une référence commune, source décrémentée puis destination incrémentée. Verrous pris dans l'ordre trié `(productId, locationId)`. | Deux emplacements, audit, seuils des deux côtés. Valorisation globale inchangée. | Source = destination `400`, stock source insuffisant `409`, période clôturée `409`. |
| **Retours** (`RETURN_SUPPLIER` sortie / `RETURN_CUSTOMER` entrée) | Rattachés au tiers et, si fourni, au bon d'origine. | Stock, valorisation, audit. | Stock insuffisant `409`, tiers archivé `422`, période clôturée `409`. |
| **Inventaires** | Session `DRAFT` → `COUNTING` → `VALIDATED` sur un entrepôt ou une zone. Le stock théorique est figé à l'ouverture du comptage. À la validation : mouvements `ADJUSTMENT` pour chaque écart, historisation théorique / compté / écart. | Verrous sur toutes les lignes concernées, audit, valorisation. | Écart rendant le stock négatif `409`, session déjà validée `409`, rôle interdit `403`. |
| **Kits (BOM)** | Sortie d'un kit = sortie atomique de chaque composant × quantité. Tous les composants verrouillés dans l'ordre trié avant toute écriture. | Audit pour le kit (référence) et chaque composant. | Un composant insuffisant : annulation totale `409`. Cycle dans la nomenclature (vérifié à l'enregistrement, profondeur max 5) `422`. |

### C.2 Traçabilité, unités, alertes, valorisation
- **SKU** unique (contrainte unique, insensible à la casse), index de recherche trigram (`pg_trgm`) sur SKU et désignation.
- **Unités** : une unité de base par produit et des conditionnements (`carton = 24`). Toute saisie est convertie en unité de base avant calcul. Facteur ≤ 0 : `400`.
- **Seuils** : seuil minimal par produit, surchargeable par emplacement. Passage sous le seuil → création d'une alerte en base (une seule alerte ouverte par couple produit / emplacement) puis diffusion SSE. Retour au-dessus du seuil → alerte résolue automatiquement.
- **Valorisation** : PUMP (`nouveau coût moyen = (valeur existante + valeur entrée) / quantité totale`) ou FIFO (consommation des couches de coût les plus anciennes). Les sorties sont valorisées au coût courant ; la valeur figée de chaque mouvement est enregistrée.

### C.3 Approvisionnement, localisation, documents
- **Bons de commande** : `DRAFT` → `ORDERED` → `PARTIAL` → `RECEIVED`, ou `CANCELLED` (depuis `DRAFT` ou `ORDERED` sans réception). Réceptions partielles ligne par ligne vers un emplacement choisi ; chaque réception crée des mouvements `IN`. Quantité reçue cumulée > commandée : `422`.
- **Cartographie** : `Entrepôt → Zone → Allée → Emplacement (BIN)`. Les mouvements ciblent toujours un `BIN`. Code d'emplacement unique par entrepôt.
- **Codes-barres / QR** : génération d'étiquettes produit et emplacement (Code 128 et QR, via `bwip-js`). Saisie par **douchette USB** (émulation clavier, détection d'une frappe rapide terminée par Entrée) et par **caméra** (`BarcodeDetector` si disponible, sinon `@zxing/browser`).
- **Documents** : bons de réception, bons de livraison (sorties), rapports d'inventaire et état de valorisation, en **PDF** (`pdfmake` ou `pdfkit`) et **Excel** (`exceljs`). Générés côté backend, téléchargés par le frontend.

### C.4 Règles métier strictes
- **Stock négatif impossible** : vérification dans le domaine **et** contrainte `CHECK (quantity >= 0)` sur `stock_levels`.
- **Soft delete** (`deleted_at`) sur produits, unités, emplacements, entrepôts et tiers ; exclusion des listes actives ; jamais de `DELETE` physique sur une entité référencée.
- **Clôture** : création, modification ou antidatage d'un mouvement dans une période clôturée refusés (`409`). Un mouvement validé n'est jamais modifié : une erreur se corrige par un mouvement inverse.
- **Multi-devises et TVA** : prix d'achat saisis dans la devise du fournisseur, convertis en XOF au taux en vigueur à la date du mouvement ; le taux utilisé est enregistré sur le mouvement.

### C.5 Matrice des permissions RBAC (vérifiée côté backend sur chaque route)

| Action | ADMIN | MANAGER | STOREKEEPER | AUDITOR |
| :--- | :---: | :---: | :---: | :---: |
| Consulter produits, stocks, emplacements, alertes | ✓ | ✓ | ✓ | ✓ |
| Créer / modifier / archiver produits, unités, kits, tiers | ✓ | ✓ | ✗ | ✗ |
| Gérer entrepôts et emplacements | ✓ | ✓ | ✗ | ✗ |
| Entrées, sorties, retours, sorties de kit, transferts | ✓ | ✓ | ✓ | ✗ |
| Créer et lancer un inventaire | ✓ | ✓ | ✗ | ✗ |
| Saisir des comptages | ✓ | ✓ | ✓ | ✗ |
| Valider un inventaire | ✓ | ✓ | ✗ | ✗ |
| Créer, commander, annuler un bon de commande | ✓ | ✓ | ✗ | ✗ |
| Réceptionner un bon de commande | ✓ | ✓ | ✓ | ✗ |
| Valorisation et rapports | ✓ | ✓ | ✗ | ✓ |
| Exports PDF / Excel | ✓ | ✓ | bons uniquement | ✓ |
| Taux de change | ✓ | ✓ | ✗ | ✗ |
| Devises, TVA, méthode de valorisation, paramètres | ✓ | ✗ | ✗ | ✗ |
| Clôturer une période | ✓ | ✗ | ✗ | ✗ |
| Gérer les utilisateurs | ✓ | ✗ | ✗ | ✗ |
| Consulter le journal d'audit | ✓ | ✗ | ✗ | ✓ |
| Importer le catalogue (phase 12) | ✓ | ✓ | ✗ | ✗ |

La matrice est définie **une seule fois** dans `packages/shared` (permissions nommées, ex. `STOCK_MOVE`, `PERIOD_CLOSE`) et utilisée par le backend (autorisation) et le frontend (affichage uniquement).

### C.6 Audit et sécurité fonctionnelle
- **Audit** : chaque mouvement, modification de produit / emplacement / tiers / paramètre, gestion d'utilisateur, clôture, connexion réussie ou échouée, blocage de compte. Champs : auteur, horodatage UTC, action, type et id d'entité, valeurs avant / après (JSON expurgé), adresse IP. Écrit **dans la même transaction** que l'opération.
- **Immutabilité garantie par PostgreSQL** : trigger qui lève une exception sur `UPDATE` et `DELETE` de `audit_logs`, et aucune route de modification.

### C.7 Modèle de données de référence (à affiner en phase 1, écarts consignés)
`User`, `RefreshToken`, `AuditLog`, `Setting`, `Currency`, `ExchangeRate`, `Period`, `Warehouse`, `Location` (type `ZONE` / `AISLE` / `BIN`, `parentId`), `Unit`, `Product`, `ProductUnit` (facteur), `BomComponent`, `StockLevel` (unique `productId + locationId`, seuil optionnel), `StockMovement` (type, quantité de base, coût unitaire, devise, taux, valeur, `occurredAt`, `groupReference`, liens optionnels tiers / ligne de commande / session d'inventaire), `CostLayer` (FIFO), `ProductValuation` (PUMP), `Party` (`SUPPLIER` / `CUSTOMER`), `PurchaseOrder`, `PurchaseOrderLine`, `InventorySession`, `InventoryLine`, `StockAlert`.
Clés étrangères en `RESTRICT`. Index : SKU, désignation (trigram), `(productId, locationId)`, `occurredAt`, `type`, statut des bons et des alertes.

### C.8 Volumétrie et performance
- Toutes les listes : pagination serveur (`page`, `pageSize` ≤ 100), tri déterministe (colonne demandée + `id`), filtres côté serveur.
- Script `pnpm db:seed:volume` générant 50 000 produits et 200 000 mouvements pour les tests de performance.
- Objectif mesuré en local avec ce jeu de données : listes et recherche `Ctrl+K` en moins de 300 ms côté API (p95). Mesure consignée dans `docs/PROGRESSION.md`.

---

## D. Exigences techniques et architecture

### D.1 Pile technique
| Couche | Choix |
| :--- | :--- |
| Langage | TypeScript, `strict` intégral (options dans `REGLES.md`) |
| Runtime | Node.js LTS active (≥ 22), fixée dans `.nvmrc` et `engines` |
| Backend | Fastify + Clean Architecture, `@fastify/helmet`, `@fastify/cookie`, `@fastify/rate-limit`, `@fastify/swagger`, `@fastify/swagger-ui`, `@fastify/static` |
| ORM / Base | Prisma (dernière version stable, vérifier la version majeure et ses changements de configuration avant d'écrire le schéma) + PostgreSQL 17 (image officielle) |
| Hachage | `argon2` (Argon2id) |
| Temps réel | SSE ; côté client `@microsoft/fetch-event-source` pour envoyer l'en-tête `Authorization` |
| Frontend | React + Vite + TypeScript, React Router, TanStack Query, TanStack Table, React Hook Form + Zod |
| UI | Tailwind CSS (version compatible shadcn/ui au moment de l'installation), shadcn/ui, Lucide, police Inter + JetBrains Mono auto-hébergées (`@fontsource`) |
| Tests | Vitest (unitaires, intégration avec PostgreSQL réel, composants avec Testing Library) |
| Qualité | ESLint flat config + `typescript-eslint` + Prettier, script `scripts/check-limits.ts` |

### D.2 Structure du monorepo
```text
/
├── apps/
│   ├── api/
│   │   ├── prisma/                 schéma (multi-fichiers), migrations, seed
│   │   ├── src/
│   │   │   ├── domain/<module>/    entités, règles pures, erreurs, ports
│   │   │   ├── application/<module>/ cas d'usage
│   │   │   ├── infrastructure/<module>/ Prisma, verrous, SSE, PDF, Excel, argon2
│   │   │   ├── presentation/<module>/ routes, schémas, hooks auth/RBAC
│   │   │   ├── app.ts              buildApp()
│   │   │   └── server.ts           listen()
│   │   └── tests/{unit,integration}/<module>/
│   └── web/
│       ├── src/{components/ui, components/<domaine>, features/<module>, hooks, layouts, lib, pages}
│       └── tests/
├── packages/shared/src/<module>/   schémas Zod, types, enums, permissions, constantes
├── scripts/                        check-limits.ts, backup.sh, restore.sh
├── docs/                           PROGRESSION.md, DECISIONS.md, DESIGN.md
├── docker-compose.yml
├── .env.example
├── CLAUDE.md                       importe REGLES.md, README.md et docs/PROGRESSION.md
├── README.md / REGLES.md / GUIDE_UTILISATION.md
```
Modules backend : `auth`, `users`, `audit`, `settings`, `catalog`, `locations`, `stock`, `valuation`, `inventory`, `purchasing`, `periods`, `alerts`, `documents`, `imports`. Chaque module est un sous-dossier dans chaque couche, ce qui permet de tenir la limite de 10 fichiers par dossier.

### D.3 Séparation des responsabilités
- `domain/` : aucune dépendance à Fastify, Prisma, Node (`fs`, `crypto`) ; seules les bibliothèques pures autorisées (`decimal.js`). Horloge et générateur d'identifiants injectés.
- `application/` : orchestre via des ports (interfaces) ; reçoit une unité de travail transactionnelle (`UnitOfWork`) fournie par l'infrastructure.
- `infrastructure/` : implémente les ports ; verrous via `$queryRaw` paramétré (`SELECT ... FOR UPDATE`) dans `prisma.$transaction(async (tx) => ...)` avec `isolationLevel: ReadCommitted`, `timeout` explicite.
- `presentation/` : schémas Zod, authentification, permission, appel du cas d'usage, conversion erreur → HTTP.

### D.4 Contrat API
- Préfixe `/api/v1`. Swagger UI sur `/api/docs` (accessible en local uniquement).
- Format d'erreur unique : `{ "error": { "code": "STOCK_INSUFFICIENT", "message": "...", "details": [...] } }`, sans stacktrace ni SQL.
- Listes : `{ "items": [...], "page": 1, "pageSize": 50, "total": 1234 }`.
- Montants et quantités sérialisés en chaînes décimales.
- Le frontend consomme les types et schémas de `packages/shared` : aucun type d'API redéclaré côté web.

### D.5 Environnement local
- `docker-compose.yml` : service `postgres` (port `127.0.0.1:${POSTGRES_PORT:-5432}`), volume nommé, script d'initialisation créant les bases `stock` et `stock_test`, extension `pg_trgm`. Service `adminer` optionnel sous le profil `tools`, lié à `127.0.0.1:8080`.
- `.env.example` : `DATABASE_URL`, `DATABASE_URL_TEST`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `API_PORT=3000`, `WEB_ORIGIN=http://localhost:5173`, `SEED_ADMIN_EMAIL`, `SEED_DEFAULT_PASSWORD`, paramètres de session. Script `pnpm env:init` qui copie le fichier et génère des secrets aléatoires.
- Développement : Vite sur `5173` avec proxy `/api` vers `3000` (même origine, pas de CORS).
- Mode utilisateur : `pnpm start` construit le frontend et le fait servir par Fastify (`@fastify/static`) sur `http://localhost:3000`.

### D.6 Scripts racine obligatoires
`pnpm dev`, `pnpm build`, `pnpm start`, `pnpm db:up`, `pnpm db:down`, `pnpm db:migrate`, `pnpm db:seed`, `pnpm db:seed:volume`, `pnpm db:reset`, `pnpm db:backup`, `pnpm db:restore`, `pnpm typecheck`, `pnpm lint`, `pnpm format`, `pnpm check:limits`, `pnpm test`, `pnpm test:unit`, `pnpm test:integration`, et **`pnpm verify`** = `typecheck` + `lint` + `check:limits` + `test`.

---

## E. Charte graphique et UI/UX

### E.1 Identité
Corporate **bleu marine et blanc**, esprit **Apple Design / Linear / Notion** : grands espaces, hiérarchie par la typographie et l'espacement, bordures fines. **Interdits** : dégradés criards, cartes décoratives répétitives, illustrations génériques, ombres lourdes, emojis dans l'interface.

### E.2 Palette (jetons CSS en variables HSL compatibles shadcn/ui)
| Rôle | Clair (défaut) | Sombre | Usage |
| :--- | :--- | :--- | :--- |
| Fond global | `#f8fafc` | `#020617` | Fond de l'application |
| Surface | `#ffffff` | `#0f172a` | Cartes, tableaux, modales, sidebar |
| Primaire | `#1e3a8a` | `#3b82f6` | Actions principales, état actif |
| Accent | `#06b6d4` | `#22d3ee` | Focus, indicateurs, graphiques |
| Texte principal | `#0f172a` | `#f8fafc` | Contenu |
| Texte secondaire | `#475569` | `#94a3b8` | Libellés, aides |
| Bordure | `#e2e8f0` | `#1e293b` | Séparateurs 1 px |
| Succès | `#10b981` | `#34d399` | Stock sain |
| Alerte | `#f59e0b` | `#fbbf24` | Seuil proche |
| Erreur | `#ef4444` | `#f87171` | Rupture, blocage |

Contraste WCAG 2.2 AA vérifié pour chaque couple texte / fond ; si une couleur de statut ne passe pas en texte sur fond clair, utiliser une teinte plus foncée pour le texte et garder la couleur d'origine pour l'icône ou la pastille (consigner dans `docs/DESIGN.md`).

### E.3 Typographie
- Interface : **Inter** ; données techniques (SKU, codes-barres, quantités, prix, dates de tableau) : **JetBrains Mono** avec chiffres tabulaires, alignés à droite pour les nombres.
- Titres `text-xl`/`text-2xl` semibold, tracking serré ; sous-titres `text-sm` secondaire ; corps `text-sm`.
- Formats : `Intl` en `fr-FR`, fuseau du navigateur, devise XOF sans décimale.

### E.4 Navigation et composants
- **Sidebar gauche rétractable** (tiroir sur mobile) + barre supérieure minimale : recherche / `Ctrl+K`, cloche d'alertes temps réel avec compteur, bascule clair / sombre, menu profil.
- **Palette `Ctrl+K`** (composant `Command` de shadcn) : recherche serveur de SKU, produits, emplacements, bons ; navigation ; lancement du scan.
- **Tableaux** : TanStack Table en mode serveur (tri, filtres, pagination), en-tête collant, survol discret, export, squelettes de chargement, état vide explicite.
- **Boutons** : primaire bleu marine, secondaire contour fin, destructif discret avec modale de confirmation.
- **Modales** : `rounded-xl`, ombre très légère, `backdrop-blur` léger.
- **Formulaires** : label au-dessus, focus cyan, erreur en texte sous le champ et reliée par `aria-describedby`.
- **Icônes** : Lucide uniquement, `strokeWidth={1.75}`.
- **Animations** : 150–200 ms, désactivées si `prefers-reduced-motion`. Toasts pour chaque succès ou erreur.
- **Mode sombre** : clair par défaut, choix persisté dans `localStorage` (préférence d'affichage uniquement).
- **Responsive** : desktop prioritaire ; tablettes et mobiles utilisables (cibles tactiles ≥ 44 px, écrans de mouvement et de scan pensés pour une main).

### E.5 Écrans attendus
Connexion · Tableau de bord (valeur du stock, alertes ouvertes, derniers mouvements, ruptures) · Produits (liste, fiche, unités, kits, étiquettes) · Entrepôts et emplacements (arborescence, étiquettes) · Mouvements (liste, formulaires entrée / sortie / transfert / retour / sortie de kit, scan) · Inventaires (liste, comptage, écarts, validation) · Achats (bons de commande, réception) · Tiers · Valorisation et rapports · Alertes · Périodes et clôtures · Journal d'audit · Utilisateurs · Paramètres (devises, taux, TVA, valorisation) · Import catalogue (phase 12).

---

## F. Plan de développement par phases

Chaque phase est découpée en sous-tâches dans `docs/PROGRESSION.md`. **Une sous-tâche = branche de travail depuis `develop` + code + tests + `pnpm verify` vert + commit Conventional Commits + fusion `--no-ff` dans `develop` + mise à jour de `PROGRESSION.md`.** Une phase n'est validée que lorsque sa définition de « terminé » est prouvée par des commandes réellement exécutées ; `develop` est alors fusionnée dans `main` avec un tag `v0.<phase>.0` (`REGLES.md` §7).

| # | Phase | Skills à charger | Définition de « terminé » |
| :-- | :--- | :--- | :--- |
| 0 | **Analyse et socle** : vérifier Node, pnpm, Docker, Git ; `git init` si besoin, commit initial sur `main`, création de `develop` (puis tout le reste sur des branches de travail selon `REGLES.md` §7) ; workspaces pnpm ; tsconfig de base ; ESLint + Prettier ; `scripts/check-limits.ts` ; Vitest ; `CLAUDE.md` ; `.claude/settings.json` sans attribution de co-auteur ; `docs/PROGRESSION.md` et `docs/DECISIONS.md`. | `vitest` | `pnpm verify` passe sur un dépôt quasi vide ; `check:limits` détecte un fichier de test volontairement non conforme puis ce fichier est supprimé. |
| 1 | **Base de données** : Docker Compose, `.env.example`, `env:init`, schéma Prisma complet (C.7), migrations dont contraintes `CHECK`, trigger d'immutabilité de l'audit, index trigram, seed (un utilisateur par rôle, données de démonstration). | `database-migrations`, `prisma-client-api` | `pnpm db:up && pnpm db:migrate && pnpm db:seed` fonctionne sur base vide ; test d'intégration prouvant que `UPDATE`/`DELETE` sur `audit_logs` échoue et qu'un stock négatif est refusé par la base. |
| 2 | **Socle API, authentification, RBAC, audit** : `buildApp`, configuration validée au démarrage, Pino expurgé, helmet, format d'erreur, Swagger, login / refresh / logout / me, blocage, limite de débit, permissions, service d'audit, gestion des utilisateurs. | `fastify-best-practices`, `prisma-client-api`, `vitest` | Tests : `401` sans jeton, `403` par rôle, blocage après 5 échecs, rotation et réutilisation du refresh, messages identiques utilisateur inconnu / mauvais mot de passe, aucun secret dans les logs capturés. |
| 3 | **Catalogue et localisation** : unités et conversions, produits (soft delete, recherche, pagination), kits avec détection de cycle, tiers, entrepôts et emplacements hiérarchiques, devises, taux, TVA, paramètres. | `fastify-best-practices`, `prisma-client-api`, `vitest` | CRUD complets testés, SKU dupliqué `409`, cycle BOM `422`, pagination sur 50 000 produits. |
| 4 | **Mouvements et verrous** : entrées, sorties, retours, transferts, sorties de kit, valorisation PUMP et FIFO (Strategy), contrôle de période, audit transactionnel. | `prisma-client-api`, `database-migrations`, `vitest` | Test de concurrence : 20 sorties simultanées sur un stock de 10 → exactement 10 réussies, stock final 0, aucun deadlock ; kit avec un composant manquant → rien n'est modifié ; tests unitaires PUMP et FIFO. |
| 5 | **Inventaires et clôtures** | `prisma-client-api`, `vitest` | Parcours inventaire complet testé ; mouvement dans une période clôturée `409` ; clôture hors ordre refusée. |
| 6 | **Achats** : bons de commande, réceptions partielles et totales. | `fastify-best-practices`, `vitest` | Transitions de statut testées, dépassement de quantité `422`. |
| 7 | **Alertes et SSE** : création / résolution d'alertes, endpoint `/api/v1/events` authentifié, heartbeat, fermeture propre. | `fastify-best-practices`, `vitest` | Test d'intégration recevant un événement SSE après une sortie passant sous le seuil. |
| 8 | **Documents et codes-barres** : PDF, Excel, étiquettes. | `fastify-best-practices`, `vitest` | Fichiers générés et relus dans les tests (en-têtes, nombre de lignes). |
| 9 | **Fondations frontend** : Vite, Tailwind, shadcn/ui, jetons de la charte, `docs/DESIGN.md`, polices, thème clair / sombre, layout, client API typé, gestion du jeton en mémoire et du refresh, routes protégées, page de connexion. | `ui-ux-pro-max`, `impeccable`, `frontend-design`, `apple-design` | Connexion fonctionnelle contre l'API réelle ; capture visuelle des deux thèmes vérifiée ; contrastes AA vérifiés. |
| 10 | **Écrans métier I** : tableau de bord, produits, emplacements, mouvements, scan douchette / caméra, `Ctrl+K`, alertes temps réel. | `ui-ux-pro-max`, `emil-design-eng`, `apple-design` | Parcours manuel réception → sortie → alerte effectué dans le navigateur ; tests de composants des formulaires. |
| 11 | **Écrans métier II** : inventaires, achats, tiers, valorisation, rapports et exports, périodes, audit, utilisateurs, paramètres. | `ui-ux-pro-max`, `emil-design-eng` | Chaque écran de E.5 accessible selon le rôle ; éléments interdits masqués **et** refusés par l'API. |
| 12 | **Import catalogue CSV / Excel** | `fastify-best-practices`, `vitest` | Import de 50 000 lignes réussi ; fichier piégé (formule `=cmd...`, extension falsifiée, trop gros) rejeté. |
| 13 | **Audit final et documentation** : revue UI, performance, sécurité, cohérence Swagger / routes, `GUIDE_UTILISATION.md`, sauvegarde / restauration testées. | `web-design-guidelines`, `impeccable`, `vitest` | Checklist H.2 entièrement cochée avec preuves ; installation rejouée depuis un clone vierge en suivant uniquement `GUIDE_UTILISATION.md`. |

---

## G. Sécurité — exigences OWASP

| Risque | Mesures obligatoires |
| :--- | :--- |
| Injections | Prisma uniquement ; `$queryRaw` en gabarit balisé (jamais `$queryRawUnsafe`). Aucun `eval`, `new Function`, `child_process.exec`. |
| XSS | Échappement React, `dangerouslySetInnerHTML` interdit, CSP stricte via helmet (`default-src 'self'`). |
| CSRF | Refresh en cookie `HttpOnly` + `SameSite=Strict` + `Path=/api/auth` ; contrôle de l'en-tête `Origin` = `WEB_ORIGIN` sur toutes les mutations ; access token envoyé en en-tête `Authorization` (pas en cookie). |
| Contrôle d'accès | Permission vérifiée sur chaque route privée par un hook déclaratif ; test RBAC par route. |
| Authentification | Argon2id, messages génériques, blocage, limite de débit, révocation, rotation. |
| Configuration | Ports liés à `127.0.0.1`, pas d'erreurs détaillées, démarrage refusé si une variable critique manque ou si un secret fait moins de 32 caractères. `trustProxy` désactivé. |
| Données sensibles | `.env` ignoré, logs expurgés (`authorization`, `cookie`, `password`, `token`, `secret`). |
| Téléversement | Phase 12 : extensions `.csv`/`.xlsx`, vérification du type réel, 20 Mo max, 100 000 lignes max, cellules commençant par `=`, `+`, `-`, `@`, tabulation ou retour chariot neutralisées à l'export comme à l'import. |
| Dépendances | `pnpm audit` en phase 13, lockfile versionné. |
| Désérialisation | Schémas Zod stricts (`.strict()`), rejet des champs inconnus. |
| SSRF | Aucun appel sortant. |

> **Exigence de preuve** : chaque protection critique (RBAC, stock négatif concurrent, XSS, CSRF/refresh, blocage, absence de secrets dans les logs) est **implémentée, testée, et ses limites sont documentées** dans `docs/DECISIONS.md`.

---

## H. Tests et validation

### H.1 Stratégie
- **Unitaires** (`apps/api/tests/unit`) : règles du domaine — stock négatif, conversions, PUMP, FIFO, BOM et cycles, écarts d'inventaire, clôture, transitions de statut.
- **Intégration** (`apps/api/tests/integration`) : `app.inject` + PostgreSQL réel sur `stock_test`. Migration appliquée une fois au démarrage global, tables vidées (`TRUNCATE ... RESTART IDENTITY CASCADE` sur les tables de test uniquement, via un utilisateur qui en a le droit, le trigger d'audit étant désactivé pour ce nettoyage) avant chaque test. Exécution séquentielle des fichiers d'intégration.
- **Concurrence** : `Promise.all` de requêtes réelles sur le même produit / emplacement.
- **RBAC** : test table-driven couvrant chaque ligne de la matrice C.5.
- **Sécurité** : brute-force, sans jeton, injection SQL basique dans les filtres, mass assignment, logs sans secrets.
- **Persistance** : redémarrage du conteneur PostgreSQL puis relecture des données et de l'audit.
- **Frontend** : Testing Library sur formulaires, garde de routes, palette `Ctrl+K` ; vérification visuelle desktop, tablette, mobile, clair et sombre.

### H.2 Checklist finale (chaque case cochée avec la commande ou la preuve associée)
- [ ] Flux C.1 à C.6 opérationnels sur PostgreSQL.
- [ ] Aucun stock négatif possible, y compris en concurrence.
- [ ] Clôture et soft delete respectés partout.
- [ ] Audit alimenté et protégé par la base.
- [ ] Authentification, rotation, blocage, RBAC et Swagger fonctionnels.
- [ ] Charte respectée en clair et en sombre, contrastes AA.
- [ ] Objectif de performance C.8 mesuré.
- [ ] `pnpm verify` vert.
- [ ] Installation complète depuis un clone vierge réussie.
- [ ] `GUIDE_UTILISATION.md` fidèle à l'application réelle.

---

## I. Documentation utilisateur obligatoire

En phase 13, créer **`GUIDE_UTILISATION.md`** à la racine, en langage simple pour un utilisateur non technique, couvrant uniquement ce qui existe réellement :
1. Prérequis (Node.js, pnpm, Docker, navigateur) avec commandes de vérification.
2. Installation pas à pas (`pnpm install`, `pnpm env:init`, `pnpm db:up`, `pnpm db:migrate`, `pnpm db:seed`).
3. Démarrage et arrêt (`pnpm start`, `pnpm db:down`).
4. Adresse de l'interface et comptes de démonstration par rôle.
5. Utilisation de chaque écran.
6. Navigation, `Ctrl+K`, mode sombre, scan.
7. Exemples : réception, sortie, transfert, kit, inventaire, export PDF / Excel, import.
8. Gestion des utilisateurs, rôles, paramètres.
9. Problèmes courants : port occupé, Docker arrêté, session expirée, compte bloqué.
10. Sauvegarde et restauration (`pnpm db:backup`, `pnpm db:restore`, basées sur `pg_dump` / `pg_restore`).
