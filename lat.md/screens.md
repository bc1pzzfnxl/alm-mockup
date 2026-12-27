# ALM Screens

How the 20 static routes, the `/items/[key]` page and the 404 are organised, what each screen family reads and writes, and the constraints they share. The route-by-route backend map lives in [[docs/SCREENS.md]].

## App shell

Every signed-in screen renders inside one shell: top bar, navy sidebar, command palette and toaster; the 404 page does not.

- `src/app/(app)/layout.tsx` composes `AppProvider`, [[src/components/alm/app-shell.tsx]] and the Sonner toaster; [[src/app/not-found.tsx]] is a standalone centred card outside that group.
- [[src/components/alm/app-shell.tsx]] defines `NAV_GROUPS` (Overview, Work, Governance, Workspace) and `UTILITY_PAGES` (`/admin`, `/settings`). The sidebar collapses to a 68 px rail, becomes a left sheet on mobile and feeds the `⌘K` palette with recent items and actions.
- Active navigation: `/items/new` highlights Backlog and sprints; `/items/[key]` highlights Requirements, Acceptance tests or Backlog and sprints depending on the item's type; every other entry matches by prefix.
- The New project dialog calls `addProject`; the project switcher lists created projects but the data remains Mistral's.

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
- All views live in `src/components/alm/views/`, start with `"use client"` when they call `useApp()`, and compose [[src/components/alm/ui.tsx]] (`Panel`, `StatCard`, `ProgressBar`, `EmptyState`, `CardLabel`) with [[src/components/alm/page-header.tsx]].
- `RecordsTable` (`src/components/panelo-ui/blocks/tables/two/records-table.tsx`) is patched: `description`/`actions` props, `onShare` gate, wrapping row heights; `sixteen/parts.tsx` uses `getBoundingClientRect()`. Re-check both after any `shadcn add --overwrite`.
- Screens must hold at 320–390 px width, keyboard-only use, light and dark themes, and the empty, loading, error and worst-case-data states listed in [[docs/HANDOFF.md]].
