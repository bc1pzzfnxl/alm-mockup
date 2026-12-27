# Phase 4 — targeted passes, code review and retro

- **Date:** 2026-12-27
- **Phase:** 4 (iteration)
- **Commits:** `53c0875` "fix: harden worst-case data, mobile touch baseline and overlay interruption" (targeted passes); the code-review fixes, `.github/workflows/check.yml`, the `AGENTS.md` navigation pointer and these docs are in the working tree, to be committed as the Phase 4 review-fixes commit.
- **Outcome:** Standards 7 findings (worst: duplicate `<h1>` on `/wiki`) — all addressed. Spec 4 findings (worst: docs claimed `charts-view` consumed `DEMO_NOW`) — all addressed.

## 1. Scope and method

ask-emil routed the iteration work to three targeted passes, then `/code-review` reviewed the accumulated diff on two axes, and `/retro` closed the session with environment improvements.

| Step                 | Skill            | Target                                                                                                      | Evidence                                                                                                 |
| -------------------- | ---------------- | ----------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| Worst-case data      | `/break-ui`      | Rendered values on Project home, item lists, board, backlog, activity, releases, GitLab, charts and dialogs | Code reading plus targeted browser runs against the production build                                     |
| Mobile baseline      | `/mobile-native` | Shell, forms, overlays and touch behaviour                                                                  | Code review plus 320×800 and 390×844 headless renders; no physical phone                                 |
| Overlay interruption | `/interrupt-ui`  | Dialog (`/documents`), `RecordsTable` "More options" menu (`/requirements`), theme toggle (`/`)             | Scripted CDP checks against the production build; scripts were temporary and live outside the repository |
| Code review          | `/code-review`   | `c4e56c2..HEAD` at review time = commits `f44608c`, `26d5a6a`, `53c0875`; 103 files                         | Two parallel sub-agents: Standards and Spec                                                              |
| Retrospective        | `/retro`         | The Phase 2–4 sessions                                                                                      | Environment improvements implemented (section 6)                                                         |

## 2. Targeted passes

### 2.1 break-ui — worst-case data

Mapped every value the screens render (names, emails, titles, counts, optional fields, collections) and checked realistic worst cases: long names and emails, 0 and 1 counts, empty collections, large counts, missing optional values, diacritics and emoji. **Deliberate deviation from the skill:** no dev-only "Demo data / Worst case" toggle was shipped, because the mockup's seed is the single fixture the friend replaces and the toggle would add permanent chrome to the deliverable. Worst cases were checked by reading the code plus targeted browser runs against the production build, in `53c0875` and the review-fix commit.

Fixed:

- **KPI numbers are formatted.** Project home's four `StatCard` counts go through `formatNumber` (`Intl.NumberFormat("en-GB")`, `src/lib/items.ts`), so a four-digit count reads `1,284`, not `1284`.
- **Empty requirement data no longer feeds `PieChart`.** Home and Charts render "No requirements yet. Create one to see the breakdown here." instead of an empty or dividing chart when every requirement is deleted; the coverage bar guards its zero denominator.
- **Count grammar.** New `pluralize(count, singular, pluralForm?)` in `src/lib/format.ts` produces "1 item" / "2 items", "1 person" / "2 people", "1 sign-off", "1 linked item". It is used on Project home (days left, items done, pending sign-offs), Releases (requirements, test cases and defects in scope; items), GitLab (linked items, commits) and Admin (people). The board footer keeps its equivalent inline singular check. The home coverage sentence handles 0 ("Every requirement is covered by a passing acceptance test."), 1 ("1 requirement still needs…") and n ("3 requirements still need…").
- **Long names and emails wrap instead of disappearing.** The home team card lets names wrap (`break-words`) and emails break anywhere (`break-all`), with rows top-aligned to the avatar; truncated values elsewhere gained `title` attributes (sidebar project name and switcher entries, home sprint focus titles, board card titles, palette item titles, truncated owner/author/requester/assignee/sprint/section cells in tables).

