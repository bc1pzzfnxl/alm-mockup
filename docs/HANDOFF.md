# Handoff — taking over the ALM mockup

You are receiving a production-looking, **UI-only** mockup of an ALM (Application Lifecycle Management) dashboard: workspace **Atlas**, project **Mistral**, signed-in user `ines@atlas.test`. Every screen in the sidebar and top bar exists and behaves like the real product, but nothing is persisted or fetched: the data is typed seed data in `src/data/`, state lives in memory in a React context, and a reload resets the demo.

This guide is the practical path from "running locally" to "wired to my backend". `docs/SCREENS.md` is the route-by-route map you will consult constantly; `docs/WORKFLOW.md` (French) explains how the project was built and how it is reviewed. `GLOSSARY.md` has the vocabulary.

## 1. What you receive

- **20 static page routes + 1 dynamic route `/items/[key]` (prerendered for the 26 seeded items) + the 404 page** — 21 `page.tsx` files under `src/app/(app)/` plus `src/app/not-found.tsx`. Every sidebar entry, the four home KPI cards, the command palette and the account menu land on a real screen.
- **A complete app shell**: top bar (logo, `Go to…` command palette on `⌘K`, theme toggle, Administration, New project, account menu), navy sidebar in three groups (Overview, Work, Governance) that fits a 1366×768 viewport, collapsing to a 60 px rail, mobile sheet, and a `New project` dialog.
- **A client store** (`src/components/alm/app-provider.tsx`) holding 26 items across four types (6 requirements, 12 tasks, 3 defects, 5 test cases — `TA-4` … `TA-44` including `TA-15A`), 3 sprints, 3 releases, 11 revisions, 8 documents, 6 acceptance tests, 6 sign-offs, 2 GitLab repositories with 2 open merge requests and 7 commits, 6 specification sections, 5 wiki pages, 17 activity entries, with twelve actions (create, edit, delete, move, run, approve, invite, add document, plan release, …).
- **The original design direction**: navy sidebar, indigo accent, cool-gray canvas, white cards, colour-coded item types, Inter + Geist Mono, light default and dark toggle.
- **Docs**: `README.md`, `docs/SCREENS.md`, `docs/HANDOFF.md` (this file), `docs/WORKFLOW.md` (French), `docs/adr/0001`–`0007`, `GLOSSARY.md`, `lat.md/` (architecture + screens knowledge graph), `AGENTS.md`, `docs/reference/` (the two screenshots of the old UI).

| Layer     | Choice                                                                                                                |
| --------- | --------------------------------------------------------------------------------------------------------------------- |
| Framework | Next.js 16.5.3 (App Router, Turbopack, `cacheComponents`) · React 19.3.1                                              |
| Language  | TypeScript strict                                                                                                     |
| Styling   | Tailwind CSS 4.3.3 · shadcn/ui on the `ui-sdk` base (`ui-sdk-nova`)                                                   |
| Blocks    | Panelo UI free items, UI SDK edition (`@panelo/<item>`)                                                               |
| Add-ons   | `sonner` 2.0.8 (toasts), `@outpacelabs/avatars` 0.6.0 (deterministic avatars), `@keyline-icons/react`, `lucide-react` |
| Runtime   | Bun 1.5.0 (`bun --bun next …`)                                                                                        |
| Checks    | Vite+ 1.12.0 (`bun run check` → `vp check`: Oxfmt + Oxlint type-aware + tsrs typecheck)                               |
| Tooling   | pzz 1.3.0 (portless, lat.md, env.style, Tear, TLA, Wish), vendored Vercel `react-best-practices` skill                |

## 2. Quick start

```bash
bun install
bun run dev          # http://localhost:3000
```

| Script                                                     | What it does                                                                                    |
| ---------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `bun run dev` / `build` / `start`                          | Next.js dev server, production build, production server — all on the Bun runtime                |
| `bun run check`                                            | Format + lint + typecheck in one pass (`vp check`); `bun run check -- --fix` applies safe fixes |
| `bun run typecheck`                                        | TypeScript only (`vp check --no-fmt --no-lint`)                                                 |
| `bun run lint` / `bun run format` / `bun run format:check` | Individual Vite+ passes                                                                         |
| `bun run lat:check`                                        | Validates the `lat.md/` knowledge graph                                                         |
| `bun run dev:portless`                                     | Optional named local URL through portless                                                       |

## 3. What is real vs simulated

