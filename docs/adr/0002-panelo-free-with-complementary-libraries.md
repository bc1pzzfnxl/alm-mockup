# ADR 0002 — Panelo free items with complementary free libraries

- **Status:** Accepted
- **Date:** 2026-12-27

## Context

The dashboard must look finished without designing every block from scratch. Panelo UI's closest fits for ALM (Issue Tracker, Project Overview, Task Board, App Sidebar) are Pro items sold at a one-time price, and the decision was to use free items only. Panelo's free items come in two editions: the **UI SDK edition** (`@panelo/<item>`, shadcn style `ui-sdk-nova`) and the **Base UI edition** (`@panelo/<item>-base`). Vercel's UI SDK is not a second installation step: Panelo's UI SDK edition is built on it, so installing a Panelo item brings in `@ui-sdk/react`, `@ui-sdk/core` and the shared Panelo primitives.

## Decision

- Initialise shadcn on the **UI SDK base** and install Panelo free items with `bunx --bun shadcn@latest add @panelo/<item>` into `src/components/panelo-ui/`; `components.json` registers `@panelo` → `https://www.paneloui.com/r/{name}.json` and `@bklit` → `https://bklit.com/r/{name}.json`.
- Seeded set: `dashboard-pages-16` (My Week Dashboard: workspace sidebar, sprint and delivery cards, activity, new-issue dialog, toasts with Undo, light/dark toggle), `sidebars-4`, `tables-1`, `tables-2`, `tables-3`, `settings-1`, and the charts `sales-trend`, `trends-chart`, `activity-heatmap`, `pie-chart`.
- Compose screens from those blocks plus **shadcn/ui primitives** in `src/components/ui/`. Write a custom component only when no block or primitive covers the need.
- Add complementary free libraries only for a concrete gap: **Bklit UI** (`@bklit`, registered but nothing installed yet) for Gantt and gauge charts (release timeline, coverage, sign-off progress), and **@outpacelabs/avatars** (0.6.0, installed) for deterministic avatars seeded from the user's email.
- **Cilo** was evaluated for shadcn blocks that Panelo and shadcn do not cover, but its docs state Base UI only (Base UI shadcn styles) and its registry rejects UI SDK projects. It is not registered in `components.json` and was dropped from the toolchain; revisiting it requires either a Cilo UI SDK edition or an explicit, reviewed decision to bring Base UI primitives in alongside.
- Everything renders through the ALM tokens of ADR 0004; library demo palettes are stripped.

## Consequences

- **Positive:** zero licence cost; every block lands as editable source; Panelo's accessible primitives and toasts give a finished feel; avatars need no stored images and make no network requests.
- **Trade-offs:** no ALM-specific Pro block, so the shell, stat cards and item views are assembled by hand; Panelo blocks ship demo content that must be removed; Cilo, the intended fallback for uncovered blocks, rejects UI SDK projects and was dropped, so those blocks are composed from shadcn/ui primitives for now; the two registered registries mean two upgrade paths.
