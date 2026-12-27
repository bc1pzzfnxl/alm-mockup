# ALM Screens

How the 20 static routes, the `/items/[key]` page and the 404 are organised, what each screen family reads and writes, and the constraints they share. The route-by-route backend map lives in [[docs/SCREENS.md]].

## App shell

Every signed-in screen renders inside one shell: top bar, navy sidebar, command palette and toaster; the 404 page does not.

- `src/app/(app)/layout.tsx` composes `AppProvider`, [[src/components/alm/app-shell.tsx]] and the Sonner toaster; [[src/app/not-found.tsx]] is a standalone centred card outside that group.
- [[src/components/alm/app-shell.tsx]] defines `NAV_GROUPS` (Overview, Work, Governance — Access and Wiki sit in Governance) and `UTILITY_PAGES` (`/admin`, `/settings`). The 240 px sidebar (60 px collapsed rail, sentence-case group labels, 32 px rows, flat project mark) fits all 14 destinations at 1366×768, becomes a left sheet on mobile and feeds the `⌘K` palette with recent items and actions.
- Active navigation: `/items/new` highlights Backlog and sprints; `/items/[key]` highlights Requirements, Acceptance tests or Backlog and sprints depending on the item's type; every other entry matches by prefix.
- The New project dialog calls `addProject`; the project switcher lists created projects but the data remains Mistral's.
- Route changes scroll `<main>` to top and focus the new `<h1>` through a `pathname` effect in `AppShell`; `main:focus, h1:focus` is outline-free in [[src/app/globals.css]].
- Below `sm`, "New project" is icon-only with `aria-label="New project"`, and the Go-to button's `aria-label` begins with its visible label `Go to…`.
- The shell root is `h-dvh` (the 404 keeps `min-h-svh`), and [[src/app/layout.tsx]] exports `viewport` with `colorScheme: "light dark"` and theme colours `#ffffff` light / `#0b1226` dark.

## Data and state

[[src/components/alm/app-provider.tsx]] is the single client store; seed constants in `src/data/` are the only source of records.

- `AppProvider` / `useApp()` hold mutable slices (items, revisions, activity, documents, acceptanceTests, signOffs, people, projects, releases) and static slices (workspace, project, sprints, gitlabRepos, gitlabCommits, specSections, wikiPages).
- Twelve actions mutate state, prepend activity entries dated `DEMO_NOW` and never touch the network: createItem, updateItem, deleteItem, setItemStatus, setItemSprint, setAcceptanceStatus, decideSignOff, addDocument, logDocumentDownload, addProject, inviteMember, addRelease.
- [[src/data/types.ts]] defines the domain shapes (`Item`, `ItemDraft`, `Revision`, `Sprint`, `Release`, `ActivityEntry`, `DocumentRecord`, `AcceptanceTest`, `SignOff`, `GitLabRepo`, `GitLabCommit`, `SpecSection`, `WikiPage`, `Person`, `Workspace`, `Project`).
- Only `items`, `revisions`, `activity`, `documents`, `acceptanceTests`, `signOffs`, `people`, `projects` and `releases` change at runtime; a reload resets everything to seed.

### Seed content

The seed tells one consistent story around workspace Atlas and project Mistral (key `TA`), frozen at `DEMO_NOW`.

- 26 items: 6 requirements, 12 tasks, 3 defects, 5 test cases, keys `TA-4` … `TA-44` including `TA-15A` ("je test le track").
- 3 sprints (Sprint 3 completed, Sprint 4 active, Sprint 5 planned), 3 releases (1.3 released, 1.4 in progress, 1.5 planned), 11 revisions.
- 8 documents, 6 acceptance tests `AT-1` … `AT-6`, 6 sign-offs (2 pending, 3 approved, 1 rejected), 2 GitLab repositories with 2 open merge requests and 7 commits (6 linked to an item, `e0b2f55` repo-only), 6 specification sections, 5 wiki pages, 17 activity entries, 4 people.