| Area            | Real in the mockup                                                                                                                          | Simulated, memory-only or absent                                                                                                                          |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Routing & shell | Every route, command palette (`⌘K`), active nav state, mobile sheet, sidebar collapse, project switcher dropdown                            | The switcher and `New project` do not change the data: created projects appear in the list with a toast, but every screen still shows Mistral's seed      |
| Items           | Create (`/items/new`), edit (`/items/[key]`), delete with confirmation, revision history, validation, type switch, toasts, activity entries | Nothing survives a reload; keys come from `nextItemKey` in the browser (no uniqueness guarantee beyond the in-memory list)                                |
| Lists & tables  | Search, filters, saved views, sort, pagination (10 rows), CSV export of the visible rows (`RecordsTable`), row click to open                | Data is the client-side seed array; no server pagination or real export endpoint                                                                          |
| Planning        | Backlog ↔ sprint moves, board status moves, release creation, sprint cards and progress                                                     | Sprints are read-only; no drag-and-drop on the board; trends on `/charts` are period presets                                                              |
| Quality         | Acceptance-test run result sheet (`passed` / `failed` / `not-run`), sign-off approve/reject with note, requirement coverage                 | No traceability matrix editor; sign-off decisions are not authorised                                                                                      |
| Workspace       | Invite member, documents table, download sheet, wiki search, admin settings form, account settings (theme, notifications, defaults)         | Invitations send no email; downloads produce no file; notifications, admin settings and project defaults show a toast only; GitLab is read-only seed data |
| Theme           | Light/dark via `html.dark`, synced between the top bar toggle and `/settings`                                                               | Only the theme persists: `localStorage["panelo:theme"]` (read before first paint by an inline script in `src/app/layout.tsx`)                             |
| Auth & network  | —                                                                                                                                           | No auth, no API routes, no server actions, no `fetch`, no uploads, no GitLab calls                                                                        |

`DEMO_NOW = "2026-12-27T10:00:00Z"` (`src/data/workspace.ts`) is the fixed clock: new revisions, activity entries and run dates use it, Project home's days-left figure and the releases Today line derive from it, and the create/edit form previews its date with it.

## 4. File map

```text
src/
  app/
    layout.tsx                 Root layout: fonts, metadata, viewport, pre-paint theme script
    not-found.tsx              Standalone 404 card (outside the shell)
    globals.css                ALM tokens, light/dark, Panelo tone tokens, touch baseline, reduced-motion reset
    icon.svg                   App icon
    (app)/
      layout.tsx               AppProvider > AppShell > page + Toaster
      page.tsx                 / (Project home)
      requirements/ tasks/ defects/ test-cases/   Item lists -> ItemsListView
      items/new/page.tsx       Create form (reads ?type= in Suspense)
      items/[key]/page.tsx     Item detail/edit: generateStaticParams, generateMetadata, Suspense
      backlog/ board/ activity/ charts/ releases/ acceptance-tests/
      specification/ documents/ impact-and-sign-offs/ gitlab/ access/ wiki/ admin/ settings/
  components/
    alm/
      app-provider.tsx         Client store: state + 12 actions (useApp)
      app-shell.tsx            Top bar, sidebar (NAV_GROUPS), mobile sheet, palette, New project dialog
      page-header.tsx          PageHeader (eyebrow/crumbs/back/title/badge/description/actions)
      item-meta.tsx            Type/status/priority/result/activity metadata, pills and IconTile
      person-avatar.tsx        PersonAvatar (GradientAvatar seeded by email)
      ui.tsx                   Panel, StatCard, ProgressBar, EmptyState, CardLabel
      views/                   18 view components, one per screen family (see docs/SCREENS.md)
    ui/                        shadcn primitives on the UI SDK base (button, command, dialog, input,
                               input-group, label, skeleton, sonner, switch, textarea)
    panelo-ui/                 Panelo UI free items (ui/, blocks/, hooks/, lib/) — patched, see §7
  data/                        Typed seed: types.ts, workspace.ts, items.ts, work.ts, index.ts
  lib/                         format.ts (UTC dates, pluralize), items.ts (domain helpers, formatNumber, activeSprint)
docs/                          SCREENS.md, HANDOFF.md, WORKFLOW.md (FR), adr/, reviews/, reference/
.github/workflows/             check.yml (CI: check, lat:check, build), wish-lock.yml (pzz)
lat.md/                        Knowledge graph: architecture.md, screens.md
```

