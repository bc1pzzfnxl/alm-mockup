# ALM — UI mockup

A production-looking, **UI-only** mockup of an ALM (Application Lifecycle Management) dashboard for the **Mistral** project in the **Atlas** workspace. Every screen in the sidebar and top bar exists and behaves like the real product, built as the starting base for a friend who will wire his backend and finish the sidebar submenus himself.

Public repository: <https://github.com/bc1pzzfnxl/alm-mockup>.

- **20 static page routes + 1 dynamic route `/items/[key]` (prerendered for the 26 seeded items) + a 404 page** — 21 page files under `src/app/(app)/` plus `src/app/not-found.tsx`.
- **No backend**: typed seed data in `src/data/`, in-memory state in a React context (`src/components/alm/app-provider.tsx`), no network calls. A reload resets the demo; only the light/dark preference (`localStorage["panelo:theme"]`) persists.
- Reference screens of the old UI: [`docs/reference/project-home.jpg`](docs/reference/project-home.jpg) and [`docs/reference/create-item.jpg`](docs/reference/create-item.jpg).
- **Phases 0–5 delivered** (merged into `master`): framing, technical base, screens, the `better-interface` review with its fixes (records in [`docs/reviews/2026-12-27-phase-3-better-interface.md`](docs/reviews/2026-12-27-phase-3-better-interface.md), rules in [`docs/adr/0008`](docs/adr/0008-phase-3-interface-review-fixes.md)), then the Phase 4 targeted passes (worst-case data, mobile touch baseline, overlay interruption), the Standards + Spec code review and the retro that added CI (record in [`docs/reviews/2026-12-27-phase-4-passes-and-code-review.md`](docs/reviews/2026-12-27-phase-4-passes-and-code-review.md), rules in [`docs/adr/0009`](docs/adr/0009-phase-4-iteration-and-review-fixes.md)). A closing design pass flattened cards to Panelo's hairline rings, calmed the KPI cards and tightened the sidebar ([`docs/adr/0010`](docs/adr/0010-flat-panelo-surfaces.md)).

## Stack

| Layer       | Choice                                                                                                         |
| ----------- | -------------------------------------------------------------------------------------------------------------- |
| Framework   | Next.js 16.5.3 (App Router, Turbopack, `cacheComponents`) · React 19.3.1                                       |
| Styling     | Tailwind CSS 4.3.3 · shadcn/ui on the `ui-sdk` base (`ui-sdk-nova`)                                            |
| Blocks      | Panelo UI free items, UI SDK edition (`@panelo/<item>`)                                                        |
| Complements | `sonner` 2.0.8 (toasts), `@outpacelabs/avatars` 0.6.0 (deterministic avatars), Keyline + Lucide icons          |
| Runtime     | Bun 1.5.0 (`bun --bun next …`)                                                                                 |
| Checks      | Vite+ 1.12.0 (`bun run check`: Oxfmt + Oxlint type-aware + tsrs typecheck)                                     |
| Tooling     | pzz 1.3.0 (portless, lat.md, env.style, Tear, TLA, Wish)                                                       |
| Agent skill | [`react-best-practices`](.agents/skills/react-best-practices/SKILL.md), pinned from `vercel-labs/agent-skills` |

## Run it

```bash
bun install
bun run dev        # http://localhost:3000
```

Local only: there is no backend, no database and no network call. Every screen reads typed seed data from `src/data/` and keeps its state in memory, so a reload resets the demo.

### Scripts

| Script                                                  | What it does                                                                                  |
| ------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| `bun run dev`                                           | Next.js dev server on the Bun runtime                                                         |
| `bun run build`                                         | Production build (50 static pages, including the 26 item pages)                               |
| `bun run start`                                         | Serve the production build                                                                    |
| `bun run typegen`                                       | Generate Next.js route types in `.next/types` (run before the first `check` on a fresh clone) |
| `bun run check`                                         | Format, lint and typecheck in one pass (`vp check`); add `-- --fix` to apply safe fixes       |
| `bun run lint` / `bun run format` / `bun run typecheck` | Individual Vite+ checks                                                                       |
| `bun run lat:check`                                     | Validate the `lat.md/` knowledge graph                                                        |
| `bun run dev:portless`                                  | Optional named local URL through portless                                                     |

