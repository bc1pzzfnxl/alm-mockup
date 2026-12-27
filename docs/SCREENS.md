# Screens — route, components, data and backend map

This is the working map of the ALM mockup: every route, the view that renders it, the seed state it reads, the store actions it calls, and the backend call that will replace each one. Update the master table and the screen note in the same change as any route, view or action. Companion documents: `docs/HANDOFF.md` (takeover guide), `docs/adr/0006-flat-top-level-routes.md` and `docs/adr/0007-phase-2-chart-and-route-adjustments.md` (route decisions), `docs/WORKFLOW.md` (French workflow).

**Route count.** 20 static page routes + 1 dynamic route `/items/[key]` (prerendered for the 26 seeded items) + the 404 page, i.e. 21 `page.tsx` files under the `src/app/(app)/` route group plus `src/app/not-found.tsx`.

## Overview

### App shell and route group

- `src/app/layout.tsx` — root layout: Inter (`--font-inter`) and Geist Mono (`--font-geist-mono`) through `next/font/google`, title template `%s · ALM` with default `ALM — Mistral`, and the pre-paint inline script that adds `.dark` to `<html>` when `localStorage["panelo:theme"] === "dark"`.
- `src/app/(app)/layout.tsx` — the signed-in shell: `AppProvider` wraps `AppShell`, the page, and Sonner's `Toaster`.
- `src/components/alm/app-shell.tsx` — `AppShell`:
  - **Top bar**: mobile menu button (below `lg`), ALM logo link, `Go to…` palette button with `⌘K` hint, Panelo `ThemeToggle` (`flipTheme`), `Administration` link (`md+`), `New project` button, account dropdown (`Settings`, `Administration`, `Documentation`).
  - **Desktop sidebar** (`lg+`, 252 px, collapses to a 68 px icon rail with tooltips): project switcher (Mistral + created projects + `New project…`), then `NAV_GROUPS` — Overview (`Project home`, `Specification`, `Documents`, `Charts`), Work (`Board`, `Backlog and sprints`, `Requirements`, `Acceptance tests`), Governance (`Impact and sign-offs`, `Releases`, `GitLab`, `Activity log`), Workspace (`Access`, `Wiki`) — then the workspace card (Atlas · `Administration · <job title>` → `/admin`) and `Documentation` (→ `/wiki`).
  - **Mobile sidebar**: the same `SidebarContent` inside a left `Sheet` (280 px).
  - **Command palette** (`CommandDialog`, `⌘K` / `Ctrl K`): groups Pages (`NAV_GROUPS` + `UTILITY_PAGES`: `/admin`, `/settings`), Open an item (7 most recently updated items), Actions (create a new item, new project, toggle light/dark theme).
  - **New project dialog**: name (≥ 2 characters), key (2–4 uppercase letters), description → `addProject` + toast.
  - **Active navigation rule**: `/items/new` highlights `Backlog and sprints`; `/items/[key]` highlights the list matching the item's type (requirement → `Requirements`, test case → `Acceptance tests`, task/defect → `Backlog and sprints`); other routes match by prefix.
  - `NAV_GROUPS` (exported from `app-shell.tsx`) is the single place to add a sidebar entry.
- `src/app/not-found.tsx` — standalone centred 404 card (logo, `404`, "This page is not part of the project", buttons `Back to project home` and `Open documentation`); it renders outside `AppShell`, so it has no sidebar.

### Shared building blocks

All views live in `src/components/alm/views/` and start with `"use client"` because they read state through `useApp()`.

