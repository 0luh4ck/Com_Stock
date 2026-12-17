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

## D-014 — Chemin du cookie de refresh

- Contexte : `README.md` §B indique `Path=/api/auth`, alors que le préfixe de l'API est `/api/v1` (§D.4).
- Décision : `Path=/api/v1/auth`, seul chemin pour lequel le navigateur renvoie réellement le cookie. Attributs : `HttpOnly`, `SameSite=Strict`. Pas de `Secure` : l'application tourne en `http://localhost`.
- Conséquences : le cookie est envoyé à `/auth/login`, `/auth/refresh`, `/auth/logout` et `/auth/me` uniquement.

## D-015 — Contrôle de l'en-tête Origin

- Contexte : `README.md` §G demande `Origin = WEB_ORIGIN` sur les mutations, mais en mode `pnpm start` l'interface est servie par Fastify (origine `http://localhost:3000`) et Swagger UI envoie sa propre origine.
- Décision : sur `POST`, `PUT`, `PATCH`, `DELETE`, si `Origin` est présent il doit appartenir à `{WEB_ORIGIN, http://localhost:<API_PORT>, http://127.0.0.1:<API_PORT>}`, sinon `403 FORBIDDEN_ORIGIN`. Une requête sans `Origin` (client non navigateur) est acceptée.
- Limites : la protection CSRF repose aussi sur `SameSite=Strict` et sur l'access token en en-tête `Authorization` (jamais en cookie). Un client non navigateur n'est pas concerné par la CSRF.

## D-016 — Compte bloqué et anti-énumération

- Décision : un compte bloqué, désactivé, un utilisateur inconnu et un mauvais mot de passe renvoient la même réponse `401 INVALID_CREDENTIALS`. Un hachage factice est calculé pour un utilisateur inconnu afin d'égaliser les temps de réponse. Pendant le blocage (15 minutes), le bon mot de passe est refusé ; les échecs ne prolongent pas le blocage.
- Limites : le blocage et le motif sont visibles dans le journal d'audit (`ACCOUNT_LOCKED`), pas dans la réponse HTTP. La limite de débit (10 requêtes par minute et par IP) est en mémoire : elle est réinitialisée au redémarrage et ne couvre pas plusieurs processus.

## D-017 — Access token sans état

- Décision : l'access token (JWT HS256, 15 minutes) est vérifié par signature et expiration, sans lecture en base à chaque requête. Le rôle est celui du jeton.
- Limites : un changement de rôle ou une désactivation ne s'applique aux requêtes en cours qu'à l'expiration du jeton (15 minutes au plus). La désactivation, le changement de mot de passe et la suppression révoquent immédiatement tous les refresh tokens, donc la session ne peut plus être prolongée.

## D-018 — Refresh token : rotation, famille et inactivité

- Décision : jeton opaque de 32 octets aléatoires, stocké sous forme d'empreinte HMAC-SHA256 (clé `JWT_REFRESH_SECRET`). Chaque usage fait tourner le jeton (même famille). Rejouer un jeton déjà tourné ou révoqué révoque toute la famille. Une session inactive plus de 30 minutes entre deux refresh (ou expirée) est refusée et sa famille révoquée.
- Conséquences : `lastUsedAt` n'est pas utilisé, l'inactivité se mesure depuis la création du dernier jeton émis.

## D-019 — Architecture des routes et limite de 5 fonctions

- Contexte : une propriété fléchée (`handler: async () => ...`) compte comme une fonction (`REGLES.md` §0.7).
- Décision : une route par fonction avec schémas en constantes de module, au plus deux routes par fichier, agrégateurs séparés ; dépôts Prisma découpés par module dans des sous-dossiers de `infrastructure/database/`.
- Conséquences : `@typescript-eslint/require-await` est désactivée pour `apps/api/src/presentation/**` uniquement (hooks et plugins Fastify asynchrones sans `await`) ; configuration ESLint, aucun `eslint-disable`.

## D-020 — Secrets et mots de passe dans les tests

