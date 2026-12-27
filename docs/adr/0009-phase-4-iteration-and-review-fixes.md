# ADR 0009 — Phase 4: iteration and review fixes

- **Status:** Accepted
- **Date:** 2026-12-27

## Context

Phase 4 ran three targeted passes chosen with ask-emil (`/break-ui`, `/mobile-native`, `/interrupt-ui`), a two-axis `/code-review` (Standards and Spec) over `c4e56c2..53c0875` (103 files), and a `/retro`. The record is `docs/reviews/2026-12-27-phase-4-passes-and-code-review.md`. The fixes left reusable helpers, a mobile baseline and one standing guardrail that later work must keep.

## Decision

- **Shared display helpers.** Icon tiles go through `IconTile({ icon, className, iconClassName })` in `src/components/alm/item-meta.tsx`: one quiet neutral tile (muted icon on `bg-foreground/[0.045]` with an inset ring), so colour stays on pills and charts. Count grammar goes through `pluralize(count, singular, pluralForm?)` in `src/lib/format.ts`, and KPI numbers through `formatNumber` (`Intl.NumberFormat("en-GB")`, `src/lib/items.ts`). Unused exports (`statusProgress`, `pendingSignOffs`, `formatDayMonth`, `formatRelative`, `initials`) and unused primitives (`src/components/ui/badge.tsx`, `separator.tsx`) were removed.
- **Mobile touch baseline.** `src/app/globals.css` sets `-webkit-tap-highlight-color: transparent`, `-webkit-text-size-adjust: 100%` and `overscroll-behavior: none` on `html`, `overscroll-behavior: none` on `body`, `touch-action: manipulation` on interactive controls, and `user-select: none` + `-webkit-touch-callout: none` on buttons only. `src/app/layout.tsx` exports `viewport` (`colorScheme: "light dark"`, theme colours `#ffffff` light / `#0b1226` dark); the app shell root uses `h-dvh` while the 404 keeps `min-h-svh`. `viewport-fit=cover` and `env(safe-area-inset-*)` paddings are not enabled: the browser's default safe-area letterboxing keeps the top bar and sheets clear of a notch, and edge-to-edge would need padding on top bar, sheets and toasts.
- **`activeSprint(sprints)` returns only the sprint whose status is `active`** (or `undefined`); there is no fallback to the first sprint. Home shows "No active sprint", and the board starts on the `All open items` scope when none is active.
- **Unknown item keys get a generic metadata title.** `generateMetadata` in `src/app/(app)/items/[key]/page.tsx` returns `"Item"` for keys outside `itemsSeed` (seed keys keep `<key> · <title>`); the in-app view still shows "Item not found" for keys that do not exist. Items created in the browser are client-only until a backend supplies metadata.
- **No dev-only "Demo data / Worst case" toggle is shipped.** The seed in `src/data/` is the single fixture the friend replaces; worst cases are checked by code reading and targeted browser runs instead of adding permanent chrome.
- **Copy reads the store, not literals.** Screen descriptions, dialog copy, breadcrumbs, the sidebar tooltip and toast, and the New project dialog use `workspace.name` / `project.name` from `useApp()`. The only literal names left are the root `metadata` defaults in `src/app/layout.tsx` and the seed.
- **CI `check` is the standing guardrail.** `.github/workflows/check.yml` runs on `push` and `pull_request` with Node 26, Bun 1.5.0, `actions/checkout@v7` / `actions/setup-node@v7`, `bun install --frozen-lockfile`, `bun run typegen`, `bun run check`, `bun run lat:check` and `bun run build`, alongside pzz's `wish-lock` workflow and the commit-msg hook. The `typegen` step was added after the first run failed on `LayoutProps`: Next.js generates route helper types in `.next/types` only during `next dev`, `next build` or `next typegen`, so `check` cannot run first on a fresh clone.
- Because the Phase 4 passes changed interactive controls (wiki heading levels, the new-item metadata title, board scope fallback), `AGENTS.md` now points to ADR 0008 and the interaction patterns in `docs/SCREENS.md` before links, dialogs, tables, route changes, motion or small-screen rules are touched.

## Consequences

- **Positive:** one tile, one pluralizer and one number formatter across screens; a touch baseline that makes controls feel native without a framework; documented states are reachable; every push and pull request is gated by format, lint, types, knowledge graph and build; copy follows a renamed workspace or project.
- **Trade-offs:** the touch baseline is global and blunt (a selectable button needs an explicit exception); safe areas rely on browser letterboxing; every `activeSprint()` caller must handle `undefined` (home and board do); CI adds Node 26 and Bun 1.5.0 to the toolchain; items created in the browser keep a generic "Item" tab title until a backend exists. Real phones, real screen readers, 200 % browser zoom, RTL, Firefox/Safari and a 1,000-row dataset remain unverified.