## Screens

Full route ↔ components ↔ seed ↔ backend map: [`docs/SCREENS.md`](docs/SCREENS.md).

**Tier 1 — deep, fully interactive**

| Route                                             | Screen                                                                         |
| ------------------------------------------------- | ------------------------------------------------------------------------------ |
| `/`                                               | Project home: four KPI cards, active sprint, coverage, activity, team, release |
| `/requirements` `/tasks` `/defects` `/test-cases` | Item lists on the shared `RecordsTable`: views, filters, sort, search, CSV     |
| `/items/new`                                      | Create an item (`?type=` pre-selects the type); first-revision preview         |
| `/items/[key]`                                    | Item detail, edit with revisions, delete (prerendered for the 26 seed keys)    |
| `/backlog`                                        | Sprint cards, active and planned sprint sections, backlog; move items          |
| `/board`                                          | Kanban by status with type chips and sprint scope                              |
| `/activity`                                       | Activity log table with kind views                                             |
| `/charts`                                         | Requirement mix, coverage, test pass rate, priority mix, defect trend          |
| `/releases`                                       | CSS roadmap timeline, release cards, New release dialog                        |
| `/acceptance-tests`                               | Scenario table with a run-result sheet                                         |

**Tier 2 — real pages, lighter content**

| Route                   | Screen                                                                 |
| ----------------------- | ---------------------------------------------------------------------- |
| `/specification`        | Sticky contents and the specification sections                         |
| `/documents`            | Document table, New document dialog, detail sheet (simulated download) |
| `/impact-and-sign-offs` | Summary counts, request table, approve/reject sheet                    |
| `/gitlab`               | Repository cards with open merge requests, recent commits              |
| `/access`               | Member table with role views, Invite member dialog                     |
| `/wiki`                 | Searchable page list and article panel                                 |
| `/admin`                | Workspace general form, member list, roles matrix                      |
| `/settings`             | Appearance (light/dark), notifications, project defaults               |

Plus `src/app/not-found.tsx` (404) and the app shell: top bar (`Go to…` palette on `⌘K`, theme toggle, Administration, New project, account menu), navy sidebar in three groups (Overview, Work, Governance, 240 px, 60 px rail), mobile sheet.

## Design direction

The original colour direction is kept and sampled into tokens in `src/app/globals.css`:

| Token                      | Light     | Use                           |
| -------------------------- | --------- | ----------------------------- |
| `--alm-navy` / `--sidebar` | `#161F3E` | Navy sidebar                  |
| `--alm-blue` / `--primary` | `#4354D2` | Primary actions, Requirements |
| `--alm-teal`               | `#2F7D7A` | Tasks                         |
| `--alm-amber`              | `#C7883F` | Defects                       |
| `--alm-green`              | `#2F8F6B` | Test cases                    |
| `--background`             | `#F5F6FB` | Cool-gray canvas              |
| `--card`                   | `#FFFFFF` | Cards and surfaces            |

Light is the default; the header toggle (and Settings → Appearance) switches to a dark adaptation of the same palette, stored in `localStorage["panelo:theme"]` and applied before first paint. Typography is Inter + Geist Mono. Icons come from Keyline (Panelo blocks) and Lucide (shadcn primitives). The brand mark is in `public/logo.svg` and `src/app/icon.svg`. Details: [`docs/adr/0004`](docs/adr/0004-keep-alm-color-direction.md). Surfaces follow Panelo's flat recipe ([`docs/adr/0010`](docs/adr/0010-flat-panelo-surfaces.md)): hairline rings instead of shadows on cards, quiet neutral KPI cards, neutral icon tiles, sentence-case eyebrows, and colour kept for status pills, progress bars and charts.