| File                                   | Exports                                                                                                                                                                                                                                                                                               | Role                                                                                                                                            |
| -------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/components/alm/app-provider.tsx`  | `AppProvider`, `useApp`                                                                                                                                                                                                                                                                               | Client store: state, derived current user, twelve actions. See "Data source map" and "Actions → API mapping".                                   |
| `src/components/alm/app-shell.tsx`     | `AppShell`, `NAV_GROUPS`                                                                                                                                                                                                                                                                              | Top bar, sidebar, mobile sheet, palette, new-project dialog.                                                                                    |
| `src/components/alm/page-header.tsx`   | `PageHeader`, `Crumb`                                                                                                                                                                                                                                                                                 | Page title block: eyebrow or breadcrumbs, optional back link, title, badge, description, action slot.                                           |
| `src/components/alm/item-meta.tsx`     | `ITEM_TYPE_META`, `STATUS_META`, `PRIORITY_META`, `RESULT_META`, `ACTIVITY_KIND_META`, `TonePill`, `TypePill`, `StatusPill`, `PriorityPill`, `ResultPill`                                                                                                                                             | Labels, icons and colour tones (`var(--alm-*)`, `var(--destructive)`, `var(--muted-foreground)`) shared by every pill and table.                |
| `src/components/alm/person-avatar.tsx` | `PersonAvatar`                                                                                                                                                                                                                                                                                        | Wraps `@outpacelabs/avatars`' `GradientAvatar`: deterministic avatar seeded with the person's email, brand palette, decorative (`aria-hidden`). |
| `src/components/alm/ui.tsx`            | `Panel`, `StatCard`, `ProgressBar`, `EmptyState`, `CardLabel`, `panel`                                                                                                                                                                                                                                | Layout atoms: surface, KPI card with optional link and progress bar, progress bar, empty state with action, small section label.                |
| `src/lib/items.ts`                     | `ITEM_TYPES`, `ITEM_STATUSES`, `PRIORITIES`, `TYPE_HREFS`, `parseItemType`, `PRIORITY_RANK`, `STATUS_RANK`, `nextItemKey`, `countByType`, `countByStatus`, `sprintItems`, `progressOf`, `statusProgress`, `requirementCoverage`, `pendingSignOffs`, `revisionHistory`, `formatNumber`, `activeSprint` | Pure domain helpers shared by views.                                                                                                            |
| `src/lib/format.ts`                    | `formatDateTime`, `formatDate`, `formatDayMonth`, `formatRelative`, `formatRange`, `initials`, `daysBetween`                                                                                                                                                                                          | UTC, `en-GB`, deterministic formatting; relative time and day counts default to `DEMO_NOW`.                                                     |

### Panelo blocks: imported vs reference kit

Everything under `src/components/panelo-ui/` was installed by `shadcn add` and is editable in place. Only these block files are imported by app routes:

| Block file                                                                         | Imported by                                                                                                                            | What the app uses                                                                                 |
| ---------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `blocks/dashboard-pages/sixteen/parts.tsx`                                         | `app-shell.tsx`                                                                                                                        | `ThemeToggle`, `flipTheme` (top bar and palette theme action).                                    |
| `blocks/tables/two/records-table.tsx` (with `columns.tsx`, `data.ts`, `index.tsx`) | `items-list-view.tsx`, `activity-view.tsx`, `acceptance-tests-view.tsx`, `documents-view.tsx`, `access-view.tsx`, `sign-offs-view.tsx` | Generic `RecordsTable<T>`: saved views, filters, sort, search, pagination, CSV export, row click. |
| `blocks/charts/pie-chart.tsx`                                                      | `home-view.tsx`, `charts-view.tsx`                                                                                                     | Panelo `PieChart` ("Requirements by status").                                                     |

The shared Panelo primitives in `src/components/panelo-ui/ui/` (button, card, dialog, dropdown-menu, input, select, sheet, tabs, tooltip, …), `hooks/use-media.ts` and `lib/utils.ts` are used throughout.

**Reference kit, not imported by routes**: the rest of the installed Panelo demo content stays as design reference — `blocks/dashboard-pages/sixteen/` demo page (`app.tsx`, `data.ts`, `dialogs.tsx`, `index.tsx`, `overview.tsx`, `profile.tsx`, `search.tsx`, `sidebar.tsx`, `work-list.tsx`), `blocks/sidebars/two/` (Workspace Sidebar), `blocks/tables/one/` (Task Table), `blocks/tables/three/` (Audit Log), `blocks/settings/one/` (Appearance Settings), `blocks/charts/sales-chart.tsx` + `sales-data.ts`, `trends-chart.tsx` + `trends-data.ts`, and `activity-heatmap.tsx`. Removing them is safe once you confirm nothing imports them; re-adding the same registry item brings them back.

### Patches to Panelo files

Re-adding a registry item with `--overwrite` (or `shadcn add @panelo/tables-2`, `@panelo/dashboard-pages-16`) replaces the files below. Re-apply or keep these changes when you upgrade:

| File                                       | Patch                                                                                                                                                                                                                                                                                                    | Why                                                                                                                                                                                               |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `blocks/tables/two/records-table.tsx`      | Optional `description` (shown under the heading) and `actions` (rendered beside it) props. The Invite / Share / clock / duplicate cluster only renders when `onShare` is passed. Row and wrapper heights changed from fixed 41/42 px to `h-auto min-h-[42px]`, `min-h-[41px]` and `min-h-[41px] py-1.5`. | The ALM lists need a short description and a primary action (for example `New requirement`), no share cluster, and two-line cells (title + key, name + email) that were clipped at fixed heights. |
| `blocks/dashboard-pages/sixteen/parts.tsx` | `document.body.offsetHeight;` replaced with `document.body.getBoundingClientRect();` in `flipTheme`.                                                                                                                                                                                                     | Satisfies Oxlint's `no-unused-expressions`; the formatter strips a bare `void`.                                                                                                                   |

`src/app/globals.css` is project-owned: Panelo tone tokens are kept and the ALM tokens sit on top of them (see "Design constraints" in `lat.md/screens.md`).

### Verification status

Verified in Phase 2 against `bun run dev` with headless Chrome/CDP: every route captured in light mode, Project home also in dark, Home and Create item at 390×844; create-item flow (`TA-45` created, revision v1, toast, activity, sidebar highlight), `⌘K` palette, Settings dark mode (`html.dark` + `panelo:theme`), sign-off approval, new document, new release, wiki search. `bun run check` (123 files, 0 errors/warnings), `bun run build` (50 static pages including the 26 item pages + partial prerender of `/items/[key]`), `bun run lat:check` pass, no console or server errors. No automated browser tests are committed yet.

## Master table

Views live in `src/components/alm/views/`; page files live in `src/app/(app)/`. "Seed state" means fields read through `useApp()`.

| Route                   | View file                                            | Purpose                                                                                                        | Seed state read                                                                                | Actions / mutations                                                     | Backend hook                                                                                                                 |
| ----------------------- | ---------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `/`                     | `home-view.tsx`                                      | Project home: four KPI cards, active sprint, requirement mix and coverage, recent activity, team, next release | `project`, `items`, `acceptanceTests`, `sprints`, `activity`, `people`, `signOffs`, `releases` | none (links only)                                                       | `GET /projects/:id/overview` (counts, sprint, coverage, activity, members, next release) or compose from the endpoints below |
| `/requirements`         | `items-list-view.tsx` `type="requirement"`           | Requirement list                                                                                               | `items`, `people`, `sprints`                                                                   | none in place; `New requirement` → `/items/new?type=requirement`        | `GET /projects/:id/items?type=requirement`, plus people and sprints for lookups                                              |
| `/tasks`                | `items-list-view.tsx` `type="task"`                  | Task list                                                                                                      | `items`, `people`, `sprints`                                                                   | `New task` → `/items/new?type=task`                                     | `GET /projects/:id/items?type=task`                                                                                          |
| `/defects`              | `items-list-view.tsx` `type="defect"`                | Defect list                                                                                                    | `items`, `people`, `sprints`                                                                   | `New defect` → `/items/new?type=defect`                                 | `GET /projects/:id/items?type=defect`                                                                                        |
| `/test-cases`           | `items-list-view.tsx` `type="test-case"`             | Test case list with `Last result`                                                                              | `items`, `people`, `sprints`                                                                   | `New test case` → `/items/new?type=test-case`                           | `GET /projects/:id/items?type=test-case`                                                                                     |
| `/items/new`            | `new-item-view.tsx` → `item-form-view.tsx` (create)  | Create an item; `?type=` pre-selects the type, default task                                                    | `items` (next key), `people`, `sprints`, `releases`, `project`, `currentUser`                  | `createItem(draft)`                                                     | `POST /projects/:id/items` (server assigns key and revision 1)                                                               |
| `/items/[key]`          | `items/[key]/page.tsx` → `item-form-view.tsx` (edit) | Edit an item, read its revision history, delete it                                                             | `items`, `revisions`, `people`, `sprints`, `releases`, `project`, `currentUser`                | `updateItem(key, draft, reason)`, `deleteItem(key)`                     | `GET /items/:key` (+ revisions), `PUT /items/:key`, `DELETE /items/:key`                                                     |
| `/backlog`              | `backlog-view.tsx`                                   | Sprint cards, active and planned sprint sections, backlog; move items between sprints                          | `items`, `sprints`, `people`                                                                   | `setItemSprint(key, sprintId \| null)`                                  | `GET /projects/:id/sprints`, `GET /projects/:id/items`, `PATCH /items/:key { sprintId }`                                     |
| `/board`                | `board-view.tsx`                                     | Kanban by status with type chips and scope select                                                              | `items`, `sprints`, `people`                                                                   | `setItemStatus(key, status)`                                            | `GET /projects/:id/items`, `PATCH /items/:key { status }`                                                                    |
| `/activity`             | `activity-view.tsx`                                  | Activity log table                                                                                             | `activity`, `people`, `items`                                                                  | none                                                                    | `GET /projects/:id/activity?page=`                                                                                           |
| `/charts`               | `charts-view.tsx`                                    | Requirement mix, coverage, test pass rate, priority mix, defects opened vs resolved                            | `items`, `acceptanceTests`                                                                     | none                                                                    | `GET /projects/:id/analytics` or compute from items + acceptance tests                                                       |
| `/releases`             | `releases-view.tsx`                                  | Roadmap timeline, release cards, new release dialog                                                            | `releases`, `items`                                                                            | `addRelease({ version, name, theme, endDate })`                         | `GET /projects/:id/releases`, `POST /projects/:id/releases`                                                                  |
| `/acceptance-tests`     | `acceptance-tests-view.tsx`                          | Scenario table with a run-result sheet                                                                         | `acceptanceTests`, `items`, `people`                                                           | `setAcceptanceStatus(id, status)`                                       | `GET /projects/:id/acceptance-tests`, `PATCH /acceptance-tests/:id { status }`                                               |
| `/specification`        | `specification-view.tsx`                             | Sticky contents and the specification sections                                                                 | `specSections`, `people`                                                                       | none                                                                    | `GET /projects/:id/specification` (or a rendered document)                                                                   |
| `/documents`            | `documents-view.tsx`                                 | Document table, new document dialog, detail sheet with simulated download                                      | `documents`, `people`                                                                          | `addDocument({ name, kind, section })`, `logDocumentDownload(document)` | `GET/POST /projects/:id/documents`, `POST /documents/:id/download` (signed URL)                                              |
| `/impact-and-sign-offs` | `sign-offs-view.tsx`                                 | Summary counts, request table, decision sheet                                                                  | `signOffs`, `people`                                                                           | `decideSignOff(id, decision, note?)`                                    | `GET /projects/:id/sign-offs`, `POST /sign-offs/:id/decision`                                                                |
| `/gitlab`               | `gitlab-view.tsx`                                    | Repository cards with open merge requests, recent commits                                                      | `gitlabRepos`, `gitlabCommits`, `people`                                                       | none                                                                    | `GET /integrations/gitlab/repositories` (or sync into your own tables)                                                       |
| `/access`               | `access-view.tsx`                                    | Member table with role views and invite dialog                                                                 | `people`                                                                                       | `inviteMember({ email, role })`                                         | `GET /workspaces/:id/members`, `POST /workspaces/:id/invitations`                                                            |
| `/wiki`                 | `wiki-view.tsx`                                      | Searchable page list and article panel                                                                         | `wikiPages`, `people`                                                                          | none                                                                    | `GET /projects/:id/wiki/pages`                                                                                               |
| `/admin`                | `admin-view.tsx`                                     | Workspace general form, member list, roles and permissions matrix                                              | `workspace`, `projects`, `people`                                                              | none (local form state + toasts)                                        | `GET/PATCH /workspaces/:id`; roles matrix static or `GET /roles`                                                             |
| `/settings`             | `settings-view.tsx`                                  | Appearance, notifications, project defaults                                                                    | theme from `<html class="dark">` + `localStorage["panelo:theme"]`                              | none in the store; theme written to `panelo:theme`                      | `GET/PATCH /me/preferences` (theme can stay local)                                                                           |
| anything else           | `src/app/not-found.tsx`                              | 404 card outside the shell                                                                                     | none                                                                                           | none                                                                    | kept by Next.js                                                                                                              |

## Tier 1 screens

### `/` — Project home (`home-view.tsx`)

The flagship screen, rebuilt from `docs/reference/project-home.jpg`. `PageHeader` (eyebrow `Atlas · Project`, title `Mistral`, `Demo` pill, description, actions `Board` and `New item`). Four `StatCard`s with live counts and hints link to the type lists: Requirements (done count + covered by passing tests), Tasks (done of total in the active sprint + sprint progress bar), Defects (open · resolved), Test cases (passed · failed · not run). Then:

- **Active sprint** — first sprint with status `active`; date range, progress bar, up to five non-done items sorted by status (each links to `/items/[key]`, shows `StatusPill` and assignee avatar), `Open board` → `/board`.
- **Requirements by status** — Panelo `PieChart` over the four requirement statuses (zero values filtered out), then `Coverage by passing tests`: requirements with at least one passed acceptance test (`requirementCoverage`), progress bar and count of uncovered requirements.
- **Recent activity** — first six entries of `activity`; rows link to `/items/[key]` only when `subjectKey` matches an existing item key.
- **Project team** — all `people` with avatar, name, email, access pill; `Access` link and `Board` button.
- **Next release** — first release with status `in-progress` (else the first release): status pill, version · name, theme, target date, days left from `DEMO_NOW`, scope progress over items whose `releaseId` matches, count of pending sign-offs on those items, `Releases` link.

Edge cases: zero requirements → empty pie and 0 % coverage; no active sprint → "No active sprint"; the seed always has activity entries.

**Wiring:** one `GET /projects/:id/overview` aggregation is the natural fit, or call the list endpoints in parallel. Counts must come from the same source of truth as the list routes so the cards and lists agree.

### `/requirements`, `/tasks`, `/defects`, `/test-cases` — item lists (`items-list-view.tsx`)

One component, four routes (`<ItemsListView type=… />`). It renders the patched Panelo `RecordsTable` inside a `h-[calc(100svh-120px)] min-h-[560px]` panel with the plural type as title, a one-line description, and a `New <type>` action linking to `/items/new?type=<type>`.

- **Columns:** Title (title + mono key), Status, Priority, Assignee (avatar + name), Sprint (sprint name or `Backlog`), `Last result` (test cases only), Updated. Status, priority, assignee, sprint, result and title carry sort, filter and text values.
- **Views:** `All <plural>`, `New`, `In progress`, `In review`, `Done`; test cases add `Failed` and `Passed`.
- **Behaviour:** row click → `/items/[key]`; search, filters, sort, pagination (10 rows per page) and CSV export (`requirements`, `tasks`, `defects`, `test-cases`) come from `RecordsTable`. Empty result sets are handled by the table; the panel keeps its own bounded scroll area.

**Wiring:** `GET /projects/:id/items?type=<type>`; people and sprints are needed for labels and filter options. Either fetch all rows for the table or drive `RecordsTable` from server pages, not both.

### `/items/new` — create an item (`new-item-view.tsx` → `item-form-view.tsx`)

`src/app/(app)/items/new/page.tsx` wraps `NewItemView` in `Suspense` (panel fallback) because it reads `?type=` with `useSearchParams()`; `parseItemType` accepts `requirement`, `task`, `defect`, `test-case`, and anything else falls back to `task`. `ItemFormView` in create mode shows a `PageHeader` with a back link to `/backlog`, badge `TypePill`, and the form:

- **Key** — read-only preview from `nextItemKey(items, "TA")` (`TA-45` while `TA-44` is the highest).
- **Type** — radio cards for the four types (they change the accent, badge and hint).
- **Title*** (≥ 3 characters), **Content**, **Priority**, **Status**, **Assignee**, **Sprint** (`Backlog` + sprints), **Release** (`No release` + releases), **Reason for the change*** (≥ 3 characters).
- Validation focuses the first invalid field (`#item-title`, `#item-reason`).
- **Aside:** `First revision` live preview (author = current user, date = `DEMO_NOW`, summary `Item created`, reason or placeholder) and `What happens on save`.
- **Submit:** `createItem(draft)` → toast `<key> created` → `router.push("/items/<key>")`; `Cancel` → `/backlog`. Test cases are created with `result: "not-run"`.
- Edge cases: no URL parameter → task; invalid `?type=` → task.

