# ALM Screens

How the 20 static routes, the `/items/[key]` page and the 404 are organised, what each screen family reads and writes, and the constraints they share. The route-by-route backend map lives in [[docs/SCREENS.md]].

## App shell

Every signed-in screen renders inside one shell: top bar, navy sidebar, command palette and toaster; the 404 page does not.

- `src/app/(app)/layout.tsx` composes `AppProvider`, [[src/components/alm/app-shell.tsx]] and the Sonner toaster; [[src/app/not-found.tsx]] is a standalone centred card outside that group.
- [[src/components/alm/app-shell.tsx]] defines `NAV_GROUPS` (Overview, Work, Governance, Workspace) and `UTILITY_PAGES` (`/admin`, `/settings`). The sidebar collapses to a 68 px rail, becomes a left sheet on mobile and feeds the `⌘K` palette with recent items and actions.
- Active navigation: `/items/new` highlights Backlog and sprints; `/items/[key]` highlights Requirements, Acceptance tests or Backlog and sprints depending on the item's type; every other entry matches by prefix.
- The New project dialog calls `addProject`; the project switcher lists created projects but the data remains Mistral's.
- Route changes scroll `<main>` to top and focus the new `<h1>` through a `pathname` effect in `AppShell`; `main:focus, h1:focus` is outline-free in [[src/app/globals.css]].
- Below `sm`, "New project" is icon-only with `aria-label="New project"`, and the Go-to button's `aria-label` begins with its visible label `Go to…`.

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
- 8 documents, 6 acceptance tests `AT-1` … `AT-6`, 6 sign-offs (2 pending, 3 approved, 1 rejected), 2 GitLab repositories with 2 open merge requests and 7 commits, 6 specification sections, 5 wiki pages, 17 activity entries, 4 people.

### Helpers

[[src/lib/items.ts]] and [[src/lib/format.ts]] hold the pure logic every view shares; they contain no React.

- `src/lib/items.ts`: `nextItemKey` (TA-n), `countByType`, `countByStatus`, `sprintItems`, `progressOf`, `requirementCoverage` (passed acceptance test per requirement), `pendingSignOffs`, `revisionHistory`, `activeSprint`, `TYPE_HREFS`, `parseItemType`.
- `src/lib/format.ts`: UTC `en-GB` date and range formatters plus `formatRelative` and `daysBetween`, both defaulting to `DEMO_NOW`.

## Item workflow

Items are created, read, edited and deleted through one form component and listed through one table component across the four types.

- [[src/components/alm/views/items-list-view.tsx]] renders `RecordsTable` for `/requirements`, `/tasks`, `/defects` and `/test-cases`; the type drives title, description, the `Last result` column (test cases), views (`All`, statuses, plus `Failed`/`Passed` for test cases) and export name.
- [[src/components/alm/views/item-form-view.tsx]] powers `/items/new` (create) and `/items/[key]` (edit): title ≥ 3 characters and reason ≥ 3 characters, read-only key preview from `nextItemKey`, revision preview or `revisionHistory` list, and a delete confirmation dialog.
- Create calls `createItem`, navigates to `/items/[key]` and starts a test case as `not-run`; edit calls `updateItem` and bumps the revision; delete calls `deleteItem` and redirects to `TYPE_HREFS[type]`.
- An unknown key renders the in-app "Item not found" empty state, not the 404 page.
- Table title cells are real `<Link>` or `<button type="button">` controls (with `stopPropagation` and a `focus-visible` ring) while the row click stays for pointer users; the five dialogs keep their `<Dialog>` root mounted and unmount only the form body on close.

## Planning and quality

Planning and quality screens read the same item store and turn status, sprint, result and decision changes into activity entries.

- `/backlog` ([[src/components/alm/views/backlog-view.tsx]]) shows three sprint cards plus active, planned and backlog sections; row menus call `setItemSprint`.
- `/board` ([[src/components/alm/views/board-view.tsx]]) groups items into New, In progress, In review and Done columns, filtered by type chips and by active sprint or all open items; card menus call `setItemStatus`.
- `/acceptance-tests` ([[src/components/alm/views/acceptance-tests-view.tsx]]) opens a sheet that calls `setAcceptanceStatus`; `/impact-and-sign-offs` ([[src/components/alm/views/sign-offs-view.tsx]]) opens a sheet that calls `decideSignOff` once, then becomes read-only.
- `/releases` ([[src/components/alm/views/releases-view.tsx]]) draws a CSS roadmap with a Today line at `DEMO_NOW` and calls `addRelease` from its dialog; `/charts` ([[src/components/alm/views/charts-view.tsx]]) mixes live figures (coverage, pass rate, priority mix) with deterministic period presets (weekly trends, defect flow).