- Décision : les secrets JWT et le mot de passe de test sont générés aléatoirement à chaque exécution (`randomBytes`), jamais écrits dans un fichier versionné (`REGLES.md` §5.5). Le débit de connexion est relevé à 1000 par minute dans les tests, sauf le test de limitation.

## D-021 — Erreurs de contrainte unique en concurrence

- Limite : la création d'utilisateur vérifie l'e-mail puis insère ; en cas de course, l'index unique `users_email_lower_key` refuse le doublon et l'erreur est convertie en `409`. Le cas concurrent n'est pas couvert par un test dédié.

## D-022 — Découpage de `packages/shared` en sous-dossiers

- Contexte : la limite de 10 fichiers par dossier est atteinte dès la phase 3.
- Décision : sous-dossiers `access`, `common`, `identity`, `catalog`, `locations`, `money`, tous réexportés par `src/index.ts`. Les imports externes restent `@stock/shared`.
- Conséquences : un nouveau module métier ajoute un sous-dossier, pas des fichiers à la racine.

## D-023 — CRUD générique (entités simples)

- Contexte : unités, produits, tiers, entrepôts et emplacements suivent le même cycle (lire, lister, créer, modifier, archiver, auditer).
- Décision : `EntityStore` (port du domaine), `createEntityUseCases` configuré par `EntityConfig` (crochets `beforeCreate`, `beforeUpdate`, `beforeArchive`) et `registerCrudRoutes` configuré par `CrudSpec`. Les règles propres à chaque entité vivent dans des fichiers `*-guards.ts`. Le corps et la requête sont revalidés par `schema.parse` dans les routes génériques : le typage de `fastify-type-provider-zod` ne s'applique pas à des schémas passés en paramètre générique.
- Conséquences : un double `parse` (coût négligeable) ; ajouter une entité simple = une config, un store, une spec.

## D-024 — Règles d'archivage et de références

- Décision : un produit en stock ou composant d'un kit actif, un emplacement avec sous-emplacements actifs ou du stock, un entrepôt avec emplacements actifs, une unité utilisée : archivage refusé `409`. Référencer une entité archivée ou inconnue dans une création : `422`. Lecture d'une entité archivée : `404`.
- Conséquences : conforme à `README.md` §B.

## D-025 — Paramètres, devises et taux