## Project structure

```text
src/
  app/
    layout.tsx              Root layout: fonts, metadata, viewport, pre-paint theme script
    not-found.tsx           Standalone 404 card
    globals.css             ALM tokens, shadcn + Panelo tokens (light + dark), touch baseline, reduced-motion reset
    (app)/                  Route group: layout (AppProvider + AppShell + Toaster) and 21 pages
  components/
    alm/                    AppProvider, AppShell, shared UI (PageHeader, pills, avatar, Panel…)
      views/                18 view components used by the routes
    ui/                     shadcn/ui primitives on the UI SDK base
    panelo-ui/              Panelo UI free items (ui/, blocks/, hooks/, lib/) — patched, see below
  data/                     Typed seed data (types, workspace, items, work)
  lib/                      format.ts (UTC dates, pluralize) and items.ts (domain helpers, formatNumber, activeSprint)
docs/
  SCREENS.md                Route ↔ components ↔ seed ↔ backend map
  HANDOFF.md                How to take over and wire the backend
  WORKFLOW.md               The development workflow, in French
  adr/                      Architecture Decision Records 0001–0009 (English)
  reviews/                  Review records: Phase 3 better-interface, Phase 4 passes and code review
  reference/                The two screenshots of the old UI
lat.md/                     lat.md knowledge graph (architecture, screens)
.agents/skills/             pzz skills + pinned react-best-practices skill
.github/workflows/          check.yml (CI: check, lat:check, build) + wish-lock.yml (pzz)
GLOSSARY.md                 Shared ALM and tooling vocabulary
```

## Documentation

- [`docs/SCREENS.md`](docs/SCREENS.md) — route-by-route map: view, purpose, seed state, mutations, backend hook, plus the data source map and action → endpoint table.
- [`docs/HANDOFF.md`](docs/HANDOFF.md) — the takeover guide: what is real vs simulated, replacing the seed with your backend, adding routes and blocks, interaction and accessibility conventions, QA checklist.
- [`docs/WORKFLOW.md`](docs/WORKFLOW.md) — **French**. The step-by-step workflow followed for this project: framing, setup, screens, interface review, iteration, handoff.
- [`docs/reviews/2026-12-27-phase-3-better-interface.md`](docs/reviews/2026-12-27-phase-3-better-interface.md) — the Phase 3 interface review: scope and coverage, 18 findings with before/after, false positives, verification, `Approve` verdict and the items not verified by machine.
- [`docs/reviews/2026-12-27-phase-4-passes-and-code-review.md`](docs/reviews/2026-12-27-phase-4-passes-and-code-review.md) — the Phase 4 record: break-ui, mobile-native and interrupt-ui passes, the Standards (7 findings) and Spec (4 findings) code review, verification, the retro that added CI, and what remains unverified.
- [`GLOSSARY.md`](GLOSSARY.md) — shared vocabulary for the ALM domain and the tooling.
- [`docs/adr/`](docs/adr) — accepted decisions with their context and trade-offs (0001 stack, 0002 Panelo and complements, 0003 UI-only mock, 0004 colours, 0005 vendored skill, 0006 routes, 0007 Phase 2 chart and route adjustments, 0008 Phase 3 interface review fixes, 0009 Phase 4 iteration and review fixes, 0010 flat Panelo surfaces and denser sidebar).
- [`AGENTS.md`](AGENTS.md) — agent guidance, commands and conventions.

## How components are sourced

Everything on screen is composed from installed blocks and primitives; custom code stays thin.

```bash
# Panelo UI free items, UI SDK edition (already installed)
bunx --bun shadcn@latest add @panelo/<item>

# Bklit UI chart (registered, nothing installed yet — ADR 0007)
bunx --bun shadcn@latest add @bklit/<chart>
```