What held up without change: avatars are seeded from the email and never break on a missing image; inputs have no maximum length in the mock (documented known limit); flex children already carry `min-w-0` or `shrink-0`; empty tables use `RecordsTable`'s "No records match. Clear filters and search"; tabular numerals are in place; emoji and accented text wrap normally in Inter.

Not verified: a real 1,000-row dataset (the table view is capped at 10 rows per page) and RTL.

### 2.2 mobile-native — touch baseline

Evidence: code plus headless renders at 320×800 and 390×844. **Not tested on a physical phone.**

Changed:

- `src/app/globals.css`, base layer: `html` gets `-webkit-tap-highlight-color: transparent`, `-webkit-text-size-adjust: 100%`, `overscroll-behavior: none`; `body` gets `overscroll-behavior: none`; `touch-action: manipulation` applies to `button`, `a` and `[role="button"]`, `[role="tab"]`, `[role="menuitem"]`, `[role="option"]`; `user-select: none` and `-webkit-touch-callout: none` apply to `button` and `[role="button"]` only, so links inside running text stay selectable.
- The app shell root switches from `h-svh` to `h-dvh` (`src/components/alm/app-shell.tsx`) so it follows the mobile URL bar; the standalone 404 keeps `min-h-svh`.
- `src/app/layout.tsx` exports `viewport: Viewport` with `colorScheme: "light dark"` and two `themeColor` entries: `#ffffff` for `prefers-color-scheme: light`, `#0b1226` for `dark`.
- Already true before the pass: inputs and textareas use `text-base md:text-sm` (16 px on mobile, so iOS does not zoom on focus); overlays use `overscroll-contain` (Phase 3); Tailwind v4 gates `hover:` behind `@media (hover: hover)`; buttons have active press states (translate-y-px in Panelo and shadcn buttons).

Decision: `viewport-fit=cover` and `env(safe-area-inset-*)` paddings are **not** enabled. The browser's default safe-area letterboxing already keeps the top bar and sheets clear of a notch, and edge-to-edge would require padding on the top bar, sheets and toasts. Recorded in ADR 0009.

Needs a real phone (not verified): tap feel, software-keyboard behaviour, safe areas and notches, iOS zoom in practice, long-press selection, sticky hover on physical devices.

### 2.3 interrupt-ui — overlays under rapid input

Scripted CDP checks against the production build:

- **Dialog** (`/documents`, New document): open → `Escape` at ~60 ms of a 200 ms transition → reopened at ~90 ms → ends open; a burst of four close/open pairs within 400 ms ends open (last action wins); a final `Escape` closes, the page is clickable at the centre immediately after 450 ms, and focus returns to the "New document" button.
- **RecordsTable "More options" menu** (`/requirements`): open → `Escape` at ~45 ms → reopen while closing → ends open; `Escape` closes.
- **Theme toggle** (`/`): two clicks 30 ms apart end at the starting theme, with `localStorage["panelo:theme"]` matching.

No fix was required: UI SDK popups change state on the click and use `data-starting-style` / `data-ending-style` transitions. Not verified: a real finger on a real phone.

## 3. Code review — Standards

Fixed point `c4e56c2`; reviewed `c4e56c2..HEAD` at review time = commits `f44608c`, `26d5a6a`, `53c0875`, 103 files. Standards: does the code follow the repo's documented standards (ADR 0008, `docs/SCREENS.md`, `docs/HANDOFF.md`, `AGENTS.md`, `lat.md/screens.md`) and the baseline code smells? Result: 1 hard violation and 6 judgement calls (smells), all addressed.