## 5. Replace the seed with your backend

The mock was built so the presentation stays and only the data layer moves. Work route by route, not everywhere at once.

1. **Keep the types.** `src/data/types.ts` (`Item`, `ItemDraft`, `Revision`, `Sprint`, `Release`, `ActivityEntry`, `DocumentRecord`, `AcceptanceTest`, `SignOff`, `GitLabRepo`, `GitLabCommit`, `SpecSection`, `WikiPage`, `Person`, `Workspace`, `Project`) is the shape your backend should return. Change a type only when your API really differs, and update seed + views in the same change.
2. **Pick a route in `docs/SCREENS.md`.** The master table gives its seed state and its backend hook; the screen note gives the interactions and edge states.
3. **Choose the read seam.**
   - _Server component first_ for read-heavy, shareable pages: turn `src/app/(app)/<route>/page.tsx` (or a server child) into an `async` component that fetches your API and passes plain props to a client presentational component. Pages without a page file of their own are thin wrappers around one view today.
   - _Or keep `useApp()`_ and make `AppProvider` your client cache: initialise it from data fetched in a server layout, and refresh it after mutations. This is the smaller change for cross-screen state (items appear on home, board, backlog, charts and the palette at once).
   - Some values are still static seed slices in the provider even though they are "read": `sprints`, `gitlabRepos`, `gitlabCommits`, `specSections`, `wikiPages` have no setters.
4. **Add loading and error states.** Add `loading.tsx` and `error.tsx` next to the route's `page.tsx` (the app has none yet because nothing is async). `/items/[key]` already streams a skeleton through `Suspense`; decide whether to keep `generateStaticParams` over the seed or render item pages dynamically, and keep the in-app `Item not found` state for unknown keys. The global 404 is `src/app/not-found.tsx`.
5. **Move the mutations.** Each action in `src/components/alm/app-provider.tsx` is a seam: replace its body with your API call (optimistic update or await + `router.refresh()`), keep the toast and navigation behaviour the views expect, and let the server own keys, timestamps, revisions and activity entries. Use the table below; the same table with side effects is in `docs/SCREENS.md`.
6. **Remove what you replaced.** Delete the seed slice and its import from `app-provider.tsx` / views, or keep it as a test fixture under another folder. Replace `DEMO_NOW` with real timestamps: `daysBetween` takes the two clock dates as arguments, and `app-provider.tsx`, `home-view.tsx`, `releases-view.tsx` and `item-form-view.tsx` read `DEMO_NOW` today (`charts-view` does not).
7. **Two places need special care:**
   - `nextItemKey(items, "TA")` previews the next key in the browser. Once keys come from the server, show the key returned by `POST` (or reserve it with an endpoint) instead of a client-side guess.
   - `/items/new?type=` is read once at mount (`useSearchParams()` inside `Suspense`); navigating to the same page with another `type` does not reset the form.
8. **Keep `docs/SCREENS.md` true.** Update the "Backend hook" column and the screen note as each route is wired.

### Action → endpoint table

| `useApp()` action                               | Suggested endpoint                         | Notes                                                                                                                                 |
| ----------------------------------------------- | ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------- |
| `createItem(draft)`                             | `POST /projects/:id/items`                 | Server assigns key, `revision: 1`, timestamps, `reporterId`, first revision row, activity entry; test cases start `result: "not-run"` |
| `updateItem(key, draft, reason)`                | `PUT /items/:key`                          | Creates revision `N+1`; reason is required; activity entry `updated`                                                                  |
| `deleteItem(key)`                               | `DELETE /items/:key`                       | Removes item and revisions; activity entry `deleted`                                                                                  |
| `setItemStatus(key, status)`                    | `PATCH /items/:key` `{ status }`           | Board and item form; no revision; activity entry `moved`                                                                              |
| `setItemSprint(key, sprintId \| null)`          | `PATCH /items/:key` `{ sprintId }`         | Backlog and sprints; `null` = backlog; no revision                                                                                    |
| `setAcceptanceStatus(id, status)`               | `PATCH /acceptance-tests/:id` `{ status }` | Sets `lastRunAt`; feeds requirement coverage on home and charts                                                                       |
| `decideSignOff(id, decision, note?)`            | `POST /sign-offs/:id/decision`             | `{ decision: "approved" \| "rejected", note? }`; idempotent, authorised server-side                                                   |
| `addDocument({ name, kind, section })`          | `POST /projects/:id/documents`             | Starts at `v1`                                                                                                                        |
| `logDocumentDownload(document)`                 | `POST /documents/:id/download`             | Return a signed URL or file; log the download                                                                                         |
| `addProject({ name, key, description })`        | `POST /workspaces/:id/projects`            | Today only the switcher list changes                                                                                                  |
| `inviteMember({ email, role })`                 | `POST /workspaces/:id/invitations`         | Role is `Administrator`, `Author`, `Reviewer` or `Viewer`                                                                             |
| `addRelease({ version, name, theme, endDate })` | `POST /projects/:id/releases`              | Validation (version format, unique, future date) is in the dialog — repeat it server-side                                             |

