# WORKFLOW — comprendre, reprendre et faire évoluer le mockup ALM

> Ce document est le seul document du dépôt rédigé en français ; le code, l'interface et les autres documents sont en anglais.

## But de ce document

Ce document raconte comment le mockup du tableau de bord ALM a été construit, phase par phase, et comment continuer à le faire évoluer sans casser la méthode. Il s'adresse à l'ami qui reçoit le projet : tu peux le lire en entier une première fois, puis le reprendre par phase quand tu en as besoin.

**Comment le lire.**

- Tu veux comprendre **pourquoi** le projet est comme il est : lis la vue d'ensemble, puis la Phase 0 et les ADR (`docs/adr/`).
- Tu veux **lancer, modifier ou ajouter un écran** : lis la Phase 1 et la Phase 2.
- Tu veux savoir **comment le travail est relu et amélioré** : lis les Phases 3 et 4.
- Tu veux **brancher ton backend** : lis la Phase 5, puis `docs/HANDOFF.md` et `docs/SCREENS.md`.
- Les définitions complètes des termes sont dans `GLOSSARY.md` ; ce document renvoie vers ce glossaire au lieu de tout redéfinir.

Chaque phase se termine par un livrable vérifiable. Les commandes sont données telles qu'elles doivent être exécutées.

## Vue d'ensemble