## Workspace pages

Workspace pages are lighter read-mostly screens in the same shell; their edits are local or in-memory only.

- `/` ([[src/components/alm/views/home-view.tsx]]) aggregates counts, the active sprint, requirement status and coverage, six activity entries, the team and the next release from store state.
- `/specification` and `/gitlab` are read-only; `/wiki` filters pages by title, excerpt, tags and section text; `/activity` pages through activity entries and links rows to items.
- `/documents` adds documents and logs simulated downloads; `/access` invites members; `/admin` and `/settings` keep their forms in local state (toasts only), except the theme, which is written to `panelo:theme`.
- `home-view` links every KPI to its list: Requirements, Tasks, Defects, Test cases.

## Design constraints

These rules hold for every screen and are checked before a change is called done.

- Colour comes from tokens in [[src/app/globals.css]] (`--alm-*`, shadcn semantic tokens, `--chart-*`); the only literal colours outside Panelo blocks sit in [[src/components/alm/person-avatar.tsx]] and the project-tile gradient in `app-shell.tsx`.
- Text links use `text-alm-blue` (`#4354d2` light, `#7f8df2` dark); `--primary` is a fill token whose dark value (`#4c5fe0`) fails text contrast. `--destructive` is `#b42318` light and `#f28b82` dark.
- All views live in `src/components/alm/views/`, start with `"use client"` when they call `useApp()`, and compose [[src/components/alm/ui.tsx]] (`Panel`, `StatCard`, `ProgressBar`, `EmptyState`, `CardLabel`) with [[src/components/alm/page-header.tsx]].
- One `<h1>` per screen: `PageHeader` renders it, and tables on pages that already have one pass `headingLevel="h2"` to `RecordsTable` (Documents, Access, Impact and sign-offs).
- `RecordsTable` (`src/components/panelo-ui/blocks/tables/two/records-table.tsx`) is patched: `description`/`actions`/`headingLevel` props, `onShare` gate, wrapping row heights, `text-foreground/70–75` or full foreground on secondary text, and invisible `before:` hit areas of at least 24×24 px on the row checkbox and drag handle. `sixteen/parts.tsx` uses `getBoundingClientRect()`; Panelo and shadcn dialog, sheet, button, toggle, tabs, badge and switch variants carry `overscroll-contain` or explicit transition lists. Re-check all of these after any `shadcn add --overwrite`.
- Motion respects `prefers-reduced-motion` through one global reset in [[src/app/globals.css]]; new animation inherits it and must not remove the block.
- Dialogs keep the `<Dialog>` root mounted with controlled `open`/`onOpenChange`; only the form child unmounts on close, and inputs carry no native `autoFocus` so UI SDK restores focus to the trigger.
- Small screens: "New project" is icon-only below `sm`, `/admin` stacks its roles matrix into role cards below `sm` and shows a `tabIndex={0}` scroll region with `overscroll-contain` from `sm` up, and nothing overflows horizontally at 320 px.
- Screens must hold at 320–390 px width, keyboard-only use (table title cells are real links or buttons), light and dark themes, and the empty, loading, error and worst-case-data states listed in [[docs/HANDOFF.md]].

## Accessibility review

The Phase 3 `better-interface` review is recorded in [[docs/reviews/2026-12-27-phase-3-better-interface.md]]; the durable rules are in [[docs/adr/0008-phase-3-interface-review-fixes.md]].

- The review audited 22 URLs × 3 configurations (light 1440×900, dark 1440×900, light 320×800) with headless Chrome/CDP plus keyboard walks; verdict `Approve` after fixes.
- Verified by machine: zero page errors, contrast failures, horizontal overflow, unnamed real controls or `aria-hidden` focusables; clean heading outlines; route-change scroll/focus; dialog focus restore.
- Not verified: real screen readers (NVDA, VoiceOver), physical touch devices, explicit 200 % browser zoom, RTL mirroring, Firefox and Safari.
