# ADR 0010 — Flat Panelo surfaces, quiet KPI cards and a denser sidebar

- **Status:** Accepted
- **Date:** 2026-12-27

## Context

A design review of the Phase 4 build flagged three tells that made the mockup read as generic AI-generated UI instead of Panelo UI: coloured decoration on cards (the four KPI cards carried coloured top strips and tinted icon tiles, and hover states lifted cards with shadows), surfaces that mixed borders, shadows and coloured rings instead of Panelo's flat hairline rings, and a navy sidebar that was wider and airier than Panelo's own sidebars (252 px, four groups, extra group spacing), pushing Wiki below the fold at 1366×768. The home screen also carried two "Board" actions, one of them a second filled primary button. The ALM colour direction (navy sidebar, indigo accent, cool-gray canvas, white cards, four item-type colours) is still the identity to keep.

## Decision

- **Panels are flat.** `panel` (used by `Panel`, `StatCard` and every table wrapper) is `rounded-xl bg-card ring-1 ring-border/70` — Panelo's own surface recipe ("hairline ring, no shadow; the page is flat and the lines do the work"). Shadows remain only on true overlays (dialogs, sheets, menus, popovers, toasts) and the small release bar.
- **KPI cards are quiet.** `StatCard` has no coloured top strip, no tinted icon tile and no hover lift: a hairline-ring card with a neutral ink icon, muted label, 30 px tabular value, hint and an optional progress bar. Colour on the home is kept for meaning: the four item-type tokens stay in the palette and appear in type, status and priority pills, the sprint progress bar and the charts.
- **One neutral icon tile.** `IconTile` (`item-meta.tsx`) is the only icon tile: muted icon on `bg-foreground/[0.045]` with an inset hairline ring; no per-type tint.
- **Quieter labels.** `PageHeader` eyebrows and sidebar group labels are sentence case, medium weight, 11–12.5 px — no uppercase, no wide tracking. They read as quiet section labels, not template overlines.
- **Denser sidebar.** 240 px wide (60 px collapsed rail), three groups (Overview, Work, Governance — Access and Wiki join Governance), 32 px rows with 1 px gaps, 11 px group labels with tighter padding, a 36 px project switcher with a flat mark (`bg-white/10` inset ring, no gradient or inset highlight), and a workspace card whose second line is the job title. All 14 destinations plus the workspace card and Documentation fit at 1366×768 without scrolling the nav.
- **One primary action per view.** The home team card keeps the `Access` link and drops its filled `Board` button; `Board` stays as the header's outline action and `New item` is the only filled button on the screen. The active-sprint card in Backlog loses its blue ring highlight and relies on its `Active` pill.

## Consequences

- **Positive:** the shell and screens match Panelo's own visual language (flat hairlines, restrained colour, sentence-case labels) while keeping the navy sidebar and blue accent; the home reads calmer, the sidebar fits a 768 px-high viewport, and colour carries status or data only.
- **Trade-offs:** the reference screenshot's colour-coded stat-card top borders are dropped (the four item-type colours live on the pills, the progress bar, the charts and the tokens); new cards default to `panel` and stay flat unless they are overlays; `StatCard` no longer takes a `tone` prop for decoration (only the optional progress bar accepts a tone).
