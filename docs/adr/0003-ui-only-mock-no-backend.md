# ADR 0003 — UI-only mock: typed seed data, no backend

- **Status:** Accepted
- **Date:** 2026-12-27

## Context

The friend already has, or will build, the backend. The mockup's job is to show how the product should look and feel, and to keep the UI code easy to wire later. A fake API layer, a local database or a mock server would only add code the friend has to delete.

## Decision

- **No backend of any kind:** no API routes, server actions, databases, auth providers, `fetch` calls or third-party network requests at runtime.
- **Typed seed data in `src/data/`** (TypeScript strict): workspace Atlas, project Mistral, user `ines@atlas.test`, item `TA-15A` ("je test le track"), revisions, activity entries, releases and the other seeded records live there as plain constants typed by the domain types.
- **State is in memory** (React state and context in client components). Creating, editing or deleting an item, toggling a setting or switching theme updates memory only, with toasts and Undo where the UI promises them.
- **Reload resets to seed.** No domain data is persisted in `localStorage`, `sessionStorage`, cookies or IndexedDB. The one deliberate exception is the theme preference: `localStorage["panelo:theme"]` is read before first paint by the inline script in `src/app/layout.tsx` and written by Panelo's `ThemeToggle` (`src/components/panelo-ui/blocks/dashboard-pages/sixteen/parts.tsx`). With no stored key, the theme is light.
- **UI-level functionality is real:** dialogs open, forms validate and submit into memory, tables filter and sort, the command palette navigates, keyboard and focus behaviour work.
- Dates and counts are fixed seed values around 2026-12-26, not `Date.now()`, so renders stay deterministic.

## Consequences

- **Positive:** nothing to mock away later; the friend replaces reads from `src/data/` with his API calls and keeps the presentation; deterministic seed data makes screenshots and reviews reproducible; the only browser storage is the theme key, which survives a reload but carries no domain data.
- **Trade-offs:** no persistence, no multi-user behaviour, no server validation; a reload loses edits (only the light/dark choice survives, via `panelo:theme`); flows that would need a server (file upload, real GitLab sync) exist as seed state only; domain types and seed data must be kept in step by hand.