### Helpers

[[src/lib/items.ts]] and [[src/lib/format.ts]] hold the pure logic every view shares; they contain no React.

- `src/lib/items.ts`: `nextItemKey` (TA-n), `countByType`, `countByStatus`, `sprintItems`, `progressOf`, `requirementCoverage` (passed acceptance test per requirement), `revisionHistory`, `formatNumber` (`Intl.NumberFormat("en-GB")` for KPI counts), `activeSprint` (returns only the sprint with status `active`, or `undefined`), `TYPE_HREFS`, `parseItemType`.
- `src/lib/format.ts`: UTC `en-GB` date and range formatters, `daysBetween` and `pluralize(count, singular, pluralForm?)` ("1 item" / "2 items", "1 person" / "2 people").
- [[src/components/alm/item-meta.tsx]] adds `IconTile({ icon, className, iconClassName })`: one quiet neutral icon tile (muted icon on `bg-foreground/[0.045]` with an inset ring) shared by home, board, backlog, activity, GitLab and documents; colour stays on pills and charts.

## Item workflow

Items are created, read, edited and deleted through one form component and listed through one table component across the four types.

- [[src/components/alm/views/items-list-view.tsx]] renders `RecordsTable` for `/requirements`, `/tasks`, `/defects` and `/test-cases`; the type drives title, description, the `Last result` column (test cases), views (`All`, statuses, plus `Failed`/`Passed` for test cases) and export name.
- [[src/components/alm/views/item-form-view.tsx]] powers `/items/new` (create) and `/items/[key]` (edit): title ≥ 3 characters and reason ≥ 3 characters, read-only key preview from `nextItemKey`, revision preview or `revisionHistory` list, and a delete confirmation dialog.
- Create calls `createItem`, navigates to `/items/[key]` and starts a test case as `not-run`; edit calls `updateItem` and bumps the revision; delete calls `deleteItem` and redirects to `TYPE_HREFS[type]`.
- An unknown key renders the in-app "Item not found" empty state, not the 404 page; `generateMetadata` returns the generic title "Item" for keys outside the seed, so browser-created items show "Item · ALM" in the tab until a backend supplies metadata.
- Table title cells are real `<Link>` or `<button type="button">` controls (with `stopPropagation` and a `focus-visible` ring) while the row click stays for pointer users; the five dialogs keep their `<Dialog>` root mounted and unmount only the form body on close.

## Planning and quality

Planning and quality screens read the same item store and turn status, sprint, result and decision changes into activity entries.

- `/backlog` ([[src/components/alm/views/backlog-view.tsx]]) shows three sprint cards plus active, planned and backlog sections; row menus call `setItemSprint`.
- `/board` ([[src/components/alm/views/board-view.tsx]]) groups items into New, In progress, In review and Done columns, filtered by type chips and by active sprint or all open items; it starts on `All open items` when `activeSprint()` returns `undefined`, and card menus call `setItemStatus`.
- `/acceptance-tests` ([[src/components/alm/views/acceptance-tests-view.tsx]]) opens a sheet that calls `setAcceptanceStatus`; `/impact-and-sign-offs` ([[src/components/alm/views/sign-offs-view.tsx]]) opens a sheet that calls `decideSignOff` once, then becomes read-only.
- `/releases` ([[src/components/alm/views/releases-view.tsx]]) draws a CSS roadmap with a Today line at `DEMO_NOW` and calls `addRelease` from its dialog; `/charts` ([[src/components/alm/views/charts-view.tsx]]) mixes live figures (coverage, pass rate, priority mix) with deterministic period presets (weekly trends, defect flow) and shows an empty-state message when there are no requirements.

## Workspace pages

Workspace pages are lighter read-mostly screens in the same shell; their edits are local or in-memory only.