Installed Panelo items: `dashboard-pages-16`, `sidebars-4`, `tables-1`, `tables-2`, `tables-3`, `settings-1`, `sales-trend`, `trends-chart`, `activity-heatmap`, `pie-chart`.

Imported by app routes: Panelo `RecordsTable` (`blocks/tables/two`) in six list screens, `PieChart` (`blocks/charts/pie-chart.tsx`) on Project home and Charts, and `ThemeToggle` / `flipTheme` (`blocks/dashboard-pages/sixteen/parts.tsx`) in the shell. The rest of `src/components/panelo-ui/blocks/` is installed reference kit, not imported.

Patched Panelo and shadcn files carry local edits — re-check them after any `shadcn add --overwrite` (full list in [`docs/SCREENS.md`](docs/SCREENS.md) → "Patches to Panelo files"):

- `blocks/tables/two/records-table.tsx`: optional `description`, `actions` and `headingLevel` (`"h1"` / `"h2"`) props, Invite/Share cluster only when `onShare` is passed, wrapping row heights (`h-auto min-h-[42px]` / `min-h-[41px] py-1.5`) instead of fixed heights, higher-contrast text levels and invisible `before:` hit areas (≥ 24 px) for the row checkbox and drag handle.
- `blocks/dashboard-pages/sixteen/parts.tsx`: `getBoundingClientRect()` instead of the unused `offsetHeight` expression in `flipTheme`.
- `panelo-ui/ui/dialog.tsx`, `sheet.tsx`, `button.tsx`, `toggle.tsx`, `tabs.tsx` and `ui/button.tsx`, `switch.tsx`: `overscroll-contain` on dialog and sheet content; explicit transition property lists instead of `transition-all` (Phase 3). `ui/button.tsx`'s `link` variant uses `text-alm-blue`; `ui/badge.tsx` and `ui/separator.tsx` were removed in Phase 4 as unused (the remaining `src/components/ui/` primitives are all imported).

Interaction and accessibility rules from the Phase 3 review ([`docs/adr/0008`](docs/adr/0008-phase-3-interface-review-fixes.md)): text links use `text-alm-blue` (never `text-primary`), `--destructive` is `#b42318` light / `#f28b82` dark, reduced motion is handled by a global reset in `src/app/globals.css`, dialogs keep their root mounted with a form child that unmounts on close, and `AppShell` handles scroll and focus on route changes.

Phase 4 rules ([`docs/adr/0009`](docs/adr/0009-phase-4-iteration-and-review-fixes.md)): the touch baseline in `globals.css` (`touch-action: manipulation`, `overscroll-behavior: none`, no tap highlight or callout on buttons), `viewport` export with light/dark theme colours, `h-dvh` shell root (no `viewport-fit=cover`), shared helpers `IconTile` / `pluralize` / `formatNumber`, copy reading `workspace.name` / `project.name` from `useApp()`, `activeSprint()` returning only an `active` sprint, a generic "Item" tab title for browser-created items, and CI (`.github/workflows/check.yml`) running `check`, `lat:check` and `build` on every push and pull request.

Bklit UI was **not installed** in Phase 2: its Gantt and gauge pull dozens of files plus `motion`, `d3-shape` and `@number-flow/react`. Charts use Panelo `PieChart` and token-driven SVG/CSS, and `@bklit` stays registered for later ([`docs/adr/0007`](docs/adr/0007-phase-2-chart-and-route-adjustments.md)). Cilo is deliberately not used: its registry only supports shadcn projects on Base UI, while this project runs on the UI SDK base.

## Checks

| Command             | Result after Phase 4                                                                                            |
| ------------------- | --------------------------------------------------------------------------------------------------------------- |
| `bun run check`     | 146 files correctly formatted; 121 files with no warnings, lint errors or type errors                           |
| `bun run build`     | Succeeds on the Bun runtime: 50 static pages, including the 26 item pages + partial prerender of `/items/[key]` |
| `bun run lat:check` | Passes                                                                                                          |

