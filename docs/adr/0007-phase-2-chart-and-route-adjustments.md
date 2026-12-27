# ADR 0007 — Phase 2: Bklit dropped, three item-type list routes added

- **Status:** Accepted
- **Date:** 2026-12-27

## Context

Phase 2 built every route listed in `docs/SCREENS.md`. Two assumptions from earlier ADRs did not survive contact with the registry and the rebuilt Project home. First, ADR 0002 planned **Bklit UI** for Gantt and gauge charts. Registry inspection showed `@bklit/gantt-chart` pulls 25 files plus 6 further registry items (patterns, chart context, x axis, tooltip, legend, weekends, deadline) and `motion`, while `@bklit/gauge-chart` pulls 13 files plus `motion`, `d3-shape` and `@number-flow/react`. Second, ADR 0006 listed `/requirements` and `/acceptance-tests` but no list routes for tasks, defects and test cases, while the rebuilt Project home shows four KPI cards (Requirements, Tasks, Defects, Test cases) and each one should land on a real list.

## Decision

- **Do not install Bklit UI in Phase 2.** Charts are built from Panelo's `PieChart` plus token-driven inline SVG and CSS: the test pass-rate trend, items by priority, defects opened vs resolved, and the releases roadmap timeline. `@bklit` stays registered in `components.json` (`https://bklit.com/r/{name}.json`), so a Bklit chart remains one `shadcn add` away.
- **Add three thin item-type list routes** beyond ADR 0006's list: `/tasks`, `/defects` and `/test-cases`. They render the same `ItemsListView` and patched Panelo `RecordsTable` as `/requirements`, with the type driving columns, saved views and the export name.
- This ADR amends ADR 0002 (Bklit usage) and ADR 0006 (route list) without rewriting them.

## Consequences

- **Positive:** no `motion`, `d3-shape` or `@number-flow/react` dependency for two chart types; one visual language for every chart because every colour comes from the ALM tokens in light and dark; all four home KPIs and the command palette have real destinations; one shared list view serves four routes.
- **Trade-offs:** the releases roadmap is a CSS timeline, less interactive than Bklit's Gantt (no pan, zoom or dependency links); the weekly trend series are deterministic period presets ending on the live seed value, not derived from history; three more thin route files and their list states to keep reviewed. If a pan-and-zoom roadmap or a gauge becomes necessary, install `@bklit/gantt-chart` or `@bklit/gauge-chart`, map their colours to the ALM tokens and record the change in a new ADR.