- Décision : trois clés de paramètres (`valuation.method`, `vat.rates`, `currency.reference`). `currency.reference` est immuable (`422`). `valuation.method` est verrouillée dès le premier mouvement (`409`). La devise de référence a un taux implicite de 1 (aucune ligne en base, création d'un taux refusée `422`). Deux taux de même date d'effet pour une devise : `409`. Le taux en vigueur à une date est le plus récent dont la date d'effet est antérieure ou égale.
- Limites : la verrouillage de la méthode est vérifié par comptage des mouvements dans la même transaction ; le cas concurrent avec un premier mouvement sera couvert en phase 4.

## D-026 — Profondeur de nomenclature

- Décision : un kit a au plus 5 niveaux de composants sous lui (le kit est au niveau 0). Un sixième niveau est refusé `422`. Un composant ne peut être ajouté qu'à un produit marqué kit. Auto-référence, doublon et cycle : `422`.

## D-027 — Authentification avant validation

- Contexte : Fastify exécute la validation du corps avant les hooks `preHandler`, donc un corps invalide sans jeton reçoit `400` et non `401`.
- Décision : conservé tel quel (cohérent avec la phase 2) ; la réponse `400` ne révèle aucune donnée. Les tests d'absence de jeton envoient donc un corps valide.
- Limites : à réexaminer en phase 13 (passage des gardes en `preValidation`).

## D-028 — Volumétrie

- Décision : `pnpm db:seed:volume` insère 50 000 produits et 200 000 mouvements `IN` (références `VOL-xxxxxx` et `VOLUME-n`) par SQL `generate_series`, plus les niveaux de stock correspondants, de façon idempotente. Il exige `pnpm db:seed` au préalable.
- Limites : le tri par désignation n'a pas d'index B-tree ; la liste profonde triée par désignation est la plus lente (voir `docs/PROGRESSION.md`).

## D-029 — Moteur de mouvements : lot, verrous, valorisation

- Décision : chaque opération construit un lot (`MovementBatch`) exécuté par `executeBatch` dans une seule transaction Prisma : contrôle de période, verrous, application ligne par ligne (niveau de stock, valorisation, mouvement, audit). Verrous : `stock_levels` (ligne créée au besoin par `INSERT ... ON CONFLICT DO NOTHING`, puis `SELECT ... FOR UPDATE`) dans l'ordre trié `(productId, locationId)`, puis `product_valuations` dans l'ordre trié des produits. Tous les verrous sont pris avant toute écriture.
- Limites : le verrou de valorisation est par produit, il sérialise donc déjà toutes les écritures d'un même produit ; le verrou de niveau reste pris (exigence du cahier des charges) et le test de concurrence échoue dès que les deux sont retirés (vérifié par mutation).

## D-030 — Valorisation PUMP et FIFO (Strategy)

- Décision : `ProductValuation` (quantité, valeur) est tenue à jour pour les deux méthodes. PUMP : coût moyen = valeur / quantité ; la dernière sortie vide exactement la valeur (aucun résidu d'arrondi). FIFO : une couche de coût par entrée ; une sortie consomme les couches les plus anciennes. Les valeurs sont arrondies à 4 décimales. Les calculs utilisent `ExactDecimal` (précision 50) ; la méthode est lue dans `settings` (`PUMP` par défaut).
- Transferts : valorisés au coût courant (aperçu sans consommer de couche) ; les deux jambes portent la même valeur ; la valorisation globale ne change pas.
- Retour client sans coût : coût moyen courant. Coût saisi par conditionnement : divisé par le facteur.

## D-031 — Devises, dates et périodes dans les mouvements

- Décision : coût saisi dans la devise du fournisseur, converti au taux en vigueur à la date du mouvement ; le taux et la devise sont enregistrés. Sans taux : `422`. Sorties et transferts : devise de référence, taux 1. Date future de plus de 5 minutes : `422`. Période clôturée (année / mois UTC de `occurredAt`) : `409 PERIOD_CLOSED`. La gestion des clôtures vient en phase 5 ; seule la lecture du statut est en place.

## D-032 — Codes d'erreur métier du stock

- Décision : `STOCK_INSUFFICIENT` et `PERIOD_CLOSED` (HTTP 409) ajoutés aux codes d'erreur ; `InvalidRequestError` (400) pour les règles non exprimables en schéma (source = destination).

## D-033 — Seuils et alertes

- Décision : la création et la résolution des alertes de seuil, avec diffusion SSE, sont traitées en phase 7 ; la phase 4 n'écrit aucune alerte.

## D-034 — Clôtures mensuelles

- Décision : une période est clôturée par `POST /periods/close` (ADMIN). Seul un mois terminé (strictement antérieur au mois courant UTC) peut l'être (`422`). La clôture doit suivre immédiatement la dernière période clôturée (`409` sinon, y compris pour une période déjà clôturée). Première clôture : refusée (`409`) si des mouvements existent dans des mois antérieurs. La clôture annuelle clôture tous les mois restants de l'année (l'année doit être terminée) ; pas de réouverture en V1.
- Concurrence : un verrou consultatif PostgreSQL `pg_advisory_xact_lock_shared` est pris par chaque lot de mouvements avant la lecture du statut, et un verrou exclusif par chaque clôture ; une clôture attend donc les mouvements en cours et bloque les suivants. Ce comportement est implémenté mais n'a pas de test de concurrence dédié.
- Limite : `$queryRaw` ne sait pas désérialiser le type `void` des fonctions de verrou ; `$executeRaw` est utilisé.

## D-035 — Inventaires

- Décision : `DRAFT` → `COUNTING` (le démarrage fige le stock théorique de tous les bacs du périmètre : entrepôt entier, ou sous-arbre d'un emplacement, en une seule instruction SQL) → `VALIDATED`. Un produit absent du stock théorique peut être compté dans le périmètre (théorique 0). Lignes non comptées : ignorées à la validation (aucun ajustement). L'écart (compté − théorique figé) est appliqué au stock courant par des mouvements `ADJUSTMENT_IN` (au coût moyen courant) ou `ADJUSTMENT_OUT`, dans un lot unique qui passe par le même contrôle de période, les mêmes verrous et le même audit que les autres mouvements. Un écart qui rend le stock négatif ou une période clôturée annule toute la validation (`409`), la session reste en comptage.
- Concurrence : la session est verrouillée (`FOR UPDATE`) pendant les transitions ; deux validations simultanées donnent une réussite et un `409`.
- Limite : la validation se fait dans une transaction de 10 secondes maximum ; un inventaire de plusieurs milliers de lignes écartées pourrait la dépasser (non mesuré).
- Numéro d'inventaire : `INV-<année>-<8 caractères d'un UUID>`.

## D-036 — Bons de commande et réceptions

- Décision : numéro `PO-<année>-<8 caractères d'un UUID>`. Création (`PURCHASE_WRITE`) : fournisseur actif de type `SUPPLIER` (`422` sinon), devise active (par défaut la devise de référence), produits actifs sans doublon (`400`). Modification (lignes, date attendue) réservée au brouillon (`409`). Transitions : `DRAFT` → `ORDERED` / `CANCELLED`, `ORDERED` → `PARTIAL` / `RECEIVED` / `CANCELLED`, `PARTIAL` → `PARTIAL` / `RECEIVED` ; l'annulation est donc impossible dès qu'une réception existe (`409`).
- Réception (`PURCHASE_RECEIVE`, ouverte au magasinier) : le bon est verrouillé (`FOR UPDATE`), chaque ligne reçue crée un mouvement `IN` lié à `purchaseOrderLineId` via le même lot (`executeBatch`) que les autres entrées (période, verrous, valorisation, audit). Le coût unitaire de la ligne est converti au taux de la devise du bon à la date du mouvement. Quantité cumulée supérieure à la commande : `422`. Réception d'un brouillon, annulé ou déjà reçu : `409`.
- Limites : la modification d'un brouillon remplace toutes les lignes (pas d'historique de lignes) ; la concurrence de deux réceptions est testée (10 réceptions de 1 sur un bon de 5 : 5 réussies).

## D-037 — Alertes de seuil et flux SSE

- Décision : le seuil effectif d'un couple produit / emplacement est `stock_levels.min_threshold` s'il est renseigné, sinon `products.min_stock`. Une alerte s'ouvre quand la quantité devient strictement inférieure à un seuil strictement positif, et se résout dès que la quantité atteint le seuil. L'évaluation est faite dans `executeBatch` (donc pour tous les mouvements, inventaires et réceptions compris), dans la transaction du mouvement, sur les couples touchés triés ; l'index unique partiel garantit une seule alerte `OPEN` par couple.
- SSE : les événements `ALERT_OPENED` / `ALERT_RESOLVED` sont accumulés pendant la transaction et diffusés par un `EventHub` en mémoire uniquement après validation (rien n'est diffusé si la transaction échoue). `GET /api/v1/events` exige `Authorization: Bearer` et `CATALOG_READ`, envoie un commentaire `: heartbeat` toutes les `SSE_HEARTBEAT_MILLISECONDS` (15 s par défaut) et ferme tous les flux à l'arrêt de l'application. `GET /api/v1/alerts` liste les alertes (filtres `status`, `productId`).
- Limites : le hub est en mémoire (un seul processus) ; un client déconnecté ne rattrape pas les événements manqués, il relit `/alerts`. Le seuil par emplacement n'a pas encore de route d'écriture (colonne alimentée en base uniquement).
- Reorganisation : les compositions par module sont dans `composition/modules/` (limite de 10 fichiers par dossier).

## D-038 — Documents PDF / Excel et étiquettes

- Décision : les bons sont construits comme des tableaux neutres (`DocumentTable`) par des fonctions pures du domaine, puis rendus par `pdfkit` (PDF), `exceljs` (Excel) ou `bwip-js` (PNG Code 128 / QR) dans `infrastructure/documents/`. Routes : `GET /documents/receipt-notes/:groupReference` et `/documents/delivery-notes/:groupReference` (`EXPORT_DOCUMENTS`, tous les rôles dont le magasinier), `/documents/inventory-reports/:id` et `/documents/valuation` (`EXPORT_REPORTS`, interdits au magasinier), `/labels/products/:id` et `/labels/locations/:id` (`EXPORT_DOCUMENTS`, `?type=CODE128|QR`). Format `?format=pdf|xlsx` (pdf par défaut, `400` sinon). Un bon est identifié par la référence de groupe renvoyée par l'opération (`IN` pour la réception, `OUT` pour la livraison) ; aucune ligne : `404`.
- Sécurité : toute cellule Excel commençant par `=`, `+`, `-`, `@`, tabulation ou retour chariot est préfixée par une apostrophe, sauf un nombre décimal simple (sinon les écarts négatifs seraient altérés). Réponses en `attachment`, `Cache-Control: no-store`.
- Limites : le PDF est un tableau simple (pas de logo ni de mise en page avancée, pas de répétition d'en-tête sur les pages suivantes) ; le texte du PDF n'est pas compressé (`compress: false`) pour rester relisible ; l'étiquette d'emplacement encode `<code entrepôt>-<code emplacement>` ; les rapports portent sur l'état courant (pas de valorisation à une date passée). Le scan douchette et caméra relèvent du frontend (phase 10). Dépendances ajoutées : `pdfkit`, `exceljs`, `bwip-js` (prévues au cahier des charges) et, pour les tests seulement, `pdfjs-dist`.

## D-039 — Fondations frontend

- Charte : les skills de design (`ui-ux-pro-max`, `impeccable`, `frontend-design`, `apple-design`) ont été chargés ; la charte de `README.md` §E l'emporte (palette, Inter et JetBrains Mono, sobriété). Retenu des skills : interlettrage serré des titres, `prefers-reduced-motion`, cibles tactiles de 44 px, états de focus visibles, matière translucide légère de la barre supérieure.
- Pile : Vite 8, React 19, Tailwind 4 (`@tailwindcss/vite`), shadcn/ui ajouté par la CLI officielle (`button`, `input`, `label`, `card`, `dialog`, `dropdown-menu`, `command`, `sonner`, `tooltip`, `separator`), `next-themes` retiré (le thème est géré par `ThemeProvider`, persisté dans `localStorage`). `components/ui/` est généré et exclu des limites (D déjà prévue en `REGLES.md` §0.8) ; seul `sonner.tsx` a été adapté (thème maison).
- Contraste : voir `docs/DESIGN.md` (statuts en texte plus foncé, anneau de focus `#0891b2` en clair, texte sombre sur `primary` en sombre) ; vérifié par test sur les deux thèmes.
- Session : access token en mémoire seulement (`token-store.ts`), jamais dans `localStorage`, `sessionStorage` ni URL (vérifié : seule la clé `stock.theme` est écrite) ; restauration au chargement par `POST /auth/refresh` (cookie `HttpOnly`) ; sur `401` hors `/auth/`, un seul renouvellement partagé puis rejeu de la requête ; échec : jeton effacé, retour à la connexion. Le frontend ne décide d'aucune sécurité : les entrées de menu sont filtrées par la matrice de `@stock/shared` pour l'affichage uniquement.
- Développement et mode utilisateur : Vite sur `http://localhost:5173` avec proxy `/api` vers `127.0.0.1:3000` (ouvrir `localhost`, pas `127.0.0.1`, pour que l'en-tête `Origin` corresponde à `WEB_ORIGIN`) ; `pnpm start` construit `apps/web` puis Fastify sert `apps/web/dist` (`@fastify/static`, repli sur `index.html` hors `/api/`) sur `http://localhost:3000`. Scripts racine ajoutés : `dev`, `build`, `start`.
- Tests : projet Vitest `web` en `happy-dom` (`jsdom` 26 et 31 échouent sous Node 23.6 à cause d'`undici` 8) avec Testing Library ; configuration dans `apps/web/vitest.config.ts`.
- Limites : le client est testé avec un `fetch` simulé (aucun test automatisé navigateur contre l'API réelle) ; la connexion réelle a été prouvée par `curl` (login puis refresh avec cookie, `200`) et le rendu par capture Firefox ; Chromium (snap) refuse toute navigation dans cet environnement (`ERR_ACCESS_DENIED`), donc le parcours cliqué complet (connexion, tableau de bord, déconnexion) n'a pas été exécuté dans un navigateur. Le bundle fait 614 Ko (194 Ko compressé) car il embarque les schémas Zod partagés ; le découpage est reporté à la phase 13.

## D-040 — Écrans métier I

- Décision : tableaux simples (`DataTable` générique, pagination et recherche côté serveur) plutôt que TanStack Table, pour rester sous les limites de taille ; la recherche `Ctrl+K` interroge `/products?q=` et `/locations?q=` (200 ms d'anti-rebond, deux caractères minimum), `cmdk` ne filtre plus côté client (`shouldFilter={false}` dans `components/ui/command.tsx`, fichier shadcn adapté). `GET /dashboard` calcule la valeur à partir de `product_valuations` ; elle est `null` sans la permission `REPORT_READ`. Le flux SSE est ouvert une fois la session établie, avec l'en-tête `Authorization`, et invalide les requêtes `alerts` et `dashboard` ; un toast signale l'ouverture d'une alerte.
- Douchette : un détecteur pur (`wedge-detector`) reconnaît une suite de touches espacées de moins de 50 ms terminée par Entrée (4 caractères minimum) hors champ de saisie ; le code reconnu alimente le filtre du sélecteur de produit, sans sélection automatique.
- Limites : pas de scan caméra (`BarcodeDetector` / `@zxing/browser`) ; pas de fiche produit, d'arborescence d'emplacements, de transfert ni de retour dans l'interface (prévus avec les écrans suivants) ; le flux SSE ne se reconnecte pas avec un jeton renouvelé (la reconnexion automatique de la bibliothèque réutilise l'ancien jeton) ; tableau de bord sans « derniers mouvements » ; le parcours cliqué n'a pas été exécuté dans un navigateur.

## D-041 — Écrans métier II

- Décision : les écrans de liste sont décrits par une configuration (`ResourceConfig` : chemin, schéma, colonnes `field` + nature + libellés) plutôt que par des fonctions de rendu, car chaque fonction fléchée compte dans la limite de 5 par fichier. Le contrôle d'accès de l'interface (menu, `RequirePermission`) n'est qu'un affichage ; l'API reste seule autorité (`403`). Un accès direct sans permission affiche la page introuvable. L'export de valorisation passe par `fetch` authentifié puis un lien `blob:` (le jeton n'est jamais placé dans une URL). La clôture exige une fenêtre de confirmation.
- Limites : inventaires, achats, tiers, utilisateurs et paramètres sont en lecture seule dans l'interface (création, comptage, validation, réception, modification de paramètre, taux de change et gestion des utilisateurs restent disponibles par l'API, non câblés) ; pas de page de détail ni de filtre autre que la recherche des tiers ; pas de clôture annuelle dans l'interface ; l'export des rapports d'inventaire n'a pas de bouton.

## D-042 — Import du catalogue

- Décision : corps binaire `application/octet-stream` et nom de fichier en paramètre `filename` plutôt que `multipart/form-data` (aucune dépendance supplémentaire, un seul fichier par requête) ; le parseur de contenu est limité au plugin de la route, avec `bodyLimit` de 20 Mo. L'authentification et la permission s'exécutent dans `onRequest`, avant la lecture du corps. Le type réel est vérifié par la signature zip (`PK\x03\x04`) pour `.xlsx` et par l'absence d'octet NUL et un UTF-8 strict pour `.csv`. Colonnes : `sku`, `name`, `unit` obligatoires ; `barcode`, `minStock`, `vatRate` facultatives (TVA en fraction, `0.18`) ; la colonne `unit` désigne le code d'une unité active (insensible à la casse). Tout est refusé en bloc : jusqu'à 100 erreurs `{row, column, message}` en `details` (`422`), SKU existant sans tenir compte de la casse `409`.
- Formules : toute cellule texte commençant par `=`, `+`, `-`, `@`, tabulation ou retour chariot fait refuser le fichier (refus plutôt que neutralisation, conformément à la définition de « terminé » de la phase) ; une désignation légitime commençant par `-` doit donc être reformulée. Les cellules Excel de type formule sont lues comme `=<formule>` donc refusées. Insertion par `INSERT ... SELECT FROM unnest(...)` par lots de 5 000 (`createMany` dépassait les 10 s de la transaction pour 50 000 lignes) ; les identifiants sont des UUID v4 générés par PostgreSQL.
- Limites : le fichier est lu entièrement en mémoire (20 Mo au plus) ; seule la première feuille d'un classeur est lue ; pas de mise à jour des produits existants ni d'import des unités, kits ou stocks ; l'insertion contourne le client Prisma, donc `updated_at` est renseigné à la main ; un code-barres déjà utilisé est détecté par la contrainte unique (`409` sans détail de ligne) ; pas d'aperçu avant import.

## D-043 — Audit final

- Sécurité : les gardes d'authentification et de permission s'exécutent dans `onRequest` (avant l'analyse et la validation du corps) : sans jeton `401`, rôle insuffisant `403`, même avec un corps invalide (corrige la limite de D-027, test de régression `auth-before-validation`). `pnpm audit` signalait 4 vulnérabilités transitives (`unzipper`, `uuid`, `glob` via `exceljs`, `effect` via l'outil `prisma`) : corrigées par `pnpm.overrides` dans la même version majeure ; `pnpm audit` ne signale plus rien et les tests Excel et PDF restent verts.
- Sauvegarde : `pnpm db:backup` (`pg_dump -Fc` exécuté dans le conteneur, fichier en mode 600 dans `backups/`, ignoré par Git) et `pnpm db:restore <fichier> [base] [--yes]` (`pg_restore --clean --if-exists`, confirmation `oui`). Limites : la restauration remplace la base cible ; elle suppose le conteneur `stock-postgres`.
- Installation : `postinstall` génère le client Prisma (sans lui, `db:seed` et `pnpm start` échouaient sur un clone vierge ; Prisma 7 ne génère plus le client pendant `migrate dev`).
- Interface : pages chargées à la demande (`lazyPage`), lien d'évitement, icônes décoratives masquées, `theme-color`, `touch-action: manipulation`, champs de recherche sans autocomplétion. Limites : le bundle principal reste d'environ 665 Ko (schémas Zod partagés, React Query, Radix) ; l'état des filtres et de la pagination n'est pas dans l'URL ; pas d'avertissement avant de quitter un formulaire modifié ; titre de l'onglet identique sur toutes les pages.

## D-044 — Tests de parcours et formulaires d'action

- Playwright (Chromium) est une dépendance de développement ; `pnpm test:e2e` réinitialise `stock_test` (`scripts/e2e-prepare.ts`, trigger d'audit désactivé le temps du nettoyage), construit le frontend et lance l'API réelle sur le port 3200. Les tests ne sont pas dans `pnpm verify` (navigateur et Docker requis).
- Les formulaires d'action sont décrits par `ActionSpec` (chemin, champs, correspondance du corps, permission) et rendus par un seul composant ; les listes déroulantes interrogent l'API (`searchable: false` quand la liste n'accepte pas `q`). Le formulaire n'impose aucune règle : l'API valide et son message est affiché.
- Limites : pas de validation côté client avant envoi ; une ligne par bon de commande, par comptage et par réception ; les listes déroulantes affichent 20 résultats ; l'écran Alertes affiche encore l'identifiant du produit.