| #   | Type                                            | Location                                                                                                                                                                                                                                       | Evidence (before)                                                                                              | Fix (after)                                                                                                                                                                                                                                                                                                                                                | Status    |
| --- | ----------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- |
| 1   | **Hard violation** — documented one-`<h1>` rule | `src/components/alm/views/wiki-view.tsx`                                                                                                                                                                                                       | `/wiki` rendered two `<h1>` elements: `PageHeader` "Wiki" and the article title; article sections were `<h2>`. | Article title is `<h2>`, sections are `<h3>`; outline is H1 Wiki → H2 page title → H3 section headings.                                                                                                                                                                                                                                                    | Addressed |
| 2   | Duplicated Code                                 | `board-view.tsx`, `backlog-view.tsx`, `activity-view.tsx`, `home-view.tsx`, `gitlab-view.tsx`, `documents-view.tsx`                                                                                                                            | Tinted icon tile built from inline `color-mix` in six views with drifting percentages (11/12/13 %, 70/72 %).   | Extracted one shared tile in `src/components/alm/item-meta.tsx` — now `IconTile({ icon, className, iconClassName })`, a quiet neutral tile (muted icon on `bg-foreground/[0.045]` with an inset ring) with no inline `color-mix`; board, backlog, activity, home, GitLab and documents (`KindTile` wraps it) use it, and colour stays on pills and charts. | Addressed |
| 3   | Speculative Generality                          | `src/components/ui/badge.tsx`, `src/components/ui/separator.tsx`                                                                                                                                                                               | New shadcn primitives with no import anywhere.                                                                 | Deleted; the remaining `src/components/ui/` primitives (button, command, dialog, input, input-group, label, skeleton, sonner, switch, textarea) are all imported.                                                                                                                                                                                          | Addressed |
| 4   | Dead code + docs mismatch                       | `src/lib/items.ts` (`statusProgress`, `pendingSignOffs`), `src/lib/format.ts` (`formatDayMonth`, `formatRelative`, `initials`)                                                                                                                 | Exported helpers with no caller.                                                                               | Removed; `pluralize` added to `format.ts`; docs corrected (Spec finding 1).                                                                                                                                                                                                                                                                                | Addressed |
| 5   | ADR 0008 contrast trap in an unused variant     | `src/components/ui/button.tsx` (`link` variant)                                                                                                                                                                                                | `link: "text-primary …"` repeated the dark-theme contrast failure ADR 0008 removed.                            | `link: "text-alm-blue underline-offset-4 hover:underline"`.                                                                                                                                                                                                                                                                                                | Addressed |
| 6   | Hardcoded names in copy                         | Home, item lists, activity, access, admin, documents, GitLab, releases, settings, specification, wiki, item-form breadcrumbs and descriptions, and `app-shell.tsx` (sidebar tooltip, switch toast, New project dialog, administration tooltip) | "Atlas" and "Mistral" were string literals in screen copy (for example `eyebrow={`${"Atlas"} · Project`}`).    | Every screen reads `workspace.name` / `project.name` from `useApp()`. The only literal names left are the root `metadata` defaults in `src/app/layout.tsx` and the seed.                                                                                                                                                                                   | Addressed |
| 7   | Duplicated inline pluralization                 | Home, releases, GitLab, admin, board footer                                                                                                                                                                                                    | Hand-written `{n} item{n === 1 ? "" : "s"}` patterns in several views.                                         | `pluralize` used in home, releases, GitLab and admin; the board footer keeps its equivalent inline check.                                                                                                                                                                                                                                                  | Addressed |

Standards summary: apart from these, the diff respects ADR 0008 and `docs/SCREENS.md` — the five dialogs follow the mounted-root pattern, table title cells carry keyboard paths, colours come from tokens (the documented literal colours remain only in `globals.css`, the brand marks, the avatar palette and the project-tile gradient), `panelo:theme` is the only storage, there is no `Date.now()`, no `transition-all` and no native `autoFocus`.

## 4. Code review — Spec