**Wiring:** `POST /projects/:id/items` with the `ItemDraft` fields plus `reason`; let the server assign the key, timestamps and revision 1, and return the created item so the redirect uses the real key. `/items/new?type=` is read once at mount.

### `/items/[key]` — item detail and edit (`items/[key]/page.tsx` → `item-form-view.tsx`)

The server page exports `generateStaticParams` (all 26 seed keys), `generateMetadata` (title `<key> · <title>` or `Item not found`) and reads `params` inside `Suspense` with a skeleton fallback, so `/items/[key]` is a dynamic route with partial prerendering.

- **Found:** `PageHeader` breadcrumb `Atlas / Mistral / <plural> / <key>`, title + `TypePill`, meta line (key, `Revision N`, `Last updated …`, `Reported by …`), the same form pre-filled, preview note `Saving creates revision N+1`, `Save changes` → `updateItem(key, draft, reason)` + toast `<key> updated` (no navigation), `Cancel` → the item page.
- **Aside:** `Revision history` from `revisionHistory(item, revisions)` — newest first, `vN` bubble, `Current` marker, summary, quoted reason, author avatar, date. `revisionHistory` synthesises missing older revisions for seed items that only carry their latest ones.
- **Aside:** `Danger zone` → `Delete item` → confirmation `Dialog` (`Delete <key>?`) → `deleteItem(key)` + toast + redirect to the list of the item's saved type (`TYPE_HREFS`).
- **Unknown key:** `PageHeader` `Item not found` + `EmptyState` "This item is not in the project" with `Back to the backlog`. This is an in-app state, not the 404 page.

