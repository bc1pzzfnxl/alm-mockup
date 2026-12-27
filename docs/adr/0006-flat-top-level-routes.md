# ADR 0006 — Flat top-level routes for a single seeded project

- **Status:** Accepted
- **Date:** 2026-12-27

## Context

A real ALM is multi-workspace and multi-project, and the reference UI shows project navigation inside a workspace ("Atlas") with a project ("Mistral"). Nesting routes under `/projects/[id]/…` would model that faithfully, but the mock has exactly one seeded project. The goal is to lay a broad, clean base the friend can extend, not to build tenancy.

## Decision

- Use **flat top-level App Router routes** with no `/projects/[id]` segment:
  - **Tier 1 (deep):** `/` (Project home), `/requirements`, `/items/new`, `/items/[key]`, `/backlog`, `/board`, `/activity`, `/charts`, `/releases`, `/acceptance-tests`.
  - **Tier 2 (real but lighter):** `/specification`, `/documents`, `/impact-and-sign-offs`, `/gitlab`, `/access`, `/wiki`, `/admin`, `/settings`, plus `not-found.tsx`.
- The single seeded project is **Mistral** in workspace **Atlas**, with user `ines@atlas.test`; the sidebar, command palette and "New project" dialog all read that seed.
- Route paths, labels and icons are defined in one navigation module so a later move under `/projects/[id]/` is mechanical.
- **Deferred:** the `/projects/[id]` segment, workspace switching, multiple projects and per-project seed selection.

## Consequences

- **Positive:** short URLs that match the sidebar labels; every sidebar entry exists from day one; Tier 2 routes share the app shell without pretending to be finished; a new route is one folder each.
- **Trade-offs:** links are not shareable across projects, and the "New project" dialog cannot really create a navigable project; migrating to nested routes later means moving files and updating the navigation module, and any hard-coded path outside it must be found.