- `/` ([[src/components/alm/views/home-view.tsx]]) aggregates counts, the active sprint, requirement status and coverage, six activity entries, the team and the next release from store state.
- `/specification` and `/gitlab` are read-only; `/wiki` filters pages by title, excerpt, tags and section text; `/activity` pages through activity entries and links rows to items.
- `/documents` adds documents and logs simulated downloads; `/access` invites members; `/admin` and `/settings` keep their forms in local state (toasts only), except the theme, which is written to `panelo:theme`.
- `home-view` links every KPI to its list: Requirements, Tasks, Defects, Test cases.

## Design constraints

These rules hold for every screen and are checked before a change is called done.

- Colour comes from tokens in [[src/app/globals.css]] (`--alm-*`, shadcn semantic tokens, `--chart-*`); the only literal colours outside Panelo blocks are the avatar palette in [[src/components/alm/person-avatar.tsx]] and the theme colours in [[src/app/layout.tsx]].
- Surfaces are flat Panelo cards (ADR 0010): `panel` is `rounded-xl bg-card ring-1 ring-border/70`, no shadow; shadows belong to overlays. `StatCard` is neutral (ink icon, muted label, value, optional progress bar — no coloured strip or tinted tile); `IconTile` is the only icon tile and is neutral; colour is reserved for type, status and priority pills, progress bars and charts. Eyebrows and sidebar group labels are sentence case, and each view keeps one filled primary action (the home team card has no Board button).
- Text links use `text-alm-blue` (`#4354d2` light, `#7f8df2` dark); `--primary` is a fill token whose dark value (`#4c5fe0`) fails text contrast. `--destructive` is `#b42318` light and `#f28b82` dark.
- All views live in `src/components/alm/views/`, start with `"use client"` when they call `useApp()`, and compose [[src/components/alm/ui.tsx]] (`Panel`, `StatCard`, `ProgressBar`, `EmptyState`, `CardLabel`) with [[src/components/alm/page-header.tsx]].
- One `<h1>` per screen: `PageHeader` renders it; tables on pages that already have one pass `headingLevel="h2"` to `RecordsTable` (Documents, Access, Impact and sign-offs), and on `/wiki` the article title is `<h2>` with `<h3>` sections under the `PageHeader` `<h1>`.
- `RecordsTable` (`src/components/panelo-ui/blocks/tables/two/records-table.tsx`) is patched: `description`/`actions`/`headingLevel` props, `onShare` gate, wrapping row heights, `text-foreground/70–75` or full foreground on secondary text, and invisible `before:` hit areas of at least 24×24 px on the row checkbox and drag handle. `sixteen/parts.tsx` uses `getBoundingClientRect()`; Panelo and shadcn dialog, sheet, button, toggle, tabs and switch variants carry `overscroll-contain` or explicit transition lists, and the `link` variant of `src/components/ui/button.tsx` uses `text-alm-blue`; `badge.tsx` and `separator.tsx` were removed as unused. Re-check all of these after any `shadcn add --overwrite`.
- Shared display helpers: icon tiles use `IconTile` (neutral, no per-type tint), counts use `pluralize`, KPI numbers use `formatNumber`; copy reads `workspace.name` / `project.name` from `useApp()` instead of typed literals (the root metadata defaults and the seed keep the names). Unused helpers (`statusProgress`, `pendingSignOffs`, `formatDayMonth`, `formatRelative`, `initials`) were deleted.
- An empty `PieChart` source shows "No requirements yet. Create one to see the breakdown here." (home, charts); `activeSprint()` returns only an `active` sprint, so home can show "No active sprint" and the board falls back to `All open items`.
- Motion respects `prefers-reduced-motion` through one global reset in [[src/app/globals.css]]; new animation inherits it and must not remove the block.
- Dialogs keep the `<Dialog>` root mounted with controlled `open`/`onOpenChange`; only the form child unmounts on close, and inputs carry no native `autoFocus` so UI SDK restores focus to the trigger.
- Small screens and touch: "New project" is icon-only below `sm`, `/admin` stacks its roles matrix into role cards below `sm` and shows a `tabIndex={0}` scroll region with `overscroll-contain` from `sm` up, and nothing overflows horizontally at 320 px. [[src/app/globals.css]] holds the Phase 4 touch baseline: `-webkit-tap-highlight-color: transparent`, `-webkit-text-size-adjust: 100%`, `overscroll-behavior: none` on `html`/`body`, `touch-action: manipulation` on interactive controls, and `user-select: none` + `-webkit-touch-callout: none` on buttons only (text links stay selectable). `viewport-fit=cover` and `env(safe-area-inset-*)` paddings stay off: browser safe-area letterboxing keeps the top bar and sheets clear of a notch. Form fields stay ≥ 16 px on mobile (`Input`/`Textarea` are `text-base md:text-sm`; the read-only Key preview uses `text-base md:text-[13px]`) to avoid iOS focus zoom, and the item-type picker is a container query (`@container` fieldset, 2 columns under 33 rem, 4 above) so its labels never truncate.
- Screens must hold at 320–390 px width, keyboard-only use (table title cells are real links or buttons), light and dark themes, and the empty, loading, error and worst-case-data states listed in [[docs/HANDOFF.md]]. CI (`.github/workflows/check.yml`, job `check`, green on `master`) runs `bun install --frozen-lockfile`, `bun run typegen`, `bun run check`, `bun run lat:check` and `bun run build` on push and pull request, beside pzz's `wish-lock.yml`; a fresh clone needs `bun run typegen` before `bun run check` (Next.js route types live in `.next/types`).

