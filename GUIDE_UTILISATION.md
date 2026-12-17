# Guide d’utilisation — Gestion de stock locale

Application de gestion de stock qui fonctionne uniquement sur votre ordinateur. Aucune donnée ne quitte la machine.

## 1. Prérequis

| Outil | Version | Vérification |
| :--- | :--- | :--- |
| Node.js | 22 ou plus | `node --version` |
| pnpm | 10 | `pnpm --version` |
| Docker (avec Compose) | récent | `docker --version` puis `docker compose version` |
| Navigateur | Firefox, Chrome ou équivalent récent | — |

Si `pnpm` est introuvable : `npm install -g pnpm@10`.

## 2. Installation (une seule fois)

Dans le dossier du projet :

```bash
pnpm install
pnpm env:init
pnpm db:up
pnpm db:migrate
pnpm db:seed
```

- `pnpm env:init` crée le fichier `.env` avec des mots de passe et des secrets aléatoires. Ce fichier est privé : ne le partagez pas.
- `pnpm db:up` démarre PostgreSQL dans Docker, joignable uniquement depuis votre machine.
- `pnpm db:seed` crée les comptes de démonstration et quelques données (unités, entrepôt, produits, tiers).

## 3. Démarrage et arrêt

```bash
pnpm db:up
pnpm start
```

Ouvrez ensuite **http://localhost:3000**. Pour arrêter : `Ctrl+C` dans le terminal de `pnpm start`, puis `pnpm db:down` pour éteindre la base (les données sont conservées).

## 4. Connexion et comptes de démonstration

Le mot de passe de tous les comptes est la valeur `SEED_DEFAULT_PASSWORD` du fichier `.env`.

| Rôle | Adresse e-mail | Ce que le rôle permet |
| :--- | :--- | :--- |
| Administrateur | `admin@stock.local` | Tout. |
| Gestionnaire de stock | `manager@stock.local` | Catalogue, mouvements, achats, rapports, import. Pas de paramètres, clôtures, utilisateurs ni audit. |
| Magasinier | `magasinier@stock.local` | Consulter, saisir des entrées et sorties, réceptionner, compter. |
| Auditeur | `auditeur@stock.local` | Lecture seule, valorisation et journal d’audit. |

Changez les mots de passe de démonstration avant tout usage réel. Le menu n’affiche que les écrans autorisés pour votre rôle ; le serveur refuse de toute façon une action interdite.

## 5. Les écrans

| Écran | Contenu |
| :--- | :--- |
| Tableau de bord | Valeur du stock (rôles autorisés), alertes ouvertes, produits en rupture. |
| Produits | Liste paginée ; recherche par SKU, désignation ou code-barres. |
| Emplacements | Liste paginée ; recherche par code ou nom. |
| Mouvements | Entrée et sortie, puis transfert, retour fournisseur, retour client et sortie de kit. |
| Inventaires | Liste, et formulaires sous la liste : créer, démarrer le comptage, saisir un comptage, valider. |
| Achats | Liste, et formulaires : créer un bon de commande, passer la commande, annuler, réceptionner une ligne. |
| Tiers | Liste, et formulaire de création. |
| Valorisation | Export de l’état de valorisation en PDF ou Excel. |
| Alertes | Alertes de seuil ouvertes. La cloche en haut affiche leur nombre en temps réel. |
| Périodes | Périodes clôturées ; l’administrateur peut clôturer un mois. |
| Journal d’audit | Historique des opérations (administrateur et auditeur). |
| Utilisateurs | Liste des comptes, création d’un compte et changement de rôle (administrateur). |
| Paramètres | Réglages et devises en lecture, saisie d’un taux de change. |
| Import | Import du catalogue produits (administrateur et gestionnaire). |

## 6. Navigation, recherche, mode sombre, scan

- **Recherche `Ctrl+K`** (ou `⌘+K`) : tapez au moins deux caractères pour chercher des produits (SKU, nom, code-barres) et des emplacements. `Échap` ferme la fenêtre.
- **Mode sombre** : bouton lune ou soleil en haut à droite ; le choix est mémorisé.
- **Scan** : sur l’écran Mouvements, scannez un code-barres avec une douchette USB (hors d’un champ de saisie) : le code est placé dans le filtre du produit. Le scan par caméra n’est pas disponible.

## 7. Exemples

**Réceptionner du stock** : Mouvements, onglet Entrée. Filtrez puis choisissez le produit et l’emplacement, saisissez la quantité et le coût unitaire, puis Enregistrer. Une confirmation apparaît.

**Sortir du stock** : onglet Sortie, mêmes champs sans coût. Une sortie supérieure au stock est refusée avec un message. Si le stock passe sous le seuil, une alerte s’ouvre et la cloche s’incrémente.

**Exporter la valorisation** : Valorisation, puis Exporter en PDF ou en Excel.

**Clôturer un mois** (administrateur) : Périodes, saisissez l’année et le mois, puis confirmez. La clôture est définitive : plus aucun mouvement n’est possible dans ce mois. Les mois se clôturent dans l’ordre et seul un mois terminé peut l’être.

**Importer le catalogue** : Import, choisissez un fichier `.csv` (UTF-8) ou `.xlsx` de 20 Mo au plus et 100 000 lignes au plus. Colonnes : `sku`, `name`, `unit` (code d’une unité existante, par exemple `PCE`) obligatoires ; `barcode`, `minStock`, `vatRate` (fraction : `0.18` pour 18 %) facultatives. Le fichier est accepté en entier ou refusé en entier ; chaque erreur indique la ligne et la colonne. Une cellule de texte commençant par `=`, `+`, `-`, `@` est refusée (protection contre les formules piégées).

La modification des réglages, des devises, des produits et des emplacements, l’archivage, la désactivation d’un compte et la clôture annuelle ne sont pas encore dans l’interface : ils passent par l’API documentée sur **http://localhost:3000/api/docs**.

## 8. Utilisateurs, rôles et paramètres

La liste des comptes, la création d’un compte et le changement de rôle sont dans Utilisateurs. La désactivation d’un compte passe par l’API (`/api/docs`, groupe « users »). Un compte est bloqué 15 minutes après 5 échecs de connexion consécutifs.

## 9. Problèmes courants

| Symptôme | Cause et solution |
| :--- | :--- |
| `pnpm db:up` échoue ou la page ne charge pas | Docker n’est pas démarré : lancez Docker puis `pnpm db:up`. |
| Port 3000 ou 5432 déjà utilisé | Fermez le programme qui l’occupe, ou changez `API_PORT` / `POSTGRES_PORT` dans `.env`. |
| « Session expirée » | Après 30 minutes d’inactivité, reconnectez-vous. |
| Compte bloqué | Attendez 15 minutes ; l’administrateur voit l’événement dans le journal d’audit. |
| Message « Le serveur est injoignable » | `pnpm start` n’est pas lancé ou s’est arrêté. |
| Import refusé | Lisez la liste des lignes en erreur, corrigez le fichier et recommencez. |

## 10. Sauvegarde et restauration

```bash
pnpm db:backup
pnpm db:restore backups/stock-AAAAMMJJTHHMMSSZ.dump
```

- La sauvegarde crée un fichier dans `backups/` (copiez-le sur un autre support).
- La restauration **remplace** le contenu de la base `stock` par celui du fichier ; elle demande de taper `oui` pour confirmer. Pour tester une sauvegarde sans toucher à vos données, restaurez vers une autre base : `pnpm db:restore backups/fichier.dump base_de_test`.
