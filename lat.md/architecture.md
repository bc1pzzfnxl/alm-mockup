# ALM Mockup Architecture

What the repository is, what it deliberately is not, and the rules every screen follows.

## Product scope

The project is a UI-only mockup of an ALM workspace: workspace **Atlas**, project **Mistral**, signed-in user `ines@atlas.test`. It looks and behaves like a production app, but it has no backend, no network calls and no API routes.

- Every screen reads typed seed data from [[src/data/items.ts]], [[src/data/work.ts]] and [[src/data/workspace.ts]] through [[src/components/alm/app-provider.tsx]]; state lives in memory and a reload resets the demo.
- The app ships 20 static routes + the dynamic item page `/items/[key]` (prerendered for the 26 seeded items) + a 404 page: 21 page files under `src/app/(app)/` and [[src/app/not-found.tsx]]. Tier 1 covers the reference screens and the three item-type lists of ADR 0007; Tier 2 lays the base for the remaining sidebar entries.
- The audience is the friend who receives the UI: choices are written down in `docs/adr/`, the route map in [[docs/SCREENS.md]], the takeover guide in [[docs/HANDOFF.md]], and the French workflow in [[docs/WORKFLOW.md]].

## Stack

Next.js 16 App Router with React 19, Tailwind CSS v4 and shadcn/ui on the `ui-sdk` base, run with Bun (`bun --bun next …`). Vite+ runs lint, format and typecheck.

- Framework docs live in `node_modules/next/dist/docs/`; read the relevant guide before using framework APIs.
- Checks: `bun run typegen` (on a fresh clone, before `check`), `bun run check`, `bun run build`, `bun run lat:check`, replayed in CI by `.github/workflows/check.yml` on push and pull request (`bun install --frozen-lockfile`, `bun run typegen`, `bun run check`, `bun run lat:check`, `bun run build`; `actions/checkout@v7`, `actions/setup-node@v7`). CI is green on `master` in the public repository `bc1pzzfnxl/alm-mockup`; the first run failed on `LayoutProps` until `typegen` was added. No test runner is configured; Phases 2–4 were verified manually with headless Chrome.
- Local only: the app is meant to run with `bun run dev`; there is no deployment target.

## Components and design tokens

Panelo UI free blocks, shadcn/ui primitives and ALM tokens are the only building blocks; views compose them and keep custom code thin.

- Panelo UI items install into `src/components/panelo-ui/` in their UI SDK edition (`@panelo/<item>`). Imported by the app: `RecordsTable` (`blocks/tables/two`, patched), `PieChart` (`blocks/charts/pie-chart.tsx`) and `ThemeToggle`/`flipTheme` (`blocks/dashboard-pages/sixteen/parts.tsx`, patched); the rest is reference kit.
- shadcn/ui primitives live in `src/components/ui/` (button, command, dialog, input, input-group, label, skeleton, sonner, switch, textarea; the unused `badge` and `separator` were removed in Phase 4, and the `link` button variant uses `text-alm-blue`).
- `@outpacelabs/avatars` powers [[src/components/alm/person-avatar.tsx]]; Bklit UI is registered but not installed (ADR 0007); Cilo is not used because it only supports Base UI projects.
- [[src/app/globals.css]] carries the ALM palette sampled from the reference screens: navy sidebar `#161F3E`, accent `#4354D2`, canvas `#F5F6FB`, white cards and the four item-type colours (`--alm-blue`, `--alm-teal`, `--alm-amber`, `--alm-green`). Light and dark are both defined; components read tokens, never raw hex.
- Links use `text-alm-blue`, `--primary` is reserved for fills, `--destructive` is `#b42318` light / `#f28b82` dark (ADR 0008), and a global `prefers-reduced-motion` reset covers every primitive.
- Dark mode is a `dark` class on `<html>` persisted in `localStorage` under `panelo:theme`, applied before first paint by the inline script in [[src/app/layout.tsx]].
- The Phase 4 touch baseline lives in `src/app/globals.css` (`touch-action: manipulation`, `overscroll-behavior: none`, no tap highlight or callout on buttons); [[src/app/layout.tsx]] exports `viewport` (`colorScheme: "light dark"`, light `#ffffff` / dark `#0b1226` theme colours) and the shell root is `h-dvh`. `viewport-fit=cover` stays off, so browser letterboxing handles safe areas.
- Surfaces are flat Panelo cards (ADR 0010): [[src/components/alm/ui.tsx]] `panel` is `rounded-xl bg-card ring-1 ring-border/70` with no shadow; `StatCard` is neutral (ink icon, muted label, value, optional progress bar) and `IconTile` is the only, neutral, icon tile. Colour is reserved for type, status and priority pills, progress bars and charts; eyes/brows and sidebar group labels are sentence case.
- Shared display helpers keep output consistent: `IconTile` in [[src/components/alm/item-meta.tsx]] (quiet neutral icon tile), `pluralize` in [[src/lib/format.ts]], `formatNumber` in [[src/lib/items.ts]]; screens read `workspace.name` / `project.name` from `useApp()` instead of typed literals, and `activeSprint()` returns only an `active` sprint (or `undefined`).