Outside the store: `/admin` general settings → `PATCH /workspaces/:id`; `/settings` notifications and defaults → `PATCH /me/preferences`; the theme stays in `localStorage["panelo:theme"]`.

## 6. Add a sidebar entry and a route

1. **Sidebar entry** — in `src/components/alm/app-shell.tsx`, add `{ href: "/<route>", label: "<Label>", icon }` to the right group of `NAV_GROUPS` (`Overview`, `Work`, `Governance`, `Workspace`; icons come from `@keyline-icons/react`). Utility pages without a sidebar entry go in `UTILITY_PAGES` (`/admin`, `/settings`). The command palette reads both lists automatically.
2. **Active state** — routes match by prefix; item-detail aliases are handled in `isActive` (`/items/new` → Backlog and sprints; `/items/[key]` → the list matching the item's type). Extend it only if your route needs it.
3. **Page** — create `src/app/(app)/<route>/page.tsx` with `metadata` and render a view (wrap in `Suspense` if it reads `useSearchParams`). The `(app)` layout already provides `AppProvider`, `AppShell` and the `Toaster`.
4. **View** — create `src/components/alm/views/<name>-view.tsx` (`"use client"` if it calls `useApp()`), open with `PageHeader`, compose `Panel`, `StatCard`, `RecordsTable` and Panelo primitives, and use tokens only.
5. **Data** — read through `useApp()`; extend `src/data/types.ts` and the seed, then add an `AppProvider` action if the screen mutates state.
6. **Docs** — add the route to `docs/SCREENS.md` (master table + screen note), and to `lat.md/screens.md` when behaviour or constraints change.

## 7. Add a Panelo or shadcn item

```bash
bunx --bun shadcn@latest search @panelo -q "<need>"
bunx --bun shadcn@latest view @panelo/<item>
bunx --bun shadcn@latest add @panelo/<item>
bunx --bun shadcn@latest add <shadcn-primitive>
```

- Registries in `components.json`: `@panelo` → `https://www.paneloui.com/r/{name}.json`, `@bklit` → `https://bklit.com/r/{name}.json`. Always take the **UI SDK edition** (`@panelo/<item>`), never `-base`. Cilo is not registered: it only supports Base UI shadcn projects and its registry rejects UI SDK projects.
- Panelo items land in `src/components/panelo-ui/`; replace their demo data with `useApp()` data, remove demo text and palettes, and keep colours on tokens.
- **Patched Panelo files** — re-check them after any re-add or `--overwrite` (details in `docs/SCREENS.md` → "Patches to Panelo files"):
  - `src/components/panelo-ui/blocks/tables/two/records-table.tsx`: optional `description`, `actions` and `headingLevel` (`"h1"` default, `"h2"` under a page `h1`) props; the Invite/Share cluster renders only when `onShare` is passed; rows and wrappers use `h-auto min-h-[42px]` / `min-h-[41px] py-1.5` instead of fixed heights so two-line cells are not clipped; toolbar, view tabs, counts, headers, empty state and footer use `text-foreground/70–75` or full foreground; invisible `before:` pseudo-elements give the 13 px row checkbox and the 16×24 drag handle a ≥ 24×24 px hit area.
  - `src/components/panelo-ui/blocks/dashboard-pages/sixteen/parts.tsx`: `document.body.getBoundingClientRect()` replaces `document.body.offsetHeight;` in `flipTheme` (Oxlint `no-unused-expressions`).
  - `src/components/panelo-ui/ui/dialog.tsx`, `sheet.tsx`, `button.tsx`, `toggle.tsx`, `tabs.tsx` and `src/components/ui/button.tsx`, `switch.tsx`: `overscroll-contain` on dialog and sheet content; `transition-all` replaced by explicit property lists (Phase 3). `src/components/ui/button.tsx`'s `link` variant uses `text-alm-blue`; `src/components/ui/badge.tsx` and `separator.tsx` were removed in Phase 4 as unused.
- **Bklit UI is not installed** (ADR 0007): charts are Panelo `PieChart` plus token-driven SVG/CSS. If you need an interactive Gantt or a gauge, `bunx --bun shadcn@latest add @bklit/gantt-chart` (or `@bklit/gauge-chart`) works because `@bklit` is registered; map its colours to the ALM tokens and expect `motion` (and for the gauge `d3-shape`, `@number-flow/react`) as new dependencies.
- Installed blocks not imported by the app are reference kit (the dashboard-16 demo page, `tables-1`, `tables-3`, `sidebars-2`, `settings-1`, `sales-chart`, `trends-chart`, `activity-heatmap`). Remove them if you prefer, or reuse them.

## 8. Design tokens and theme

- All colours live in `src/app/globals.css`: light values in `:root`, dark values in `.dark`. ALM tokens: `--alm-blue #4354d2`, `--alm-teal #2f7d7a`, `--alm-amber #c7883f`, `--alm-green #2f8f6b`, `--alm-navy #161f3e`, `--alm-navy-raised #26375f`, `--alm-ink #101b35`; shadcn tokens (`--background`, `--foreground`, `--card`, `--primary`, `--border`, `--ring`, `--destructive`, `--sidebar*`, `--chart-1…5`) and the Panelo tone tokens (`--tone-*`, `--success`, `--warning`, `--info`) sit beside them.
- **Links vs fills.** Text links use `text-alm-blue` (`--alm-blue` is `#4354d2` light, `#7f8df2` dark). `--primary` (`#4354d2` light, `#4c5fe0` dark) is a fill token for buttons and active pills; as text in dark mode it measures only 3.26–3.56:1, so never use `text-primary` for links or inline text.
- **Destructive token.** `--destructive` is `#b42318` light and `#f28b82` dark (5.5:1 and 6.1:1 on their tinted backgrounds). The earlier `#c93a34` / `#e56862` failed 4.5:1; do not bring them back.
- Components read tokens (`var(--alm-teal)`, `bg-card`, `text-muted-foreground`), never raw hex — the pills in `item-meta.tsx` take tone variables. Outside the Panelo blocks, the only literal colours are the brand mark (`public/logo.svg`, `src/app/icon.svg`), the avatar palette in `person-avatar.tsx` (the project mark is token-based: `bg-white/10` with an inset ring).
- Theme mechanism: the `dark` class on `<html>`. `src/app/layout.tsx` applies it before first paint from `localStorage["panelo:theme"]`; `flipTheme`/`ThemeToggle` in `parts.tsx` and `applyTheme` in `settings-view.tsx` write the same key and `colorScheme`. Light is the default when nothing is stored. If you add `next-themes`, point both places at it and keep the key or migrate it.
- Dark mode is a full second palette (deep navy surfaces, same accent and status families), not an automatic inversion.
- **Flat surfaces, colour for meaning (ADR 0010).** `panel` (`ui.tsx`) is `rounded-xl bg-card ring-1 ring-border/70` — hairline ring, no shadow; keep shadows for overlays (dialogs, sheets, menus, popovers, toasts) and the release bar. `StatCard` is a neutral card: ink icon, muted label, tabular value, optional progress bar (its `progress.tone` is the only colour slot); no coloured top strip, no tinted tile, no hover lift. `IconTile` is the only icon tile and stays neutral; colour is reserved for type, status and priority pills, progress bars and charts. `PageHeader` eyebrows and sidebar group labels are sentence case. The sidebar is 240 px (60 px rail) in three groups (Overview, Work, Governance), 32 px rows with 1 px gaps. Keep one filled primary action per view.

## 9. Interaction and accessibility conventions

Phase 3 ran the `better-interface` review and fixed ten HIGH and six MEDIUM findings (record: `docs/reviews/2026-12-27-phase-3-better-interface.md`; rules: `docs/adr/0008-phase-3-interface-review-fixes.md`). Phase 4 added targeted passes and a two-axis code review (record: `docs/reviews/2026-12-27-phase-4-passes-and-code-review.md`; rules: `docs/adr/0009-phase-4-iteration-and-review-fixes.md`). Keep these when you change the shell, tables and forms:

- **Reduced motion is global.** `src/app/globals.css` holds `@media (prefers-reduced-motion: reduce)` setting animation and transition durations to 0.01 ms, iteration count 1, no delay and `scroll-behavior: auto` for every element and pseudo-element. New motion inherits it; do not remove the block.
- **Dialogs stay mounted.** Keep `<Dialog open={…} onOpenChange={…}>` mounted and render the form body as a child only while open (`{open ? <…Form onClose={…} /> : null}`) so fields reset on close; do not put native `autoFocus` on dialog inputs. UI SDK focuses the first field on open and restores focus to the trigger on `Escape`. The five dialogs follow this: New project (`app-shell.tsx`), New document (`documents-view.tsx`), Invite member (`access-view.tsx`), New release (`releases-view.tsx`), Delete item (`item-form-view.tsx`).
- **Route changes move scroll and focus.** `AppShell` scrolls `<main>` to top and focuses the new `<h1>` on every `pathname` change (adding `tabindex="-1"`; `main:focus, h1:focus { outline: none }` in `globals.css`). Keep this effect when you refactor navigation or add another `<main>`.
- **Table rows have two paths.** `RecordsTable` opens a row on click for pointer users, but each view puts a real `<Link>` to `/items/[key]` (item lists, Activity) or a `<button type="button">` that opens the sheet (Acceptance tests, Documents, Impact and sign-offs) in the title cell, with `stopPropagation` and a `focus-visible` ring. Every new table needs that keyboard path.
- **One `<h1>` per screen.** `PageHeader` renders it; tables on pages that already have one pass `headingLevel="h2"` to `RecordsTable` (Documents, Access, Impact and sign-offs), and on `/wiki` the article title is `<h2>` with `<h3>` sections under the `PageHeader` `<h1>`.
- **Target size.** Interactive controls are at least 24×24 px. The row checkbox (13 px) and drag handle (16×24) reach it through invisible `before:` pseudo-element hit areas; rectangle-based audits do not see them, so keep them when restyling. Standalone links keep `h-6` / `h-7` or `py-1`.
- **Small screens and touch (Phase 3 + 4).** "New project" is icon-only below `sm` (keep `aria-label="New project"` and the `hidden sm:inline` text). On `/admin`, the roles matrix is stacked role cards below `sm`, and from `sm` up a table inside a `tabIndex={0}` scroll region with `overscroll-contain`. The touch baseline lives in `src/app/globals.css`: `-webkit-tap-highlight-color: transparent`, `-webkit-text-size-adjust: 100%` and `overscroll-behavior: none` on `html`, `overscroll-behavior: none` on `body`, `touch-action: manipulation` on buttons, links and `[role=button|tab|menuitem|option]`, and `user-select: none` + `-webkit-touch-callout: none` on buttons only (text links stay selectable). The shell root is `h-dvh` (the 404 keeps `min-h-svh`) and `layout.tsx` exports `viewport` (`colorScheme: "light dark"`, theme colours `#ffffff` light / `#0b1226` dark). `viewport-fit=cover` and `env(safe-area-inset-*)` paddings are deliberately **not** enabled: the browser's default safe-area letterboxing keeps the top bar and sheets clear of a notch, and edge-to-edge would need padding on the top bar, sheets and toasts. Form fields stay at 16 px on mobile (`Input`/`Textarea` are `text-base md:text-sm`; the read-only Key preview uses `text-base md:text-[13px]`) so iOS Safari does not auto-zoom on focus; the item-type picker is a container query (`@container` fieldset, `grid-cols-2 @[33rem]:grid-cols-4`) and never truncates its labels.
- **Modals contain scroll; transitions name their properties.** `DialogContent` and `SheetContent` use `overscroll-contain`; shared buttons, toggles, tabs and switches use explicit transition property lists instead of `transition-all`.
- **Reuse the Phase 4 helpers.** Icon tiles go through `IconTile({ icon, className, iconClassName })` from `item-meta.tsx` (a quiet neutral tile: muted icon, inset ring, no per-type tint — colour stays on pills and charts); counts go through `pluralize(count, singular, pluralForm?)` from `src/lib/format.ts` ("1 item" / "2 items", "1 person" / "2 people"); KPI numbers go through `formatNumber` from `src/lib/items.ts`. Do not inline `color-mix` tiles or hand-written singular/plural checks in new copy.
- **Read names and titles from the data.** Copy, breadcrumbs, tooltips, toasts and dialog descriptions use `workspace.name` / `project.name` from `useApp()` (the only literals left are the root metadata defaults in `src/app/layout.tsx` and the seed). `generateMetadata` in `items/[key]/page.tsx` returns the generic "Item" title for keys outside `itemsSeed`, because items created in the browser have no server record yet; the in-app view still shows "Item not found" for keys that do not exist.
- **Empty and edge states.** An empty `PieChart` source shows a message ("No requirements yet. Create one to see the breakdown here." on home and charts) instead of a chart; `activeSprint(sprints)` returns only the sprint with status `active` (or `undefined`), so home shows "No active sprint" and the board defaults its scope to `All open items`.

## 10. Scripts and checks

Before you call a change done:

```bash
bun run typegen      # Next.js route types in .next/types — needed before the first check on a fresh clone
bun run check        # vp check: format, lint, types
bun run typecheck    # optional if check already ran
bun run build        # production build on the Bun runtime
bun run lat:check    # knowledge graph stays valid
```

Then run `bun run dev` and look at the screens you touched (see the checklist below). A `bun run check -- --fix` pass fixes formatting and safe lint findings automatically.

Phase 3's automated audit — headless Chrome/CDP over 22 URLs × 3 configurations (light 1440×900, dark 1440×900, light 320×800) checking rendered contrast, accessible names, labelled fields, target sizes, 320 px overflow, alt text, `aria-hidden` focusables and the heading outline, plus keyboard walks — was temporary and lives outside the repository. Phase 4's worst-case, mobile and interruption checks, and the closing cross-browser pass (Firefox 30 page-loads; WebKit 52 page-loads across light, persisted dark and narrow 390×844; Chromium at the 200 % zoom equivalent 720×450 CSS with a Tab walk; touch-phone emulation 390×844; `dir=rtl` overflow on 22 routes; accessibility tree over 24 states; `prefers-reduced-motion: reduce`) were scripted the same way outside the repository. Repeat a similar pass after UI changes; real screen readers, a physical phone and actual macOS/iOS Safari were not covered (see "Closing verification" in `docs/reviews/2026-12-27-phase-4-passes-and-code-review.md`).

CI: `.github/workflows/check.yml` (name `check`) runs on every push and pull request with Node 26, Bun 1.5.0 and `actions/checkout@v7` / `actions/setup-node@v7`: `bun install --frozen-lockfile`, `bun run typegen`, `bun run check`, `bun run lat:check` and `bun run build`. Next.js generates `LayoutProps` / `PageProps` in `.next/types` only during `next dev`, `next build` or `next typegen`, so a fresh clone must run `bun run typegen` before `bun run check` (the first CI run failed on `LayoutProps` for that reason; the workflow is green on `master` since the step was added). pzz's `wish-lock.yml` workflow stays separate. No automated browser test is committed, so the interruption checks (open/close the New document dialog, the `RecordsTable` options menu and the theme toggle mid-transition) remain a manual or temporary-script step after changing overlays, menus or the theme switch.

## 11. Known limitations and deferred work

- **Single project, flat routes.** No `/projects/[id]` segment, no workspace switching; the sidebar project switcher and `New project` are cosmetic (ADR 0006).
- **No persistence.** In-memory state resets on reload; only `panelo:theme` survives. No database, no auth, no API routes, no server actions, no `fetch`.
- **Sidebar submenus are yours to design.** The sidebar is three flat groups (Overview, Work, Governance); the items inside have no nested submenus or extra detail routes yet.
- **Simulated interactions.** Invite, document download, GitLab sync, admin settings, notifications and project defaults show a toast or a new row at most. `/items/new?type=` is read once at mount.
- **Charts.** Trends on `/charts` are deterministic period presets ending on the live value; the defect series is a preset dataset; the releases roadmap is CSS (no pan, zoom or dependencies). Bklit is not installed (ADR 0007). `/charts` is the only analytics screen; there is no per-sprint velocity history.
- **Tables.** `RecordsTable` screens keep their own bounded scroll area (`h-[calc(100svh-120px)] min-h-[560px]`); with long lists, server-side pagination will need a new prop on the patched table.
- **Releases and sprints** cannot be edited or deleted, and sprints cannot be created; sign-offs cannot be created from the UI.
- **Tests.** No automated test runner is configured; `bun run check`, `build` and `lat:check` are the gates, and CI runs them on every push and pull request (`.github/workflows/check.yml`). Phase 2 to 4 were verified manually (headless Chrome screenshots, scripted interactions, the Phase 3 audit recorded in `docs/reviews/2026-12-27-phase-3-better-interface.md` and the Phase 4 passes and code review recorded in `docs/reviews/2026-12-27-phase-4-passes-and-code-review.md`).
- **Accessibility and mobile coverage.** Verified with headless Chromium, Firefox and WebKit (Playwright), the Chromium accessibility tree and touch-phone emulation only: real screen readers (NVDA, VoiceOver, Orca), a physical phone (tap feel, software keyboard, safe areas, iOS zoom in practice, long-press selection, sticky hover), actual macOS/iOS Safari and a real 1,000-row dataset remain unverified. 200 % zoom was exercised as its CSS equivalent (720×450 viewport at DPR 2); `dir=rtl` overflows nothing but Latin and numeric runs follow bidi reordering because no RTL locale is shipped. Clean contrast and heading results are recorded for the 66 audited page-configurations, not guaranteed for new screens. Safe areas rely on the browser's default letterboxing because `viewport-fit=cover` is not enabled.
- **Created items have a generic tab title.** Items created in the browser live only in memory, so `/items/<key>` shows "Item" (rendered as "Item · ALM") in the browser tab until a backend supplies metadata; seed keys keep `<key> · <title>`.
- **Inputs have no maximum length and the table is capped.** Seed text fields have no `maxLength`, and the table view shows 10 rows per page, so a real 1,000-row dataset has not been exercised.

## 12. QA checklist for future changes

- [ ] `bun run check`, `bun run build`, `bun run lat:check` pass.
- [ ] The screen holds in its four states: populated, empty (no rows / no results / no match with a way out), loading (skeleton where async will arrive), error (message + recovery); unknown item keys show the in-app `Item not found`.
- [ ] Narrow width (390 px, down to 320 px) and 200 % zoom equivalent (720×450 CSS at DPR 2): sidebar becomes the mobile sheet, no horizontal overflow, tables scroll inside their panel, item-type labels stay intact (container query) and form fields stay ≥ 16 px on mobile.
- [ ] Keyboard only: skip link, every control reachable, visible focus ring, `Esc` closes dialogs/sheets/palette, `⌘K` works from any screen, dialogs have titles and descriptions.
- [ ] Both themes: check light and dark, contrast of body/muted text and pills, theme toggle and `/settings` stay in sync.
- [ ] Worst-case data: long titles, one-letter names, long emails, emoji, zero items, large counts (consider `/break-ui`).
- [ ] Destructive actions (delete item) still confirm; new mutations show a toast and land in the activity log.
- [ ] Overlays survive rapid input: `Escape` mid-transition, immediate reopen and bursts of open/close end in the state of the last action, and focus returns to the trigger.
- [ ] New copy reads `workspace.name` / `project.name` from `useApp()` (no typed "Atlas" or "Mistral"); counts use `pluralize` so "1 item", "1 person" and "1 sign-off" read correctly; KPI numbers use `formatNumber`; icon tiles use `IconTile`; an empty data source shows an empty-state message instead of an empty chart.
- [ ] Mobile touch baseline still holds: `globals.css` base rules and the `viewport` export are untouched, the shell root stays `h-dvh`, nothing overflows at 320 px, fields stay ≥ 16 px on mobile (no iOS focus zoom), and `viewport-fit=cover` is not enabled without safe-area paddings.
- [ ] New dialogs keep the `<Dialog>` root mounted, unmount only the form child on close and avoid native `autoFocus`; new tables give the title cell a real `<Link>` or `<button>` beside the row click; pages keep a single `<h1>` (`headingLevel="h2"` on `RecordsTable` when `PageHeader` already renders one).
- [ ] New or changed route documented in `docs/SCREENS.md`; changed behaviour reflected in `lat.md/screens.md`; decisions recorded in a new ADR in `docs/adr/`.
- [ ] Colour changes go through `src/app/globals.css` tokens, never a component-local hex; text links use `text-alm-blue`, destructive text uses `--destructive`; new motion works with the global reduced-motion reset.
- [ ] After a `shadcn add --overwrite`, re-apply the `RecordsTable` and Panelo primitive patches listed in `docs/SCREENS.md` (including the invisible ≥ 24 px hit areas that rectangle-based audits do not see).