CI: `.github/workflows/check.yml` (name `check`) runs `bun install --frozen-lockfile`, `bun run typegen`, `bun run check`, `bun run lat:check` and `bun run build` on every push and pull request with Node 26, Bun 1.5.0 and `actions/checkout@v7` / `actions/setup-node@v7`. The first run failed on the generated `LayoutProps` type because `check` ran before any Next.js build; the `bun run typegen` step fixed it and the workflow is green on `master`.

The screens were verified manually against `bun run dev` with headless Chrome in Phase 2, re-audited in Phase 3 on the production build (`bun run start`) across 66 page-configurations (22 URLs × light 1440×900, dark 1440×900, light 320×800): 0 page errors, 0 contrast failures, 0 horizontal overflow, 0 unnamed real controls, clean heading outlines, plus keyboard walks, route-change scroll/focus and dialog focus restore. Phase 4 added worst-case-data, mobile-baseline and overlay-interruption passes plus a two-axis code review (Standards 7 findings, Spec 4 findings, all addressed — see the [Phase 4 record](docs/reviews/2026-12-27-phase-4-passes-and-code-review.md)). A closing verification on the production build then re-audited on Firefox 162 (30 page-loads) and WebKit / Safari 27.2 UA (52 page-loads: light 1440×900, persisted dark, narrow 390×844) with 0 errors, 0 contrast failures and 0 overflow; exercised the 200 % zoom equivalent (720×450 CSS at DPR 2, which surfaced and fixed truncated item-type labels via a container query), touch-phone emulation (390×844, DPR 3, which surfaced and fixed a 13 px mobile Key field), `dir=rtl` overflow on 22 routes, the Chromium accessibility tree (24 states, 0 unnamed controls) and `prefers-reduced-motion: reduce`. Real screen readers, a physical phone, actual macOS/iOS Safari, a real 1,000-row dataset and an RTL locale remain unverified. The audit and interruption scripts were temporary and live outside the repository; no automated browser tests are committed.

## Known limits

- In-memory state resets on reload; only `panelo:theme` persists. No auth, uploads, network calls or API routes.
- The project switcher and `New project` are cosmetic; created projects appear in the switcher but the data stays Mistral's.
- Invite, document download, GitLab data, notifications, admin settings and project defaults are simulated.
- Routes are flat (no `/projects/[id]`); sidebar submenus are left for the friend to design. Bklit charts are not installed.
- Items created in the browser have a client-only key, so their browser tab title is the generic "Item" until a backend supplies metadata; seed keys keep `<key> · <title>`.
- Inputs have no `maxLength` in the mock, and the table shows 10 rows per page, so a real 1,000-row dataset has not been exercised.
- Accessibility and mobile behaviour are verified with headless Chromium, Firefox and WebKit (Playwright), the Chromium accessibility tree and touch-phone emulation only; real screen readers, a physical phone (tap, software keyboard, notch/safe areas, real iOS zoom), actual macOS/iOS Safari and an RTL locale remain unverified ([Phase 3 record](docs/reviews/2026-12-27-phase-3-better-interface.md), [Phase 4 record](docs/reviews/2026-12-27-phase-4-passes-and-code-review.md)). 200 % zoom was checked as its CSS equivalent and `dir=rtl` overflows nothing, though Latin/number runs reorder. Safe areas rely on the browser's default letterboxing (`viewport-fit=cover` is not enabled).

## License notes

Panelo UI free items are MIT. The vendored `react-best-practices` skill is MIT, © Vercel Labs, commit `18e8440f8e9eebe072fe1617bf19af957e942a97` (see `SOURCE.md` next to the skill). `@outpacelabs/avatars` and `sonner` are MIT.