## Application shell and store

The signed-in routes share one client shell and one in-memory store; the 404 page renders outside them.

- `src/app/(app)/layout.tsx` wraps pages in `AppProvider` ([[src/components/alm/app-provider.tsx]]) and `AppShell` ([[src/components/alm/app-shell.tsx]]) and mounts the Sonner toaster.
- `AppProvider` holds the mutable seed slices (items, revisions, activity, documents, acceptance tests, sign-offs, people, projects, releases), exposes static slices (sprints, GitLab, specification, wiki) and twelve actions that log activity.
- `AppShell` owns the top bar, the 240 px navy sidebar (`NAV_GROUPS`: Overview, Work, Governance), the 60 px collapsed rail, the mobile sheet, the `⌘K` command palette and the New project dialog.
- `DEMO_NOW = 2026-12-27T10:00:00Z` ([[src/data/workspace.ts]]) is the fixed clock for new revisions, activity entries, run dates, Project home's days-left count, the releases Today line and the item-form preview date.

## Documentation graph

Documentation is English except [[docs/WORKFLOW.md]], which is French and meant for the friend taking over.

- [[docs/SCREENS.md]] maps every route to its view, seed state, mutations and backend hook; [[docs/HANDOFF.md]] is the takeover guide.
- [[docs/adr/0001-nextjs-bun-stack.md]] to [[docs/adr/0010-flat-panelo-surfaces.md]] record the accepted decisions (stack, Panelo edition, UI-only mock, colours, vendored skill, flat routes, Phase 2 chart and route adjustments, Phase 3 review fixes, Phase 4 iteration and review fixes, flat Panelo surfaces and denser sidebar).
- [[docs/reviews/2026-12-27-phase-3-better-interface.md]] is the `better-interface` review record (18 findings, fixes, false positives, verification, `Approve` verdict, unverified items); [[docs/reviews/2026-12-27-phase-4-passes-and-code-review.md]] records the Phase 4 passes (break-ui, mobile-native, interrupt-ui), the Standards (7) and Spec (4) code review, the retro, the closing verification (Firefox 162, WebKit / Safari 27.2 UA, 200 % zoom equivalent, touch-phone emulation, `dir=rtl` overflow, accessibility tree, structure, reduced motion), the CI first-run fix (`bun run typegen`) and the remaining unverified items.
- [[src/components/alm/views/home-view.tsx]] is the flagship screen; see [[lat.md/screens.md]] for the behaviour of each screen family.

## Known limits

The mockup is deliberately incomplete where a backend or a product decision is needed.

- State resets on reload; only `panelo:theme` persists. No auth, uploads, network calls or API routes.
- The project switcher and New project are cosmetic; the data stays Mistral's. Routes are flat (no `/projects/[id]`); sidebar submenus are left to the friend.
- Invitations, document downloads, GitLab data, notifications, admin settings and project defaults are simulated; chart trends are period presets; the releases roadmap is CSS, not a Bklit Gantt.
- Accessibility and mobile behaviour are verified with headless Chromium/Firefox/WebKit, the accessibility tree and touch-phone emulation only; real screen readers, a physical phone, actual macOS/iOS Safari, a real 1,000-row dataset and an RTL locale remain unverified (200 % zoom was checked as its 720×450 CSS equivalent; `dir=rtl` overflows nothing on 22 routes).
- Items created in the browser get the generic "Item" tab title until a backend supplies metadata.