**Wiring:** `GET /items/:key` including its revisions; `PUT /items/:key` returns the new revision; `DELETE /items/:key`. Keep the in-app not-found state for unknown keys.

### `/backlog` — Backlog and sprints (`backlog-view.tsx`)

`PageHeader` with `New task` → `/items/new?type=task`. Three sprint cards (name, status pill, date range, goal, progress; the active card has a primary ring). Then one section per active sprint and per planned sprint (rows: type tile, key, title link, status pill, priority pill, assignee avatar, and a sprint `DropdownMenuRadioGroup`), then the `Backlog` section for items with `sprintId === null`. Choosing a sprint or `Backlog` in the row menu calls `setItemSprint(key, sprintId | null)` and shows a toast (`<key> moved`); the item's `updatedAt` becomes `DEMO_NOW` and an activity entry `Moved to <sprint>` / `Moved to the backlog` is added. The completed sprint appears only as a card.

**Wiring:** `GET /projects/:id/sprints` + items; `PATCH /items/:key { sprintId }` returns the updated item; sprints are read-only in the mock (no create-sprint action).

### `/board` — Board (`board-view.tsx`)

`PageHeader` with `New task` and the view controls: type chips `All types`, `Requirements`, `Tasks`, `Defects`, `Test cases` (`aria-pressed`), and a scope `Select` — active sprint (default) or `All open items` (every item whose status is not `done`). Four columns by status (`New`, `In progress`, `In review`, `Done`) with counts; cards sorted by priority rank then key, each with type icon, key, title link, priority pill, assignee avatar and a card menu (`Open details`, move to a status). Moving calls `setItemStatus(key, status)` + toast and logs `Moved to <status>`; an empty column says "Nothing here. Move a card in or create a new item." Footer: "Showing N items from `<sprint>`" or "across the project". With scope `All open items`, the `Done` column is empty by design.

