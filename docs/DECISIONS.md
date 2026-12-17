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