Spec sources: ADR 0003, 0006, 0007, 0008, `docs/SCREENS.md`, `docs/HANDOFF.md`, `docs/WORKFLOW.md`, `lat.md/screens.md` and the Phase 3 review record. Result: no missing requirement and no scope creep; 4 findings — 2 docs-vs-code "wrong", 1 partial, 1 minor — all addressed.

| #   | Type                                        | Spec source                                                                                                                                                                        | Finding                                                                                                                                            | Fix / status                                                                                                                                                                                                                                                                                                                                                                                                |
| --- | ------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Docs vs code ("wrong")                      | `docs/SCREENS.md` data source map (`DEMO_NOW` consumers included `charts-view`; `src/lib/format.ts` row claimed relative-time helpers) and `docs/HANDOFF.md` (`DEMO_NOW` sentence) | `charts-view.tsx` never read `DEMO_NOW`, and no screen used a relative-time helper.                                                                | Docs corrected: `charts-view` removed from the `DEMO_NOW` consumers (the remaining readers are `app-provider.tsx`, `home-view.tsx`, `item-form-view.tsx`, `releases-view.tsx` and `src/data/workspace.ts`), the relative-time claim dropped, and the unused `formatRelative` helper deleted. **Addressed**                                                                                                  |
| 2   | Docs vs code ("wrong")                      | `docs/SCREENS.md` data source map: `gitlabCommitsSeed` "7 commits, each linked to an item key"                                                                                     | Only 6 of the 7 commits carry an `itemKey`: `e0b2f55` ("chore(infra): release pipeline for 1.4") has `itemKey: null` and renders "No linked item". | Docs corrected: 7 commits, 6 linked to an item key plus 1 repo-only commit (`e0b2f55`). **Addressed**                                                                                                                                                                                                                                                                                                       |
| 3   | Partial — unreachable documented edge state | `docs/SCREENS.md` `/` edge cases ("no active sprint → 'No active sprint'") and `src/lib/items.ts` `activeSprint`                                                                   | `activeSprint()` fell back to the first sprint (`?? sprints[0]`), so "No active sprint" could never appear.                                        | `activeSprint(sprints)` returns only the sprint with `status === "active"` (or `undefined`). Home already renders "No active sprint"; the board now starts on the `All open items` scope when no sprint is active. Documented. **Addressed**                                                                                                                                                                |
| 4   | Minor — wrong tab title for created items   | `src/app/(app)/items/[key]/page.tsx` `generateMetadata`                                                                                                                            | A newly created item navigating to `/items/TA-45` got the browser title "Item not found", because `generateMetadata` only knew `itemsSeed`.        | `generateMetadata` returns the generic title "Item" for keys outside the seed (the `%s · ALM` template makes it "Item · ALM"); seeded keys keep `<key> · <title> · ALM`. The in-app view still shows "Item not found" for keys that do not exist. Documented as a known limit: browser-created items have a client-only key, so their tab title is generic until a backend supplies metadata. **Addressed** |

## 5. Verification after fixes

- All 11 Standards and Spec findings are addressed in the working tree.
- `bun run check` (`vp check`): all files correctly formatted; no warnings, lint errors or type errors in 121 files.
- `bun run lat:check`: all checks pass.
- `bun run build`: succeeds on the Bun runtime.
- Targeted passes: the worst-case, mobile-baseline and interruption checks described in section 2 ran against the production build; the interruption checks and both render widths passed with no fix needed in the overlays.
- CI: the new `.github/workflows/check.yml` runs `bun install --frozen-lockfile`, `bun run check`, `bun run lat:check` and `bun run build` on every push and pull request. It triggers on the next push; it has not run yet.
- The Phase 3 review's 66-configuration audit and keyboard walks were not re-run for this pass; their results stand in `docs/reviews/2026-12-27-phase-3-better-interface.md`.

## 6. Retro — environment improvements (implemented)