**Wiring:** `PATCH /items/:key { status }`; there is no drag-and-drop yet, moves go through the card menu (a DnD layer can call the same action).

### `/activity` — Activity log (`activity-view.tsx`)

`RecordsTable` over `activity` with columns `When` (formatted timestamp), `Activity` (subject · detail with kind icon), `Type` (kind), `Actor`, `Reference`; views `All entries`, `Created`, `Changes` (`updated`, `moved`, `deleted`), `Sign-offs`, `Releases`; filters on kind and actor; sort and search; CSV export `activity-log`. Row click opens `/items/[key]` only when `subjectKey` is an existing item key.

**Wiring:** `GET /projects/:id/activity` (paginated); the mock keeps 17 seed entries and prepends new ones with `DEMO_NOW`.

### `/charts` — Charts (`charts-view.tsx`)

`PageHeader` with a period `Select` (`Last 30 days` default, `Last 90 days`). Cards:

- **Requirements by status** (`PieChart`) and **coverage** progress bar (live from `items` + `acceptanceTests`).
- **Test pass rate** — live `passed / (passed + failed)` percentage and bar, counts passed / failed / not run, and a small inline SVG weekly trend. The trend points are deterministic presets per period (`58…67` for 30 days, `52…67` for 90 days) that end on the seed pass rate (67 %).
- **Items by priority** — live horizontal bars for `critical`, `high`, `medium`, `low`.
- **Defects opened vs resolved** — grouped bar chart with legend and an `sr-only` figcaption; the weekly series is a deterministic dataset per period (`W1–W4` / `W1–W8`).
- The period selector only switches the two deterministic series; the live cards ignore it.

**Wiring:** compute the live cards client-side from items + acceptance tests, or expose `GET /projects/:id/analytics`; replace the preset trend datasets with real time series grouped by week.

### `/releases` — Releases (`releases-view.tsx`)

`PageHeader` with `New release`. A CSS roadmap timeline computes month segments across the earliest start and latest end, draws a `Today` line at `DEMO_NOW`, and one bar per release with a progress fill, legend and `aria-label` per bar. Then one card per release: version · name, status pill, theme, date range, scope progress (`progressOf` over items with that `releaseId`), counts of requirements / test cases / defects in scope, and `Released on …` or `Target date …`.

`New release` dialog: version (`x.y`, unique), name (≥ 2 characters), theme, target date (default `2027-03-13`, must be after 2026-12-27). `addRelease` creates a `planned` release starting on 2026-12-27, appends it to `releases`, logs `Release <version> planned` and shows a toast; the card and the timeline pick it up. Releases cannot be edited or deleted.

**Wiring:** `GET /projects/:id/releases` with scope counts; `POST /projects/:id/releases`.

### `/acceptance-tests` — Acceptance tests (`acceptance-tests-view.tsx`)