| Phase                          | Objectif                                                                    | Livrable                                                                                                                                 | Statut                                                                                                            |
| ------------------------------ | --------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| **0 — Cadrage**                | Comprendre les captures, trancher les décisions, corriger les idées fausses | `GLOSSARY.md`, ADR 0001 à 0006, ce document                                                                                              | Terminé                                                                                                           |
| **1 — Socle technique**        | Poser l'application, les outils et le thème                                 | Next.js 16 + Bun, shadcn sur UI SDK, pzz et Vite+, blocs Panelo gratuits, tokens ALM, vérifications vertes                               | Terminé (détails dans `README.md`, `AGENTS.md`, `package.json`)                                                   |
| **2 — Écrans & composants**    | Construire les routes et les écrans à partir de blocs existants             | 20 routes statiques + `/items/[key]` (26 pages d'items) + 404, store en mémoire, `docs/SCREENS.md`, `docs/HANDOFF.md`                    | Terminé                                                                                                           |
| **3 — Revue better-interface** | Relire l'interface avec un œil neuf et des règles précises                  | Un rapport unique classé HIGH / MEDIUM / LOW (18 constats), corrections appliquées, ADR 0008                                             | Terminé (rapport `docs/reviews/2026-12-27-phase-3-better-interface.md`, corrections appliquées)                   |
| **4 — Itération**              | Corriger les cas limites, reviewer le code, améliorer l'environnement       | Passes ciblées (break-ui, mobile-native, interrupt-ui), revue `code-review` (Standards + Spec), rétro et CI `check`, rapport et ADR 0009 | Terminé — passes ciblées (break-ui, mobile-native, interrupt-ui), code-review Standards + Spec, rétro, CI `check` |
| **5 — Transmission à ton ami** | Rendre le projet reprenable sans son auteur                                 | `docs/HANDOFF.md`, `docs/SCREENS.md`, ce document                                                                                        | Terminé (fusionné dans `master` le 27 décembre 2026, prêt à remettre)                                             |

## Phase 0 — Cadrage

Le cadrage n'est pas un préambule jetable : c'est une phase documentée comme les autres, avec ses entrées, ses décisions et ses livrables.

### Le point de départ

Le projet part de deux captures de l'interface ALM actuelle, rangées dans `docs/reference/` :

- `project-home.jpg` : la barre du haut (logo ALM, « Go to… », « Administration », « + New project », avatar), la sidebar navy (Project home, Specification, Documents, Charts, Board, Backlog and sprints, Requirements, Acceptance tests, Impact and sign-offs, Releases, GitLab, Activity log, Access, Wiki, puis la carte de workspace « Atlas » et le lien « Documentation »), et la page d'accueil du projet Mistral : quatre cartes de statistiques (Requirements 3, Tasks 0, Defects 0, Test cases 2), « Recent activity », la carte « Project team · 1 » et son bouton « Board ».
- `create-item.jpg` : le formulaire de création d'un item (Key `TA-15A`, Title `je test le track`, Content `je suis un tracking`, Reason for the change `je suis le tracker de test`, boutons Save et Cancel) et la carte « First revision » à droite.

**Diagnostic.** L'identité visuelle est bonne et reconnaissable : sidebar navy, accent bleu unique, canevas gris froid, cartes blanches, couleurs par type d'item. L'exécution est rugueuse : densité et espacements incohérents, hiérarchie typographique faible, composants qui semblent copiés les uns des autres. La décision qui en découle : **garder la direction visuelle, refaire l'exécution**, pas repartir d'une feuille blanche.

### Les huit questions posées et les réponses retenues

| #   | Question                                  | Réponse retenue                                                                                                                                                                                                                                                                                   |
| --- | ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Quel socle de composants ?                | Panelo UI en **gratuit uniquement** (pas de Pro), complété par shadcn/ui et quelques bibliothèques gratuites choisies dans la liste de liens pzz-link (Cilo, Bklit UI, `@outpacelabs/avatars`).                                                                                                   |
| 2   | Combien de routes ?                       | Le **maximum de routes** couvertes par la sidebar et la barre du haut des captures. Les routes secondaires peuvent rester légères : le but est de poser la base que tu continueras.                                                                                                               |
| 3   | Jusqu'où le fonctionnel ?                 | **Fonctionnel au niveau de l'interface seulement** : aucun backend, aucun appel réseau, aucune route API. Les données sont un seed typé qui se comporte comme en production.                                                                                                                      |
| 4   | Quelle direction visuelle ?               | On **garde la direction ALM** (sidebar navy, accent bleu, canevas gris froid, cartes blanches, couleurs de statut). **Clair par défaut**, avec un interrupteur sombre.                                                                                                                            |
| 5   | Dans quelle langue ?                      | **Tout en anglais**, sauf `docs/WORKFLOW.md`, rédigé en français.                                                                                                                                                                                                                                 |
| 6   | Quelle stack et quel runtime ?            | **Next.js, React, Tailwind, shadcn et Panelo en versions récentes**, **Bun** comme runtime (`bun run dev`), **en local uniquement**.                                                                                                                                                              |
| 7   | Quelle référence de performance React ?   | Le clone local de la skill **react-best-practices** de Vercel dans `.agents/skills/react-best-practices`, et on travaille avec.                                                                                                                                                                   |
| 8   | Comment structurer les routes et l'état ? | **Routes plates au premier niveau** (pas de segment `/projects/[id]`), un seul projet seedé **Mistral** dans le workspace **Atlas**, état **en mémoire** (un rechargement revient au seed), **aucun `localStorage` pour les données** ; seule exception, la préférence de thème (`panelo:theme`). |

### Les corrections vérifiées pendant le cadrage

Trois idées de départ étaient fausses. Elles sont notées ici parce qu'elles se reproduiront si personne ne les connaît.

| Idée de départ                                                      | Réalité vérifiée                                                                                                                       | Conséquence                                                                                                                                                                                                              |
| ------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `bunx @bc1pzzfnxl/pzz init` crée l'application                      | Non : pzz a besoin d'un `package.json` existant. Il outille un projet, il ne le crée pas.                                              | Ordre correct : créer l'app Next → `bunx @bc1pzzfnxl/pzz setup` → `bun run pzz:init --yes`. Et pas de `--logo` : le logo généré est le badge pzz, pas une marque ALM.                                                    |
| Vercel UI SDK et Panelo UI sont deux étapes d'installation séparées | Non : l'édition UI SDK de Panelo UI est **construite sur UI SDK**. Installer un item `@panelo/<item>` amène UI SDK avec lui.           | On initialise shadcn sur la base **UI SDK** et on installe les items `@panelo/<item>` (pas les `-base`, qui sont l'édition Base UI).                                                                                     |
| Panelo UI est entièrement gratuit                                   | Non : les blocs les plus proches de l'ALM (Issue Tracker, Project Overview, Task Board, App Sidebar) sont **Pro** (payants, une fois). | On choisit les **gratuits** : `dashboard-pages-16` (My Week Dashboard), `sidebars-4`, `tables-1`, `tables-2`, `tables-3`, `settings-1` et les graphiques `sales-trend`, `trends-chart`, `activity-heatmap`, `pie-chart`. |

### Ce qui est sorti du cadrage

| Décision                                                                              | Où elle est consignée                                       |
| ------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| Stack Next.js 16 + Bun, en local                                                      | `docs/adr/0001-nextjs-bun-stack.md`                         |
| Panelo gratuit (édition UI SDK) + shadcn, Bklit et avatars en complément, Cilo écarté | `docs/adr/0002-panelo-free-with-complementary-libraries.md` |
| Mock sans backend, seed typé, état en mémoire                                         | `docs/adr/0003-ui-only-mock-no-backend.md`                  |
| Direction de couleur ALM conservée, clair par défaut + sombre                         | `docs/adr/0004-keep-alm-color-direction.md`                 |
| Skill react-best-practices clonée localement et épinglée                              | `docs/adr/0005-local-vercel-react-best-practices-skill.md`  |
| Routes plates, projet Mistral unique                                                  | `docs/adr/0006-flat-top-level-routes.md`                    |
| Vocabulaire partagé (domaine + outils)                                                | `GLOSSARY.md`                                               |

### Méthode réutilisable pour un autre projet

1. **Observer les références** avant d'écrire une ligne : lister ce que l'interface existante fait bien, ce qu'elle fait mal, et ce qui constitue son identité (couleurs échantillonnées, libellés, parcours).
2. **Vérifier chaque affirmation contre la source primaire** : la doc du paquet installé, le registre, le dépôt. Une commande supposée qui n'a jamais été lancée est une hypothèse, pas un fait.
3. **Poser les décisions comme des questions fermées**, chacune avec une recommandation argumentée. Huit questions bien posées valent mieux que trente échanges flous.
4. **Écrire les corrections** : ce qui était faux, ce qui est vrai, ce que ça change. C'est souvent la partie la plus utile pour la suite.
5. **Consigner** : le vocabulaire dans `GLOSSARY.md`, chaque décision structurante dans un ADR, le déroulé et les commandes dans ce document, l'index dans `README.md`.
6. **Ne rien laisser d'implicite** : si une décision peut être renversée plus tard, l'ADR doit dire ce qui est différé et pourquoi.

## Phase 1 — Socle technique

> **Les commandes ci-dessous sont la référence ; si le `package.json` ou `AGENTS.md` diffère, ce sont eux la source de vérité.**

Chaque étape se termine par un **point de contrôle** : tant qu'il n'est pas vérifié, on ne passe pas à l'étape suivante. Les versions exactes installées et les scripts finaux sont dans `README.md`, `AGENTS.md` et `package.json`.

### Étape 0 — Captures de référence

Ranger les deux captures dans `docs/reference/` :

```bash
mkdir -p docs/reference
mv create-item.jpg project-home.jpg docs/reference/
```

**Point de contrôle :** `docs/reference/project-home.jpg` et `docs/reference/create-item.jpg` existent ; ce sont des références, pas des ressources servies par l'application.

### Étape 1 — Créer l'application Next.js

```bash
bun create next-app@latest . --ts --tailwind --biome --app --src-dir --import-alias "@/*" --use-bun --yes --no-agent-feedback
```

**Point de contrôle :** `package.json` contient Next.js 16.5.3, React 19.3.1, Tailwind 4.3.3, TypeScript strict et `"packageManager": "bun@1.5.0"` ; le dossier `src/app/` existe ; `bun run dev` sert l'application sur `http://localhost:3000`. Le Biome généré ici (`--biome`) est un détour : il est remplacé par Vite+ à l'étape 3, où `@biomejs/biome` et `biome.json` sont supprimés.

À savoir : Next.js 16 a des changements cassants par rapport aux versions plus anciennes. Avant de toucher au code du framework, lire la documentation embarquée dans `node_modules/next/dist/docs/`.

### Étape 2 — Initialiser shadcn/ui sur la base UI SDK

```bash
bunx --bun shadcn@latest init -y -b ui-sdk -p nova --css-variables
```

Sans `-p`, la CLI demande de choisir un preset de façon interactive ; `-p nova` donne le style `ui-sdk-nova`. L'initialisation écrit `components.json` (`"style": "ui-sdk-nova"`, couleur de base neutre, variables CSS, alias `@/components` et `@/lib/utils`), crée `src/lib/utils.ts`, met à jour `src/app/globals.css` et installe `@ui-sdk/react`, `@ui-sdk/core`, `cn`, `lucide-react`, `class-variance-authority`, `tw-animate-css` et `shadcn`. Pourquoi UI SDK et pas Base UI : les items Panelo gratuits utilisés ici sont pris dans leur **édition UI SDK** (`@panelo/<item>`) ; l'édition Base UI (`@panelo/<item>-base`) est une autre collection, à ne pas mélanger.

**Point de contrôle :** `components.json` existe avec `"style": "ui-sdk-nova"` ; `src/lib/utils.ts` existe ; `@ui-sdk/react` et `@ui-sdk/core` figurent dans `package.json` ; `src/app/globals.css` importe Tailwind et shadcn.

À l'étape 5, l'installation des items Panelo a épinglé `@ui-sdk/react` à `0.1.0-beta.2` alors que `@ui-sdk/core` restait en `0.1.0-beta.26`. On réaligne les deux versions avec `bun add @ui-sdk/react@^0.1.0-beta.26` (les deux passent en 0.1.0-beta.26).

### Étape 3 — Outiller avec pzz

```bash
bunx @bc1pzzfnxl/pzz setup
bun run pzz:init --yes
```

pzz est en version 1.3.0. `pzz setup` installe les skills `pzz-*` sous `.agents/skills/` (pzz-init, pzz-portless, pzz-lat, pzz-vite-plus, pzz-env-style, pzz-tear, pzz-tla, pzz-wish, pzz-audit, pzz-glyph-kit) et ajoute ses scripts. `bun run pzz:init --yes` ajoute portless, lat.md, env.style, Vite+ 1.12.0, Tear (`@anomaly/tear`), TLA (`tla`), Wish (`.wish.json`, `scripts/wish-*`, `.github/workflows/wish-lock.yml`), `vite.config.ts`, le hook git commit-msg, le bloc géré dans `AGENTS.md` et `lat.md/`. Pas de `--logo` : le logo généré est le badge pzz, pas une marque ALM.

On retire ensuite Biome et on pointe les scripts vers Vite+ :

```bash
bun remove @biomejs/biome
rm biome.json
```

Scripts finaux : `dev: bun --bun next dev`, `build: bun --bun next build`, `start: bun --bun next start`, `typegen: bun --bun next typegen`, `lint: vp lint`, `format: vp fmt`, `check: vp check`, `format:check: vp fmt --check`, `typecheck: vp check --no-fmt --no-lint`, `dev:portless: portless`, `lat:check: lat check`, `lat:init: lat init`, `pzz:init`, `pzz:update`, `dev:test`. Next.js 16 ne démarre sur le runtime Bun que parce que les scripts appellent `bun --bun next …`. Rappel : `bunx @bc1pzzfnxl/pzz init` seul échoue sur un dossier sans `package.json` ; c'est pour cela que la création de l'app (étape 1) passe avant.

**Point de contrôle :** `package.json` contient `@bc1pzzfnxl/pzz`, `vite-plus` 1.12.0, `@anomaly/tear`, `tla`, `env.style`, `lat.md` et `portless`, et plus de `@biomejs/biome` ni de `biome.json` ; les scripts ci-dessus sont présents ; `AGENTS.md` contient les blocs gérés par pzz ; `lat.md/`, `.agents/skills/pzz-*`, `.wish.json`, `scripts/wish-*`, `.github/workflows/wish-lock.yml` et `vite.config.ts` existent ; le hook commit-msg est installé.

### Étape 4 — Cloner localement la skill react-best-practices

```bash
git clone --depth 1 --filter=blob:none --sparse https://github.com/vercel-labs/agent-skills.git /tmp/opencode/agent-skills
git -C /tmp/opencode/agent-skills sparse-checkout set skills/react-best-practices
mkdir -p .agents/skills/react-best-practices
cp -R /tmp/opencode/agent-skills/skills/react-best-practices/. .agents/skills/react-best-practices/
rm -rf /tmp/opencode/agent-skills
```

On ajoute dans `.agents/skills/react-best-practices/` un fichier `SOURCE.md` local qui note le dépôt source, le commit épinglé `18e8440f8e9eebe072fe1617bf19af957e942a97` (11 décembre 2026) et la commande de rafraîchissement. Le dépôt amont n'a pas de fichier `LICENSE` ; sa licence MIT (© Vercel Labs) est indiquée dans son README. La skill est découverte automatiquement par le harness sous le nom `vercel-react-best-practices`.

**Point de contrôle :** `.agents/skills/react-best-practices/` contient `SKILL.md`, `REFERENCE.md`, `rules/`, `README.md`, `metadata.json` et `SOURCE.md`, et pas de dossier `.git`.

### Étape 5 — Installer les blocs Panelo gratuits et les compléments

```bash
bunx --bun shadcn@latest add @panelo/dashboard-pages-16
bunx --bun shadcn@latest add @panelo/sidebars-4 @panelo/tables-1 @panelo/tables-2 @panelo/tables-3 @panelo/settings-1 @panelo/sales-trend @panelo/trends-chart @panelo/activity-heatmap @panelo/pie-chart
bun add @outpacelabs/avatars
```

`dashboard-pages-16` a installé 21 fichiers ; la seconde commande en a installé 32 (6 fichiers partagés, identiques, ont été ignorés). `components.json` déclare `@panelo` → `https://www.paneloui.com/r/{name}.json` et `@bklit` → `https://bklit.com/r/{name}.json`. `@outpacelabs/avatars` est installé en 0.6.0. **Cilo n'est pas enregistré** : sa documentation indique Base UI uniquement (styles shadcn Base UI) et son registre refuse les projets UI SDK ; Cilo a donc été écarté de la chaîne d'outils, ce qui est consigné dans l'ADR 0002, et on ne l'ajoute pas à `components.json`.

**Point de contrôle :** `src/components/panelo-ui/` contient `blocks/`, `ui/`, `hooks/` et `lib/` ; les icônes viennent de `@keyline-icons/react` ; aucun item `-base` n'a été installé ; `@outpacelabs/avatars` figure dans les dépendances ; `components.json` ne déclare que `@panelo` et `@bklit`. Si la CLI propose d'écraser un composant partagé, lire le diff avant d'accepter.

### Étape 6 — Poser les tokens ALM et l'identité

`src/app/globals.css` porte les tokens clairs dans `:root` et sombres dans `.dark` : tokens shadcn de base (`--background`, `--foreground`, `--card`, `--primary`, `--border`, `--ring`…), tokens ALM (`--alm-blue`, `--alm-teal`, `--alm-amber`, `--alm-green`, `--alm-navy`, `--alm-navy-raised`, `--alm-ink`), tokens de graphiques (`--chart-1` à `--chart-5`), tokens de sidebar (`--sidebar*`) et tokens de tonalité Panelo conservés (`--tone-*`, `--success`, `--warning`, `--info`) ; les valeurs reposent sur les ancres échantillonnées dans l'ADR 0004. La typographie vient de `next/font/google` dans `src/app/layout.tsx` : Inter en `--font-inter` et Geist Mono en `--font-geist-mono`. Dans le `<head>`, un script inline lit `localStorage.getItem("panelo:theme") === "dark"` avant le premier rendu et ajoute `.dark` sur `<html>` — la même clé que le `ThemeToggle` de Panelo (`parts.tsx`), pour éviter un flash clair au chargement. La marque vit dans `public/logo.svg` et `src/app/icon.svg` ; le favicon Next par défaut et les SVG d'exemple ont été supprimés. Contrôles de contraste calculés : blanc sur `#4354d2` 6,1:1 ; texte secondaire `#5e6b84` sur le canevas 5,0:1 ; `#9aa7c2` sur une carte sombre 7,0:1 ; blanc sur le primaire sombre `#4c5fe0` 5,2:1.

**Point de contrôle :** le canevas est gris froid, la sidebar navy, les boutons primaires bleus, les cartes blanches ; le mode clair est le défaut ; l'interrupteur sombre bascule `.dark` sur `<html>` et garde la préférence dans `panelo:theme` ; les contrastes ci-dessus sont tenus. `src/app/globals.css` est la source de vérité des valeurs.

### Étape 7 — Vérifier le socle

```bash
bun run check
bun run typecheck
bun run build
bun run lat:check
bun run dev
```

| Commande            | Ce qu'elle prouve                    | Résultat obtenu                                                                                                                                               |
| ------------------- | ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `bun run check`     | Format, lint et types via `vp check` | Passe après `--fix` : 58 fichiers, 0 erreur, 0 avertissement (un `no-unused-expressions` corrigé en `document.body.getBoundingClientRect()` dans `parts.tsx`) |
| `bun run typecheck` | Types TypeScript seuls               | Aucune erreur                                                                                                                                                 |
| `bun run build`     | Compilation de production            | Réussit avec le runtime Bun ; routes statiques `/`, `/_not-found`, `/icon.svg`                                                                                |
| `bun run lat:check` | Cohérence du graphe `lat.md/`        | Passe ; `lat.md/architecture.md` ajouté                                                                                                                       |
| `bun run dev`       | L'application démarre                | Prêt en ~350 ms ; répond HTTP 200 avec le titre `ALM — Mistral`                                                                                               |

Option : `bun run dev:portless` sert l'application sur une URL `*.localhost` nommée au lieu d'un port brut.

**Les détails exacts de fin de Phase 1 (scripts, fichier de tokens, versions installées) sont tenus dans `README.md`, `AGENTS.md` et `package.json` : ce sont eux qui font foi.**

## Phase 2 — Écrans & composants

### La règle d'or : des écrans minces

Un fichier de route (`src/app/<route>/page.tsx`) reste mince : il choisit un bloc ou en compose quelques-uns, leur passe des données, et rien d'autre.

- **Composer, pas reconstruire.** Si un bloc Panelo ou un primitif shadcn existe, on l'utilise. Un composant maison ne se justifie que pour un manque réel, et il se documente.
- **Une seule source de données.** Le seed vit dans `src/data/`, typé strictement. Les routes et les blocs ne contiennent pas d'enregistrements en dur.
- **Pas de couleur en dur.** Tout passe par les tokens ALM (`--background`, `--primary`, `--sidebar`, `--chart-*`…), ce qui fait fonctionner clair et sombre ensemble.
- **La carte des routes.** `docs/SCREENS.md` décrit, pour chaque route, les composants utilisés, les données du seed lues et le branchement backend prévu. On le met à jour à chaque route ajoutée ou modifiée.
- **Deux niveaux de profondeur** (ADR 0006) : les routes de **niveau 1** sont finies et interactives ; celles de **niveau 2** existent réellement, dans la même coquille, avec un contenu plus léger que tu étofferas.

### Ce qui a été livré en Phase 2

- **Routes** : 20 routes statiques + `/items/[key]` (pré-rendue pour les 26 clés du seed) + `src/app/not-found.tsx`, dans le groupe `src/app/(app)/`. Trois listes s'ajoutent à la lettre de l'ADR 0006 — `/tasks`, `/defects`, `/test-cases` — pour que chaque carte KPI de l'accueil mène à une vraie liste (ADR 0007).
- **Store en mémoire** : `src/components/alm/app-provider.tsx` (`AppProvider`, `useApp`) porte l'état modifiable (items, révisions, activité, documents, tests d'acceptation, sign-offs, personnes, projets, releases) et douze actions (créer, modifier, supprimer, déplacer, décider, inviter, planifier…) ; les sprints, GitLab, la spécification et le wiki restent des lectures statiques du seed. Les écritures datent de `DEMO_NOW` ; seul `panelo:theme` est persisté.
- **Coquille et briques** : `app-shell.tsx` (barre du haut, sidebar navy en 3 groupes, 240 px, rail replié à 60 px, tiroir mobile, palette ⌘K, dialogue New project) et les composants partagés `page-header.tsx`, `item-meta.tsx`, `person-avatar.tsx`, `ui.tsx` (`Panel`, `StatCard`, `ProgressBar`, `EmptyState`, `CardLabel`).
- **Seed** : 26 items (6 exigences, 12 tâches, 3 défauts, 5 cas de test ; `TA-4` à `TA-44` dont `TA-15A`), 3 sprints, 3 releases, 11 révisions, 8 documents, 6 tests d'acceptation, 6 sign-offs, 2 dépôts GitLab (2 MR ouvertes, 7 commits), 6 sections de spécification, 5 pages de wiki, 17 entrées d'activité.
- **Composants ajoutés** : primitives shadcn `badge`, `textarea`, `label`, `separator`, `skeleton`, `switch`, `command` (avec `button`, `input`, `dialog`, `input-group`), `sonner` (`sonner@2.0.8`) et `@outpacelabs/avatars`. Blocs Panelo réellement importés : `RecordsTable` (tables-2, 6 écrans), `PieChart`, `ThemeToggle`/`flipTheme` ; le reste de `src/components/panelo-ui/blocks/` est un kit de référence non importé.
- **Deux fichiers Panelo patchés**, à relire avant tout `shadcn add --overwrite` : `records-table.tsx` (props `description` et `actions`, grappe Invite/Share conditionnée par `onShare`, lignes en `h-auto min-h-[42px]` / `min-h-[41px] py-1.5`) et `sixteen/parts.tsx` (`getBoundingClientRect()` au lieu de `offsetHeight`).
- **Bklit non installé** (ADR 0007) : les graphiques sont Panelo `PieChart` + SVG/CSS pilotés par les tokens ; `@bklit` reste déclaré.
- **Vérifié** : captures de chaque route en clair, accueil en sombre, mobile 390×844 ; création d'une exigence (`TA-45`), palette ⌘K, thème sombre depuis Settings, approbation d'un sign-off, nouveau document, nouvelle release, recherche wiki ; `bun run check` (123 fichiers, 0 erreur), `bun run build` (50 pages statiques dont 26 pages d'items), `bun run lat:check`. Détail complet : `docs/SCREENS.md`.

### Ajouter un bloc Panelo

```bash
bunx --bun shadcn@latest search @panelo -q "calendar"
bunx --bun shadcn@latest view @panelo/<item>
bunx --bun shadcn@latest add @panelo/<item>
```

Ensuite : intégrer le bloc à l'écran, remplacer ses données de démonstration par le seed, retirer ses textes et sa palette d'exemple, et vérifier que tout passe par les tokens ALM. Ne jamais coller le code d'un bloc dans une page : on l'installe, puis on l'importe.

### Comprendre l'édition UI SDK

Les items `@panelo/<item>` sont l'édition **UI SDK** ; les noms en `-base` sont l'édition Base UI. L'intérêt de UI SDK :

- les comportements sont fournis : clavier, focus, ARIA, navigation dans les listes et les dialogues ;
- chaque composant expose un état et des actions ;
- avec `createAgent()` (depuis `@ui-sdk/react/agent`), un agent peut lire l'état des composants d'une page et appeler leurs actions — des contrôles « pilotables par agent ».

En pratique : on garde les primitives UI SDK installées avec Panelo, on ne les remplace pas par des copies Base UI ou Radix, et on lit `node_modules/@ui-sdk/react/docs/llms.txt` avant de construire un contrôle personnalisé. Les primitives shadcn ajoutées en Phase 2 dans `src/components/ui/` (dont `command.tsx` pour la palette ⌘K, `dialog.tsx`, `switch.tsx`, `sonner.tsx`) suivent la même base UI SDK : même modèle état + actions, même thème par tokens.

### Cilo, Bklit UI et avatars : uniquement sur besoin concret

| Besoin                                       | Source                                                    | Règle                                                                                                                                                                                                                                                                                                                                                   |
| -------------------------------------------- | --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Un bloc shadcn absent de Panelo et de shadcn | **Cilo** (écarté)                                         | Cilo n'existe que pour Base UI et son registre refuse les projets UI SDK : il n'est pas enregistré dans `components.json` et a été écarté de la chaîne d'outils (ADR 0002). Composer le bloc à partir des primitives shadcn/ui (`src/components/ui/`) ; ne réintroduire Cilo ou Base UI qu'après une décision revue et un ADR.                          |
| Un diagramme de Gantt ou une jauge           | **Bklit UI** (`@bklit/gantt-chart`, `@bklit/gauge-chart`) | Non installé en Phase 2 : le Gantt tire 25 fichiers + 6 dépendances de registre + `motion`, la jauge 13 fichiers + `motion`, `d3-shape`, `@number-flow/react` (ADR 0007). La timeline des releases est en CSS et les graphiques en SVG/CSS ; le registre `@bklit` reste déclaré, installable en une commande si un Gantt interactif devient nécessaire. |
| Un avatar de personne                        | **@outpacelabs/avatars** (0.6.0, installé)                | Utilisé par `PersonAvatar` : seed = l'email (`ines@atlas.test`), palette de marque, donc pas d'image stockée ni de requête réseau ; `size` = taille affichée.                                                                                                                                                                                           |

### Vérifier un écran

| État                     | Ce qu'on vérifie                                                       | Attendu                                                                                         |
| ------------------------ | ---------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| **Vide**                 | Une liste sans élément                                                 | Un message qui explique et une action pour en sortir, pas une grille de zéros ni un cadre cassé |
| **Chargement**           | Là où un appel réseau arrivera plus tard                               | Squelette ou indicateur stable, sans saut de mise en page                                       |
| **Erreur**               | Un échec simulé ou l'état documenté du composant                       | Un message qui dit ce qui s'est passé et comment réessayer                                      |
| **Étroit**               | Largeur téléphone (jusqu'à 320 px) et zoom 200 %                       | Sidebar repliée ou en tiroir, tableaux qui défilent ou s'empilent, aucun débordement            |
| **Clavier et contraste** | Parcours à la tabulation, focus visible, libellés, clair et sombre     | Tout est atteignable et lisible                                                                 |
| **Données extrêmes**     | Nom très long, nom d'une lettre, emoji, champ manquant, gros compteurs | Rien ne casse (voir `/break-ui` en Phase 4)                                                     |

## Phase 3 — Revue better-interface

`better-interface` relit un écran, un parcours ou toute l'interface. Elle ne juge pas au goût : elle croise sept domaines, rassemble les preuves et rend **un seul rapport classé**.

### Ce que fait la skill

- **Sept domaines**, chacun avec sa skill de référence : accessibilité, mise en page, rédaction, typographie, couleurs, finition UI, mouvement.
- **Des preuves, pas des impressions** : chaque constat cite `chemin/fichier:ligne` et montre le code ou le rendu actuel ; un comportement visuel se vérifie à l'écran, sinon il est marqué « non vérifié ». Les états vide, chargement, erreur et étroit sont couverts.
- **Le projet d'abord** : la revue lit `AGENTS.md`, les ADR et les tokens existants, et propose des corrections dans les idiomes du projet, jamais « changez de stack ».
- **Trois sévérités** : `HIGH` (bloque une tâche, trompe l'utilisateur, cache un contenu ou un contrôle, risque de perte de données, défaillance systémique répétée), `MEDIUM` (nuit à la compréhension, à l'efficacité, à l'adaptation ou à la cohérence), `LOW` (finition isolée).
- **Les déclencheurs d'escalade** sont `HIGH` d'office, classés avant tout le reste et hors quota. Sont concernés, entre autres : un contrôle sans nom accessible, un focus clavier invisible, un contrôle accessible seulement à la souris, un mouvement qui ignore `prefers-reduced-motion`, un contenu coupé à 320 px ou à 200 % de zoom, un contraste insuffisant, un sens porté par la couleur seule, une action destructrice sans confirmation ni annulation, une erreur sans issue, une couleur sémantique détournée, un état porté par le seul mouvement.
- **Format du rapport** : périmètre et tableau de couverture (chaque domaine `Clear`, avec constats, ou `Not reviewed` avec la raison) ; un tableau unique de constats triés par sévérité puis par portée (`Severity`, `Domain`, `Location`, `Before`, `After`, `Why`) ; les vérifications menées ; le verdict `Block` (il reste un `HIGH`) ou `Approve` (aucun `HIGH` ; les `MEDIUM` et `LOW` restent comme travail à faire).
- **Lecture seule par défaut** : la revue ne modifie rien tant que les corrections ne sont pas demandées.

### Corriger les constats

1. **Les déclencheurs d'escalade d'abord**, un par un, sans les diluer dans le lot.
2. Ensuite les `HIGH` systémiques : corriger le token ou le composant partagé plutôt que chaque occurrence.
3. Puis les `MEDIUM`, puis les `LOW` qui valent le coup.
4. À chaque fois, **préférer la correction la moins chère** : supprimer, utiliser la plateforme, réutiliser l'existant du projet, corriger la valeur, et en dernier recours ajouter.
5. Relancer les vérifications (`bun run check`, `bun run typecheck`, `bun run build`) et refaire relire le même périmètre. Le rapport sert de périmètre de correction.

### Ce qui a été livré en Phase 3

- **Méthode** : les sept skills de domaine chargées dans l'ordre (accessibilité, mise en page, rédaction, typographie, couleurs, UI, mouvement), puis consolidées avec l'échelle de sévérité et le format de `better-interface` ; audit automatisé headless Chrome/CDP sur le build de production (`bun run start`), 22 URL (20 routes statiques + `/items/TA-15A` + `/missing-page`) × 3 configurations (clair 1440×900, sombre 1440×900, clair 320×800) = 66 page-configurations ; parcours clavier (16 arrêts sur `/`, 44 sur `/items/new` et `/board`), captures clair/sombre, mobile 390×844 et 320×800.
- **Résultat** : 10 constats `HIGH` (tous déclencheurs d'escalade), 6 `MEDIUM`, 2 `LOW` assumés (échelle typographique dense de Panelo, deux familles d'icônes) ; les 16 constats `HIGH` et `MEDIUM` sont corrigés et revérifiés. Non vérifié : lecteurs d'écran réels, appareils tactiles physiques, zoom navigateur 200 % explicite, RTL, Firefox et Safari.
- **Corrections clés** : cellules de titre de tableau devenues de vrais liens ou boutons (le clic sur la ligne reste pour la souris) ; liens texte en `text-alm-blue` (jamais `--primary`, trop sombre en thème sombre) ; contrastes de `RecordsTable`, des libellés de groupes de la sidebar, de la timeline des releases, du fil d'Ariane et du token `--destructive` (`#b42318` clair / `#f28b82` sombre) ; reset global `prefers-reduced-motion` ; dialogues toujours montés (racine contrôlée, formulaire enfant démonté à la fermeture, pas d'`autoFocus` natif) ; défilement et focus gérés au changement de route ; cibles ≥ 24 px (zones de clic invisibles en pseudo-élément `before:`) ; `aria-label` de « Go to… » aligné sur son libellé visible ; un seul `h1` par écran (`headingLevel="h2"`) ; débordement à 320 px corrigé (bouton « New project » en icône sous `sm`, matrice des rôles en cartes sous `sm`) ; `overscroll-contain` et `transition-all` remplacés ; placeholders transformés en exemples réalistes.
- **Livrables** : le rapport complet dans `docs/reviews/2026-12-27-phase-3-better-interface.md` (périmètre, couverture, 18 constats, faux positifs, vérifications, verdict `Approve`) et les décisions durables dans `docs/adr/0008-phase-3-interface-review-fixes.md` ; les patrons à réutiliser sont résumés dans `docs/SCREENS.md` (« Interaction and accessibility patterns ») et `docs/HANDOFF.md` (§9).
- **Vérifié après correction** : 66 page-configurations, 0 erreur de page, 0 échec de contraste, 0 débordement horizontal, 0 contrôle sans nom, 0 élément focalisable en `aria-hidden`, plans de titres propres ; `bun run check` (123 fichiers, 0 erreur), `bun run build`, `bun run lat:check`. Les scripts d'audit étaient temporaires, hors dépôt ; aucun test navigateur automatisé n'est versionné.

## Phase 4 — Itération

### ask-emil : le routeur pour choisir la bonne skill

Quand un problème d'interface se pose et que tu ne sais pas quelle skill prendre, demande à **ask-emil** : il lit les skills, recommande **une** skill (ou une courte séquence) et dit laquelle vient ensuite.

| Situation                                                         | Skill                | Ce que tu obtiens                                                                                                                                    |
| ----------------------------------------------------------------- | -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| « Est-ce que l'écran tient avec les pires données réalistes ? »   | `/break-ui`          | Un jeu de données extrêmes réalistes, un interrupteur « Demo data / Worst case », la liste de ce qui casse et la correction proposée pour chaque cas |
| « Ça doit être irréprochable sur téléphone »                      | `/mobile-native`     | Correctifs de hover collant, hauteur d'écran, zoom des champs, zones sûres                                                                           |
| « La page saute au chargement / le bouton bouge quand je clique » | `/fix-layout-shift`  | La cause de chaque décalage, corrigée à la source, avec une vidéo avant/après                                                                        |
| « Ça saute quand on clique vite » (dialog, tiroir, toast)         | `/interrupt-ui`      | Chaque animation est interrompue à mi-parcours ; celles qui redémarrent ou ignorent les clics sont corrigées                                         |
| « Le mouvement est-il juste ? »                                   | `/review-animations` | Une revue écrite du mouvement, au niveau de la branche ou du diff                                                                                    |

### code-review : deux axes en parallèle

`/code-review` relit un ensemble de changements depuis un point fixe (commit, branche, tag ou merge-base) sur deux axes menés par deux sous-agents en parallèle :

- **Standards** : le code respecte-t-il les standards documentés du dépôt (et, à défaut, la liste de base des « odeurs » de code) ?
- **Spec** : le changement fait-il ce que la demande ou la spec d'origine demandait ?

Il faut fournir le **point fixe** et la **source de la spec** (issue, fichier de spec, ou « pas de spec »). Les deux rapports reviennent côte à côte.

### retro : améliorer l'environnement, pas seulement le code

`/retro` relit la session écoulée et propose des améliorations à l'**environnement de travail** : pointeurs de navigation manquants, vérifications automatiques à ajouter, standards de code à préciser pour les jugements, `AGENTS.md` à alléger, appels d'outils coûteux à simplifier, consignes sans effet à retirer, accès à l'information à ouvrir. Une erreur mécanique devient une vérification déterministe ; un jugement devient un standard. À lancer dans la session concernée, avant de vider le contexte.

### Tenir les documents à jour

| Quand                                                 | Quoi mettre à jour                                                                    |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------- |
| Une décision structurante change                      | Un **nouvel ADR** qui remplace l'ancien (on ne réécrit pas un ADR accepté en silence) |
| Une revue est menée (interface, code, passes ciblées) | Un compte rendu dans `docs/reviews/`, et un ADR si des décisions durables en sortent  |
| Un terme métier ou outil apparaît ou change de sens   | `GLOSSARY.md`                                                                         |
| Une route, un composant ou un branchement change      | `docs/SCREENS.md`                                                                     |
| Le déroulé ou une commande de référence change        | Ce document                                                                           |
| Un comportement ou un module change                   | `lat.md/`, puis `bun run lat:check`                                                   |

### Ce qui a été livré en Phase 4

- **Passes ciblées** (routées par ask-emil, commit `53c0875` et corrections de revue) : `/break-ui` (données extrêmes — compteurs KPI via `Intl.NumberFormat`, `pluralize` pour « 1 item » / « 2 items », message vide à la place d'un `PieChart` sans données, noms et emails qui passent à la ligne, attribut `title` sur les valeurs tronquées ; pas de bascule « Demo data / Worst case » livrée, le seed étant l'unique fixture) ; `/mobile-native` (base tactile dans `globals.css` : `touch-action: manipulation`, `overscroll-behavior: none`, pas de surbrillance ni de menu contextuel sur les boutons ; export `viewport` avec `colorScheme` et couleurs de thème ; coque en `h-dvh` ; `viewport-fit=cover` volontairement désactivé, le navigateur gère déjà les zones sûres) ; `/interrupt-ui` (dialogue, menu « More options » et bascule de thème ouverts et fermés en rafale via CDP : aucun correctif nécessaire, UI SDK gère les interruptions).
- **`code-review` à deux axes** (sous-agents Standards et Spec, point fixe `c4e56c2`, 103 fichiers) : **Standards — 7 constats** (1 violation dure : deux `h1` sur `/wiki` ; 6 jugements : tuile d'icône `color-mix` dupliquée dans 6 vues → `IconTile` (tuile neutre partagée), primitives `badge` et `separator` inutilisées supprimées, exports morts retirés, variante `link` de `ui/button.tsx` passée à `text-alm-blue`, noms « Atlas » / « Mistral » codés en dur → `workspace.name` / `project.name`, pluriels inline → `pluralize`) ; **Spec — 4 constats** (docs vs code : `charts-view` ne lit pas `DEMO_NOW` et aucun écran n'utilise d'heure relative ; 6 commits GitLab liés sur 7, `e0b2f55` sans item ; `activeSprint()` ne retombe plus sur le premier sprint, donc « No active sprint » existe et le board bascule sur « All open items » ; titre d'onglet générique « Item » pour une clé créée dans le navigateur). Tous corrigés.
- **Passe design de clôture (retour utilisateur, ADR 0010)** : surfaces plates façon Panelo (`rounded-xl bg-card ring-1 ring-border/70`, plus d'ombre sur les cartes), cartes KPI neutres sans bandeau coloré, sans tuile teintée ni élévation au survol, `IconTile` neutre, surtitres et libellés de groupes en minuscules, sidebar resserrée (240 px, rail 60 px, 3 groupes, 14 destinations visibles en 1366×768, marque de projet plate), un seul bouton primaire par écran (le bouton Board de la carte équipe et l'anneau bleu du sprint actif sont retirés). Vérifié : audit 66 configurations (0 erreur, 0 contraste, 0 débordement), `bun run check`, `bun run build`.
- **Rétro appliquée** : workflow CI `.github/workflows/check.yml` (nom `check` ; push et pull request ; Node 26, Bun 1.5.0, `actions/checkout@v7` / `actions/setup-node@v7` ; `bun install --frozen-lockfile`, `bun run typegen`, `bun run check`, `bun run lat:check`, `bun run build`) en plus du workflow `wish-lock` de pzz ; pointeur de navigation ajouté dans `AGENTS.md` (lire l'ADR 0008 et « Interaction and accessibility patterns » de `docs/SCREENS.md` avant de toucher liens, dialogues, tableaux, changements de route, mouvement ou petits écrans) ; note sur les scripts d'audit temporaires dans `docs/HANDOFF.md` ; docs réalignées sur le code.
- **Vérifications de clôture** (scripts temporaires hors dépôt, build de production) : Firefox 162 (30 chargements : 22 routes clair 1440 + 8 routes sombre) et WebKit 2412 / UA Safari 27.2 (52 chargements : 22 routes clair 1440, 8 routes sombre amorcées avec `panelo:theme=dark`, 22 routes étroites 390×844) → 0 erreur, 0 échec de contraste, 0 débordement ; zoom 200 % équivalent (Chromium 720×450 CSS, DPR 2) sur 22 routes + parcours Tab de 24 arrêts → propre, mais les libellés du sélecteur de type étaient tronqués (`Requir…`, `Test ca…`) → grille passée en container query (`@container`, 2 colonnes sous 33 rem, 4 au-dessus, donc 4 colonnes à 1440 et 2×2 à 1366/1280/720/390) ; émulation téléphone tactile (390×844, DPR 3, `isMobile`, `hasTouch`) → 0 erreur/contraste/débordement, tiroir de navigation ouvert puis Board (tiroir fermé, focus sur le `h1`), champ Key à 13 px relevé à 16 px sur mobile (`text-base md:text-[13px]`) pour empêcher le zoom iOS ; `dir=rtl` sur 22 routes → 0 débordement (miroir logique, texte latin et nombres réordonnés par bidi, pas de locale RTL livrée) ; arbre d'accessibilité (24 états) → 0 nœud interactif sans nom ; structure (un `main`, un `h1`, pas de saut de titre, cible du lien d'évitement, un `aria-current="page"` sur chacune des 17 routes qui ont une destination dans la sidebar) ; `prefers-reduced-motion: reduce` → 0 animation ou transition > 1 ms. Audit Chromium 66 configurations rejoué après les deux correctifs : 0/0/0.
- **Vérifié** : les passes ciblées sur le build de production ; `bun run check` (tous les fichiers formatés ; 121 fichiers sans erreur), `bun run typegen`, `bun run typecheck`, `bun run build`, `bun run lat:check`. Le workflow CI est vert sur `master` (dépôt public `bc1pzzfnxl/alm-mockup`) : son premier run échouait sur `LayoutProps` (type généré par Next.js dans `.next/types`), corrigé en ajoutant `bun run typegen` avant `check` ; sur un clone neuf, lancer `bun run typegen` avant `bun run check`. Non vérifié : lecteurs d'écran réels (NVDA, VoiceOver, Orca), téléphone physique, vrai Safari macOS/iOS (seul Playwright WebKit a tourné), locale RTL, jeu de 1 000 lignes.
- **Livrables** : rapport complet dans `docs/reviews/2026-12-27-phase-4-passes-and-code-review.md` et décisions durables dans `docs/adr/0009-phase-4-iteration-and-review-fixes.md` et `docs/adr/0010-flat-panelo-surfaces.md`.

## Phase 5 — Transmission à ton ami

La base est fusionnée dans `master` et prête à être remise : tout ce qui est décrit ci-dessous est déjà en place (`docs/HANDOFF.md`, `docs/SCREENS.md`, `GLOSSARY.md`, ADR 0001 à 0010, `docs/reviews/`).

### Par où commencer

1. `docs/HANDOFF.md` : ce que tu reçois, ce qui est simulé, comment brancher ton backend, ce qu'il reste à faire.
2. `docs/SCREENS.md` : pour chaque route, les composants, les données du seed lues et le branchement prévu.
3. `GLOSSARY.md` et les ADR pour le vocabulaire et le pourquoi des choix.
4. `docs/reviews/2026-12-27-phase-3-better-interface.md` : la revue d'interface de la Phase 3, ses constats et les conventions à préserver (résumées dans `docs/HANDOFF.md` §9 et `docs/adr/0008-phase-3-interface-review-fixes.md`).
5. `docs/reviews/2026-12-27-phase-4-passes-and-code-review.md` : les passes ciblées, la `code-review` Standards + Spec et la rétro de la Phase 4 (CI `check`, conventions mobiles et helpers, résumés dans `docs/HANDOFF.md` §9 et `docs/adr/0009-phase-4-iteration-and-review-fixes.md`).

### Ce qui est simulé

- Toutes les données viennent de `src/data/` : workspace Atlas, projet Mistral (clé `TA`), `ines@atlas.test`, 26 items (6 exigences, 12 tâches, 3 défauts, 5 cas de test) dont `TA-15A`, 3 sprints, 3 releases, 11 révisions, 8 documents, 6 tests d'acceptation (`AT-1` à `AT-6`), 6 sign-offs, 2 dépôts GitLab (2 MR, 7 commits), 6 sections de spécification, 5 pages de wiki et 17 entrées d'activité.
- Les créations, modifications et suppressions passent par les actions de `src/components/alm/app-provider.tsx` et ne mettent à jour que l'état **en mémoire** ; un rechargement revient au seed. Les écritures sont datées de `DEMO_NOW` (27 décembre 2026, 10:00 UTC).
- Seule exception persistée : la préférence de thème clair/sombre, gardée dans `localStorage` sous `panelo:theme` (lue avant le premier rendu) ; toutes les données, elles, repartent du seed.
- Aucun appel réseau : pas de route API, pas de server action, pas de `fetch`.
- **Simulations d'interface** : le sélecteur de projet et « New project » n'ouvrent aucun autre projet (les données restent celles de Mistral) ; inviter un membre n'envoie rien ; télécharger un document met à jour l'activité sans produire de fichier ; GitLab est en lecture seule ; les notifications, les réglages d'administration et les valeurs par défaut de projet affichent un toast et ne sont pas persistés.

### Remplacer le seed par des appels API

1. Garder les **types du domaine** (`src/data/types.ts`) : ils sont déjà la forme que ton backend doit renvoyer.
2. Choisir une route dans `docs/SCREENS.md` : la colonne « Seed state read » et la fiche de l'écran disent quelles données et quelles actions elle utilise, et la colonne « Backend hook » propose l'appel à câbler.
3. Pour une lecture : soit un composant serveur `async` qui appelle ton API et passe des props à une vue cliente, soit `AppProvider` transformé en cache client alimenté par tes données ; ajouter `loading.tsx` et `error.tsx` à la route.
4. Pour une écriture : remplacer le corps de l'action correspondante dans `src/components/alm/app-provider.tsx` par ton appel (voir le tableau « Actions → API » de `docs/SCREENS.md`), en gardant les toasts et la navigation attendus par les vues ; laisser le serveur attribuer clé, dates et révisions.
5. Supprimer du seed ce qui est remplacé (ou le garder comme fixture de test), retirer `DEMO_NOW` au profit de l'heure réelle, puis refaire les vérifications.

### Ajouter une entrée de sidebar et une route

1. Ajouter `{ href, label, icon }` au bon groupe de `NAV_GROUPS` dans `src/components/alm/app-shell.tsx` (icône `@keyline-icons/react`) ; la palette ⌘K le reprend automatiquement. Une page sans entrée de sidebar va dans `UTILITY_PAGES`.
2. Créer `src/app/(app)/<route>/page.tsx` (avec `metadata`) dans la coquille commune ; la vue va dans `src/components/alm/views/`.
3. Choisir les blocs Panelo/shadcn et le seed (ou l'appel API) nécessaires ; adapter `isActive` si la route est un alias d'un type d'item.
4. Mettre à jour `docs/SCREENS.md` et `lat.md/screens.md`.

### Ajouter un bloc Panelo ou shadcn

```bash
bunx --bun shadcn@latest add @panelo/<item>
bunx --bun shadcn@latest add <primitive>
```

Remplacer les données de démonstration par le seed ou l'API, retirer les textes et palettes d'exemple, vérifier que tout passe par les tokens ALM, puis documenter le bloc dans `docs/SCREENS.md`. Toujours prendre l'édition UI SDK (`@panelo/<item>`), jamais `-base`. Après un `--overwrite`, relire les deux fichiers Panelo patchés en Phase 2 : `records-table.tsx` et `sixteen/parts.tsx`. Pour Bklit, relire l'ADR 0007 ; Cilo, écarté, ne se réintroduit pas sans ADR.

### Vérifications avant de finir

```bash
bun run check
bun run typecheck
bun run build
bun run lat:check
```

Puis un passage dans `bun run dev` sur les écrans touchés : états vide, chargement, erreur, largeur étroite, clair et sombre. Une revue `better-interface` est recommandée dès qu'un écran change visiblement.

La CI `.github/workflows/check.yml` rejoue `bun install --frozen-lockfile`, `bun run typegen`, `bun run check`, `bun run lat:check` et `bun run build` à chaque push et pull request ; elle ne remplace ni le passage visuel, ni les vérifications d'interruption (dialogue, menu, bascule de thème ouverts et fermés en rafale) après un changement d'overlay.

## Glossaire des outils

| Outil                    | Rôle en une ligne                                                                                                                                                      |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **pzz**                  | Outille le dépôt pour les agents (pzz 1.3.0) : blocs `AGENTS.md` gérés, skills `pzz-*`, scripts, Vite+, lat.md, portless, env.style, Tear, TLA, Wish, hook commit-msg. |
| **Vite+**                | Chaîne unique format + lint + types (`vite-plus` 1.12.0) : `bun run check` = `vp check` (Oxfmt, Oxlint type-aware, tsrs) ; a remplacé Biome.                           |
| **shadcn/ui**            | CLI et composants React copiés dans le projet (`src/components/ui/`), ici en style `ui-sdk-nova`.                                                                      |
| **Panelo UI**            | Registre de blocs et de pages shadcn ; ici ses items gratuits en édition UI SDK (`@panelo/<item>`).                                                                    |
| **UI SDK**               | Bibliothèque de comportements de Vercel (`@ui-sdk/react`, `@ui-sdk/core`) : clavier, focus, ARIA, contrôles pilotables par agent.                                      |
| **Cilo**                 | Registre shadcn gratuit (Base UI uniquement) ; écarté : non enregistré dans `components.json`, son registre refuse les projets UI SDK.                                 |
| **Bklit UI**             | Registre shadcn de graphiques, déclaré (`@bklit`) mais non installé en Phase 2 (ADR 0007) ; installable en une commande pour un Gantt ou une jauge.                    |
| **@outpacelabs/avatars** | Avatars mesh-gradient déterministes à partir d'un seed, sans image stockée ni réseau.                                                                                  |
| **lat.md**               | Graphe de connaissances Markdown ancré au code, vérifié par `bun run lat:check`.                                                                                       |
| **portless**             | Serveur de développement sur une URL `*.localhost` nommée (`bun run dev:portless`).                                                                                    |
| **react-best-practices** | Skill de performance React/Next.js de Vercel, copiée localement et épinglée (ADR 0005).                                                                                |
| **better-interface**     | Revue d'interface en sept domaines, un rapport classé, lecture seule par défaut.                                                                                       |
| **ask-emil**             | Routeur de skills pour l'interface : recommande la skill adaptée au problème.                                                                                          |
| **ask-matt**             | Routeur de skills pour le travail d'ingénierie : cadrage, spec, implémentation, revue, retro.                                                                          |

Les définitions complètes sont dans `GLOSSARY.md`. Les autres documents du dépôt — `README.md`, `GLOSSARY.md`, `docs/adr/*`, `docs/SCREENS.md`, `docs/HANDOFF.md` — sont en anglais.