- **Guardrail — CI.** New `.github/workflows/check.yml` (name `check`; on `push` and `pull_request`; `permissions: contents: read`; Node 26 through `actions/setup-node`, Bun 1.5.0 through `oven-sh/setup-bun`; `bun install --frozen-lockfile`, `bun run check`, `bun run lat:check`, `bun run build`). Before, the repository only had pzz's `wish-lock` workflow and the commit-msg hook; nothing ran format, lint, types or build in CI.
- **Navigation pointer.** `AGENTS.md` conventions gained one bullet: before changing links, dialogs, tables, route changes, motion or small-screen rules, read `docs/adr/0008` and "Interaction and accessibility patterns" in `docs/SCREENS.md`; the review record is `docs/reviews/2026-12-27-phase-3-better-interface.md`.
- **Verification note.** The Phase 3 and Phase 4 audit, focus and interruption scripts were temporary and live outside the repository; `docs/HANDOFF.md` explains how to repeat the checks and what they do not cover.
- **Docs accuracy.** Spec findings 1 and 2 were fixed in `docs/SCREENS.md` and `docs/HANDOFF.md`; this record, ADR 0009 and the Phase 4 updates of `docs/SCREENS.md`, `docs/HANDOFF.md`, `docs/WORKFLOW.md`, `README.md` and `lat.md/` keep the documentation aligned with the code.

## 7. What remains unverified

- **Real screen readers** (NVDA, VoiceOver): names, roles and focus order are checked from the accessibility tree only.
- **A physical phone:** tap feel, software-keyboard behaviour, safe areas and notches, iOS zoom in practice, long-press selection, sticky hover on real devices. Safe areas rely on the browser's default letterboxing because `viewport-fit=cover` is not enabled.
- **Explicit 200 % browser zoom:** reflow is validated at a 320 px viewport instead.
- **RTL mirroring.**
- **Firefox and Safari.**
- **A real 1,000-row dataset:** the table view is capped at 10 rows per page in the mock.
- **The new CI workflow** has not run yet; it triggers on the next push or pull request.

## Outcome

- **Standards:** 7 findings (worst: duplicate `<h1>` on `/wiki`) — all addressed.
- **Spec:** 4 findings (worst: docs claimed `charts-view` consumed `DEMO_NOW`) — all addressed.

## Post-review design pass (ADR 0010)

After the code review, a design read of the built screens flagged generic AI-generated tells and a sidebar that was airier than Panelo's own. Fixes applied in the same phase, recorded in `docs/adr/0010-flat-panelo-surfaces.md`:

- **Flat Panelo surfaces.** `panel` (used by `Panel`, `StatCard` and every table wrapper) became `rounded-xl bg-card ring-1 ring-border/70`, no shadow; shadows remain on overlays and the release bar only. The project mark in the sidebar lost its gradient and inset highlight and became a flat `bg-white/10` tile with an inset ring.
- **Quiet KPI cards.** `StatCard` lost its coloured top strip, tinted icon tile and hover lift: neutral ink icon and label, 30 px tabular value, hint, optional progress bar (the sprint bar keeps its tone). Icon tiles are neutral (`IconTile`); colour stays on type/status/priority pills, progress bars and charts. The Active sprint header lost its tinted icon tile.
- **Quieter labels and denser sidebar.** `PageHeader` eyebrows and sidebar group labels are sentence case (no uppercase, no wide tracking); the sidebar is 240 px (60 px rail) in three groups (Overview, Work, Governance), 32 px rows with 1 px gaps, tighter header and footer; all 14 destinations plus workspace card and Documentation fit at 1366×768. The home team card shows access roles as muted text and drops its filled Board button (one filled primary per view); the active-sprint card in Backlog loses its blue ring highlight.

Verified after the pass: production build; audit of 66 page-configurations → 0 page errors, 0 contrast failures, 0 horizontal overflow; screenshots at 1440×900 (light and dark), 1366×768 and 320×800; `bun run check`, `bun run build`, `bun run lat:check` pass.