`RecordsTable` with columns `Scenario` (title + key `AT-n`), `Requirement` (linked requirement), `Status` (`Passed` / `Failed` / `Not run`), `Owner`, `Last run` (`Never run` when null); views `All scenarios`, `Passed`, `Failed`, `Not run`; CSV export `acceptance-tests`. Row click opens a right `Sheet` (420 px): `ResultPill`, title, linked requirement, scenario text, owner, last run, and three buttons — `Mark as passed`, `Mark as failed`, `Reset to not run` (the current state's button is disabled). Calling one runs `setAcceptanceStatus(id, status)` (sets `lastRunAt` to `DEMO_NOW`, or `null` for `not-run`), logs an activity entry `Acceptance test marked as …` against the linked requirement and shows a toast.

**Wiring:** `GET /projects/:id/acceptance-tests` and `PATCH /acceptance-tests/:id { status }`; passing results feed requirement coverage on Project home and Charts.

## Tier 2 screens

### `/specification` — Specification (`specification-view.tsx`)

`PageHeader` (badge `v3`). Two columns: a sticky `Contents` panel with anchor links to each section (number, title, status dot) and one panel per section: number tile, title, status pill (`Approved`, `In review`, `Draft`), owner (avatar + name), updated date, paragraphs and optional bullets. Each section's `id` is the anchor target. Read-only.

**Wiring:** `GET /projects/:id/specification` (sections with owner, status, updatedAt, paragraphs, bullets) or render the agreed document from `/documents`.

### `/documents` — Documents (`documents-view.tsx`)

`RecordsTable` with columns `Name` (revision under the name), `Kind`, `Section`, `Author`, `Updated`; views `All documents`, `Markdown`, `PDF`, `Baselines` (section `Baselines`), newest first; CSV export `documents`. Row click opens a right `Sheet` with name, kind, revision, size, author, updated, section and a `Download` button: `logDocumentDownload(document)` bumps the document's `updatedAt` to `DEMO_NOW`, logs `Document downloaded` and shows a toast — the sheet states "The download is simulated; the activity log is updated." `New document` dialog: name, kind (`Markdown`, `PDF`, `DOCX`, `XLSX`), section (`Specification`, `Requirements`, `Notes`, `Baselines`, `Impact`, `Sign-offs`, `Quality`, `Releases`) → `addDocument` (revision `v1`, author = current user, size `—`) + toast; the row appears at the top of the current view when it matches.

**Wiring:** `GET /projects/:id/documents`, `POST /projects/:id/documents`, and a real download endpoint returning a signed URL (log the download server-side).

### `/impact-and-sign-offs` — Impact and sign-offs (`sign-offs-view.tsx`)

Three summary panels computed live from `signOffs` (seed: Pending 2, Approved 3, Rejected 1), then `RecordsTable` (`Sign-off requests`) with columns `Item` (title + item key), `Impact` (`Low` / `Medium` / `High`), `Requested from`, `Status`, `Requested`; views `All requests`, `Needs decision`, `Approved`, `Rejected`; CSV export `sign-offs`. Row click opens a right `Sheet`: status pill, title, summary, impact, requester (avatar, name, job title, email), requested on, summary block, decision note when present. While `pending`: a note `Textarea` and `Approve sign-off` / `Reject` buttons → `decideSignOff(id, decision, note)` sets the status and `decidedAt`, stores the note, logs `Sign-off approved|rejected` against the item, closes the sheet and shows a toast. Once decided the sheet is read-only.

**Wiring:** `GET /projects/:id/sign-offs`, `POST /sign-offs/:id/decision { decision, note }`; approving must be idempotent and authorised server-side.

### `/gitlab` — GitLab (`gitlab-view.tsx`)

Two repository cards (name, description, default branch, last activity date, linked item count, open merge requests with id, title, branch, author and a link to the linked item) — seed: 2 repositories, 2 open merge requests in the first, none in the second — then a `Recent commits` list (short sha, message, item link when `itemKey` is set, repository name, author, date). Read-only; nothing is fetched from GitLab.

**Wiring:** a backend integration (OAuth app or webhook sync) that stores repositories, merge requests and commits and exposes `GET /integrations/gitlab/repositories` and `GET /integrations/gitlab/commits`, linked to items by key.

### `/access` — Access (`access-view.tsx`)

`PageHeader` with `Invite member`. `RecordsTable` with columns `Name` (avatar, name, email), `Access`, `Job title`, `Last active`; views `All members` (sorted by name) and one per role (`Administrator`, `Author`, `Reviewer`, `Viewer`); CSV export `members`. `Invite member` dialog: email + role → `inviteMember({ email, role })` appends a person whose name is derived from the email local part, job title `Invited member`, `lastActive = DEMO_NOW`, logs `Invited as <role>` and shows `Invitation sent to <email>`; no email is sent.

**Wiring:** `GET /workspaces/:id/members`, `POST /workspaces/:id/invitations { email, role }`.

### `/wiki` — Wiki (`wiki-view.tsx`)

Two columns: a sticky panel with a search `Input` (`Search wiki pages`) and the filtered page list (title, excerpt, updated date, `aria-current` on the selected page), and the article panel (tags, title, author avatar + name + updated date, sections with headings and body). Search matches title, excerpt, tags and section headings/bodies, case-insensitive; when nothing matches, the list shows a no-match message with a `Clear search` button. Read-only, 5 seed pages.

**Wiring:** `GET /projects/:id/wiki/pages` (move search server-side if the wiki grows).

### `/admin` — Administration (`admin-view.tsx`)

Three panels. **General** form: workspace name (≥ 2 characters, inline error), default project, region (`eu-west`, `us-east`), time zone (`UTC`, `Europe/Paris`); `Save changes` validates and shows the toast "Workspace settings saved" ("Changes are kept in memory for this demo."); `Reset` restores the seed values. **Members**: count, list (avatar, name, email, job title, access pill) and `Manage access` → `/access`. **Roles and permissions**: a table of 4 capabilities × 4 roles (`Administrator`, `Author`, `Reviewer`, `Viewer`) with `CircleCheck` icons and screen-reader text `Allowed` / `Not allowed`. Form changes are local state only — they do not touch `workspace` in the store.

**Wiring:** `GET /workspaces/:id` and `PATCH /workspaces/:id { name, defaultProjectId, region, timeZone }`; permissions should come from the backend's role model rather than this static matrix.

### `/settings` — Settings (`settings-view.tsx`)

`PageHeader` (eyebrow `Account`). **Appearance**: radio cards `Light` and `Dark`; the choice is read from `<html class="dark">` and kept in sync with the top-bar toggle through a `MutationObserver` + `useSyncExternalStore`. Choosing one applies `html.dark`, `colorScheme` and `localStorage["panelo:theme"]`, the same mechanism as `flipTheme`; a note says the ALM palette is fixed. **Notifications**: three `Switch`es (Email digest on, Sign-off requests on, Mention alerts off). **Project defaults**: landing page (`Project home`, `Board`, `Backlog`) and default item type (`Task`, `Requirement`, `Defect`, `Test case`). `Save changes` shows the toast "Preferences saved"; `Reset to defaults` restores the form values, switches the theme back to light and toasts. Only the theme outlives the page (in `localStorage`).

**Wiring:** `GET/PATCH /me/preferences { landingPage, defaultItemType, notifications }`; the theme can stay client-side or sync to the user profile.

## 404

`src/app/not-found.tsx` renders outside the shell: centred card with the ALM logo, `404`, "This page is not part of the project", a hint to use `Go to…` (⌘K), and buttons `Back to project home` (`/`) and `Open documentation` (`/wiki`). Unknown item keys do **not** hit this page; they render the in-app `Item not found` state described under `/items/[key]`.

## Data source map

`src/data/index.ts` re-exports `items.ts`, `types.ts`, `work.ts` and `workspace.ts`. Everything is plain typed constants, except `personById` and the `activitySeed` sort.

| Export (`src/data/…`)      | Content                                                                                                                     | Consumed by                                                                                                                                                                   | Replace with                                               |
| -------------------------- | --------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| `workspaceSeed`            | Atlas, plan Enterprise, region `eu-west`, default project `p-mistral`                                                       | `app-provider` (`workspace`), `app-shell` (workspace card, switcher label), `admin-view` (defaults)                                                                           | `GET /workspaces/:id`                                      |
| `projectSeed`              | Mistral, key `TA`, description, category `Demo`                                                                             | `app-provider` (`project`), `home-view`, `item-form-view`, activity details                                                                                                   | `GET /projects/:id`                                        |
| `currentUserId`            | `p-ines`                                                                                                                    | `app-provider` (current user, actor of every logged activity, author of revisions and new people)                                                                             | authenticated session                                      |
| `peopleSeed`, `personById` | 4 people: Ines Rahal (`ines@atlas.test`, Administrator, Project administrator), Marc Delacroix, Sofia Mendez, Yanis Bensaïd | `app-provider` (`people`, `currentUser`); almost every view (names, avatars, assignee/owner/actor pills, filters)                                                             | `GET /workspaces/:id/members` (or a users endpoint)        |
| `DEMO_NOW`                 | `2026-12-27T10:00:00Z`                                                                                                      | `app-provider` (timestamps of writes), `lib/format.ts` (relative time), `home-view` (days left), `charts-view`, `releases-view` (today line), `item-form-view` (preview date) | real clock / server timestamps                             |
| `sprintsSeed`              | 3 sprints: Sprint 3 · Foundations (completed), Sprint 4 · Traceability (active), Sprint 5 · Release readiness (planned)     | `app-provider` (`sprints`), home, items lists, backlog, board, item form                                                                                                      | `GET /projects/:id/sprints`                                |
| `releasesSeed`             | 3 releases: 1.3 Foundations (released), 1.4 Traceability (in progress), 1.5 Release readiness (planned)                     | `app-provider` (`releases`), home (next release), releases, item form                                                                                                         | `GET /projects/:id/releases`                               |
| `itemsSeed`                | 26 items: 6 requirements, 12 tasks, 3 defects, 5 test cases; keys `TA-4` … `TA-44` including `TA-15A`                       | `app-provider` (`items`); every screen except GitLab, specification, wiki                                                                                                     | `GET /projects/:id/items`                                  |
| `revisionsSeed`            | 11 revisions (the latest ones for older items; `revisionHistory` fills the gaps)                                            | `app-provider` (`revisions`), `item-form-view`                                                                                                                                | `GET /items/:key/revisions`                                |
| `documentsSeed`            | 8 documents (`kind` Markdown, PDF, DOCX, XLSX; `test specific`, `Essai du texte.md`, …)                                     | `app-provider` (`documents`), `documents-view`                                                                                                                                | `GET /projects/:id/documents`                              |
| `acceptanceTestsSeed`      | 6 scenarios `AT-1` … `AT-6`, each linked to a requirement key                                                               | `app-provider` (`acceptanceTests`), acceptance tests, home + charts coverage                                                                                                  | `GET /projects/:id/acceptance-tests`                       |
| `signOffsSeed`             | 6 sign-off requests (2 pending, 3 approved, 1 rejected)                                                                     | `app-provider` (`signOffs`), sign-offs, home (pending count on next release)                                                                                                  | `GET /projects/:id/sign-offs`                              |
| `gitlabReposSeed`          | 2 repositories with 2 open merge requests in total                                                                          | `app-provider` (`gitlabRepos`, static), `gitlab-view`                                                                                                                         | integration sync / `GET /integrations/gitlab/repositories` |
| `gitlabCommitsSeed`        | 7 commits, each linked to an item key                                                                                       | `app-provider` (`gitlabCommits`, static), `gitlab-view`                                                                                                                       | integration sync / `GET /integrations/gitlab/commits`      |
| `specSectionsSeed`         | 6 specification sections                                                                                                    | `app-provider` (`specSections`, static), `specification-view`                                                                                                                 | `GET /projects/:id/specification`                          |
| `wikiPagesSeed`            | 5 wiki pages                                                                                                                | `app-provider` (`wikiPages`, static), `wiki-view`                                                                                                                             | `GET /projects/:id/wiki/pages`                             |
| `activitySeed`             | 17 entries, newest first                                                                                                    | `app-provider` (`activity`), home (6 latest), `activity-view`                                                                                                                 | `GET /projects/:id/activity`                               |

In the provider, `gitlabRepos`, `gitlabCommits`, `sprints`, `specSections` and `wikiPages` are static seed slices (no setter). The mutable slices are `items`, `revisions`, `activity`, `documents`, `acceptanceTests`, `signOffs`, `people`, `projects` and `releases`. `types.ts` (`Item`, `ItemDraft`, `Revision`, `Sprint`, `Release`, `ActivityEntry`, `DocumentRecord`, `AcceptanceTest`, `SignOff`, `GitLabRepo`, `GitLabCommit`, `SpecSection`, `WikiPage`, `Person`, `Workspace`, `Project`) is the shape a real backend should return.

## Actions → API mapping

Every mutation is an action on the `useApp()` context (`src/components/alm/app-provider.tsx`). They are the seams to replace with API calls.

| Action                                                      | Suggested endpoint                 | Payload                                                                                                         | Side effects in the mock                                                                                                                                                                                      |
| ----------------------------------------------------------- | ---------------------------------- | --------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `createItem(draft)` → `Item`                                | `POST /projects/:id/items`         | `ItemDraft` (`type`, `title`, `content`, `reason`, `priority`, `status`, `assigneeId`, `sprintId`, `releaseId`) | Key from `nextItemKey` (`TA-45`), `reporterId = currentUser`, `createdAt`/`updatedAt = DEMO_NOW`, `revision 1`; revision row `Item created`; activity `created` (`<key>`); `result: "not-run"` for test cases |
| `updateItem(key, draft, reason)` → `Item \| null`           | `PUT /items/:key`                  | `ItemDraft` + `reason`                                                                                          | `revision + 1`, `updatedAt = DEMO_NOW`, revision row `Item details updated`, activity `updated` (`<key> · v<N>`)                                                                                              |
| `deleteItem(key)`                                           | `DELETE /items/:key`               | —                                                                                                               | Removes the item and its revisions; activity `deleted` (`subjectKey: null`)                                                                                                                                   |
| `setItemStatus(key, status)`                                | `PATCH /items/:key`                | `{ status }`                                                                                                    | `updatedAt = DEMO_NOW`; activity `moved` "Moved to <status>"; no-op if unchanged; no new revision                                                                                                             |
| `setItemSprint(key, sprintId \| null)`                      | `PATCH /items/:key`                | `{ sprintId }`                                                                                                  | `updatedAt = DEMO_NOW`; activity `moved` "Moved to <sprint name>" / "Moved to the backlog"; no new revision                                                                                                   |
| `setAcceptanceStatus(id, status)`                           | `PATCH /acceptance-tests/:id`      | `{ status: "passed" \| "failed" \| "not-run" }`                                                                 | Updates the scenario; `lastRunAt = DEMO_NOW` (or `null` for `not-run`); activity `updated` with `subjectKey = requirementKey`, subject `<AT-n>`                                                               |
| `decideSignOff(id, decision, note?)`                        | `POST /sign-offs/:id/decision`     | `{ decision: "approved" \| "rejected", note? }`                                                                 | Status, `decidedAt = DEMO_NOW`, trimmed note kept when present; activity `signed-off` against the item; the UI closes the sheet after deciding                                                                |
| `addDocument({ name, kind, section })` → `DocumentRecord`   | `POST /projects/:id/documents`     | `{ name, kind, section }`                                                                                       | New doc `v1`, author = current user, `updatedAt = DEMO_NOW`, size `—`; activity `created` (`subjectKey = document.id`)                                                                                        |
| `logDocumentDownload(document)`                             | `POST /documents/:id/download`     | —                                                                                                               | Bumps the document's `updatedAt` to `DEMO_NOW`; activity `downloaded`; no file is produced in the mock                                                                                                        |
| `addProject({ name, key, description })` → `Project`        | `POST /workspaces/:id/projects`    | `{ name, key, description }`                                                                                    | Appends a project (category `Internal`, key uppercased) shown in the project switcher; activity `created`; no route or data switch                                                                            |
| `inviteMember({ email, role })` → `Person`                  | `POST /workspaces/:id/invitations` | `{ email, role }`                                                                                               | Appends a person (name from the email local part, job title `Invited member`, `lastActive = DEMO_NOW`); activity `created`                                                                                    |
| `addRelease({ version, name, theme, endDate })` → `Release` | `POST /projects/:id/releases`      | `{ version, name, theme, endDate }`                                                                             | New `planned` release starting `2026-12-27`; activity `created` (`Release <version>`); validation lives in the dialog, not the action                                                                         |

Not in the store (local state + toast only): the `/admin` general form (workspace name, default project, region, time zone) and the `/settings` notifications and project defaults. The theme is written to `localStorage["panelo:theme"]` and the `dark` class on `<html>`. See the screens above for their target endpoints.

Every new activity entry gets `id = act-new-<n>`, `actorId = currentUserId` and `at = DEMO_NOW`, and is prepended (newest first).

## How to add a screen

1. **Route file** — create `src/app/(app)/<route>/page.tsx` with `metadata` and render the view (inside `Suspense` if it reads `useSearchParams`). The `(app)` layout already provides `AppProvider`, `AppShell` and the `Toaster`.
2. **View** — create `src/components/alm/views/<name>-view.tsx` (`"use client"` if it calls `useApp()`), start with `PageHeader`, compose `Panel` / `StatCard` / `RecordsTable` / Panelo primitives, and read colours from tokens only.
3. **Data** — read through `useApp()`; add new fields to `src/data/types.ts` and seed to `src/data/` rather than hardcoding rows in the view.
4. **Mutations** — add an action to `app-provider.tsx` that logs activity consistently with the table above.
5. **Sidebar** — add `{ href, label, icon }` to the right `NAV_GROUPS` group in `app-shell.tsx` (icon from `@keyline-icons/react`); the command palette picks it up automatically. Update the active-state rule if the route is an item alias.
6. **Docs** — add the route to the master table and a screen note in this file; update `lat.md/screens.md` when behaviour or constraints change.

## RecordsTable patch warning

`RecordsTable` is a patched copy of Panelo's `tables-2` block, not an npm package. Before any `shadcn add @panelo/tables-2` or `--overwrite`, diff against the registry version and re-apply: the `description` and `actions` props, the `onShare` gate on the Invite/Share cluster, and the `h-auto min-h-[42px]` / `min-h-[41px] py-1.5` row and wrapper heights. Without the height patch, two-line cells (title + key, name + email) clip. `blocks/dashboard-pages/sixteen/parts.tsx` also carries a one-line patch (`getBoundingClientRect()`): keep it when re-adding `dashboard-pages-16`.

## Known limits

- In-memory state resets on reload; only `panelo:theme` persists.
- The project switcher and `New project` are cosmetic: created projects appear in the switcher with a toast, but the data remains Mistral's.
- `/items/new?type=` is read once at mount.
- Invitations, downloads, GitLab data, notifications, admin settings and project defaults are simulated; there is no auth, upload, network call or API route.
- `RecordsTable` screens keep their own bounded scroll panel (`h-[calc(100svh-120px)] min-h-[560px]`).
- `/items/[key]` uses `generateStaticParams` over the seed; other keys are rendered on demand through the same client view, and an unknown key gets the in-app not-found state.
- Multi-project paths (`/projects/[id]`) and sidebar submenus are deferred (ADR 0006); Bklit charts are not installed (ADR 0007).
