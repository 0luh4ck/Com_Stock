# Système de design

Dérivé de `README.md` §E. La charte du projet l'emporte sur les recommandations des skills de design (D-039).

## Identité

Corporate bleu marine et blanc, esprit Linear / Apple : grands espaces, hiérarchie par la typographie et l'espacement, bordures fines de 1 px, aucune ombre lourde, aucun dégradé, aucun emoji. Clair par défaut, sombre par bascule persistée dans `localStorage` (préférence d'affichage uniquement).

## Jetons

Source unique : `apps/web/src/styles/tokens.css` (seul fichier contenant des codes hexadécimaux). Les noms suivent shadcn/ui ; Tailwind les expose par `@theme inline` dans `globals.css`. Aucun composant n'utilise de couleur en dur.

| Jeton | Clair | Sombre | Usage |
| :--- | :--- | :--- | :--- |
| `background` | `#f8fafc` | `#020617` | Fond de l'application |
| `card`, `popover` | `#ffffff` | `#0f172a` | Cartes, tableaux, modales, barre latérale |
| `primary` | `#1e3a8a` | `#3b82f6` | Actions principales, état actif |
| `primary-foreground` | `#ffffff` | `#020617` | Texte sur `primary` |
| `accent` | `#06b6d4` | `#22d3ee` | Indicateurs, graphiques |
| `ring` | `#0891b2` | `#22d3ee` | Anneau de focus |
| `foreground` | `#0f172a` | `#f8fafc` | Texte principal |
| `muted-foreground` | `#475569` | `#94a3b8` | Libellés, aides |
| `border` | `#e2e8f0` | `#1e293b` | Séparateurs 1 px |
| `success` / `warning` / `danger` | `#10b981` / `#f59e0b` / `#ef4444` | `#34d399` / `#fbbf24` / `#f87171` | Pastilles et icônes de statut |
| `success-text` / `warning-text` / `danger-text` | `#047857` / `#b45309` / `#b91c1c` | identiques aux pastilles | Texte de statut |
| `destructive` | `#b91c1c` | `#f87171` | Actions destructives |

### Écarts justifiés par le contraste (WCAG 2.2 AA)

- Les couleurs de statut d'origine (`#10b981`, `#f59e0b`, `#ef4444`) n'atteignent pas 4,5:1 en texte sur fond clair : elles restent réservées aux pastilles et icônes ; le texte utilise `*-text`.
- Le cyan `#06b6d4` n'atteint pas 3:1 sur fond clair : l'anneau de focus clair est `#0891b2` (le cyan d'origine reste utilisé en sombre et pour les indicateurs).
- En sombre, le texte sur `primary` (`#3b82f6`) est `#020617` : le blanc n'atteint pas 4,5:1 sur ce bleu.
- Ces seuils sont vérifiés par `apps/web/tests/lib/contrast.test.ts` (16 couples texte à 4,5:1, 3 couples de composants à 3:1, pour chaque thème).

## Typographie

Inter (interface) et JetBrains Mono (SKU, codes-barres, quantités, prix, dates de tableau, chiffres tabulaires alignés à droite), auto-hébergées par `@fontsource-variable`. Corps `text-sm` ; titres `text-xl` / `text-2xl` semibold à interlettrage serré (`-0,02em`). Formats `Intl` en `fr-FR`.

## Composants et états

- shadcn/ui ajouté par la CLI dans `src/components/ui/` (généré, exclu des limites), puis personnalisé par les jetons.
- Boutons : primaire bleu marine, secondaire contour fin, destructif discret avec confirmation. Cibles tactiles de 44 px sur mobile (`h-11`), 36 px sur bureau.
- Formulaires : libellé au-dessus, erreur en texte sous le champ reliée par `aria-describedby`, `aria-invalid`.
- Icônes : Lucide uniquement, `strokeWidth={1.75}`.
- Navigation : barre latérale à gauche (tiroir sous 768 px), barre supérieure minimale (bascule de thème, menu du profil). Les entrées sont filtrées selon la matrice RBAC de `@stock/shared` (affichage uniquement, l'API fait foi).
- Mouvement : transitions de 150 à 200 ms, neutralisées par `prefers-reduced-motion`.
- Focus : contour de 2 px `ring`, décalé de 2 px, sur tout élément focalisable.

## Hors périmètre de la phase 9

Palette `Ctrl+K`, cloche d'alertes, tableaux serveur, scan : phase 10.