## Review records

Phase 3's `better-interface` review, Phase 4's targeted passes plus code review and the closing flat-surface design pass are recorded in [[docs/reviews/2026-12-27-phase-3-better-interface.md]] and [[docs/reviews/2026-12-27-phase-4-passes-and-code-review.md]]; rules live in [[docs/adr/0008-phase-3-interface-review-fixes.md]], [[docs/adr/0009-phase-4-iteration-and-review-fixes.md]] and [[docs/adr/0010-flat-panelo-surfaces.md]].

- The Phase 3 review audited 22 URLs × 3 configurations (light 1440×900, dark 1440×900, light 320×800) with headless Chrome/CDP plus keyboard walks; verdict `Approve` after fixes.
- Phase 4 ran worst-case-data, mobile-baseline and overlay-interruption checks on the production build, then a Standards (7 findings) and Spec (4 findings) code review; every finding was addressed.
- Verified by machine: zero page errors, contrast failures, horizontal overflow, unnamed real controls or `aria-hidden` focusables; clean heading outlines; route-change scroll/focus; dialog focus restore; overlays survive rapid open/close.
- Closing verification: Firefox 162 (30 page-loads) and WebKit 2412 / Safari 27.2 UA (52 page-loads: light 1440, dark booted from persisted `panelo:theme=dark`, narrow 390×844) are clean (0/0/0); 200 % zoom equivalent (720×450 CSS at DPR 2) is clean with a visible 24-stop Tab walk — the item-type picker became a container query (`@container` fieldset, 2 columns under 33 rem, 4 above) so labels never truncate; touch-phone emulation (390×844, DPR 3, `isMobile`, `hasTouch`) is clean and the nav sheet tap flow ends on `/board` with its `h1` focused — mobile fields stay 16 px (the Key preview uses `text-base md:text-[13px]`); `dir=rtl` overflows nothing on 22 routes (layout mirrors, Latin/number runs reorder); the Chromium AX tree over 24 states has 0 unnamed interactive nodes; structure (one `main`, one `h1`, no heading jumps, skip-link target, one `aria-current="page"` wherever a sidebar destination exists); `prefers-reduced-motion: reduce` leaves nothing animating above 1 ms.
- Not verified: real screen readers (NVDA, VoiceOver, Orca), a physical phone (tap, software keyboard, safe areas, real iOS zoom, long-press, sticky hover), actual macOS/iOS Safari (only Playwright WebKit), an RTL locale, and a real 1,000-row dataset.
