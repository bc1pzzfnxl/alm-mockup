# ALM — UI mockup

A production-looking, **UI-only** mockup of an ALM (Application Lifecycle Management) dashboard for the **Mistral** project in the **Atlas** workspace. It is the starting base for a friend who will wire his backend and finish the sidebar submenus himself.

Reference screens of the old UI: [`docs/reference/project-home.jpg`](docs/reference/project-home.jpg) and [`docs/reference/create-item.jpg`](docs/reference/create-item.jpg).

## Stack

| Layer       | Choice                                                                                                         |
| ----------- | -------------------------------------------------------------------------------------------------------------- |
| Framework   | Next.js 16 (App Router, Turbopack) · React 19                                                                  |
| Styling     | Tailwind CSS v4 · shadcn/ui on the `ui-sdk` base (`ui-sdk-nova`)                                               |
| Blocks      | Panelo UI free items, UI SDK edition (`@panelo/<item>`)                                                        |
| Complements | Bklit UI charts (`@bklit/<chart>`), `@outpacelabs/avatars`                                                     |
| Runtime     | Bun (`bun --bun next …`)                                                                                       |
| Checks      | Vite+ (`vp check`: format + Oxlint + typecheck)                                                                |
| Tooling     | pzz (portless, lat.md, env.style, Wish)                                                                        |
| Agent skill | [`react-best-practices`](.agents/skills/react-best-practices/SKILL.md), pinned from `vercel-labs/agent-skills` |

## Run it

```bash
bun install
bun run dev        # http://localhost:3000
```

Local only: there is no backend, no database and no network call. Every screen reads typed seed data from `src/data/` and keeps its state in memory, so a reload resets the demo.

### Scripts

| Script                                                  | What it does                                                                            |
| ------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `bun run dev`                                           | Next.js dev server on the Bun runtime                                                   |
| `bun run build`                                         | Production build                                                                        |
| `bun run start`                                         | Serve the production build                                                              |
| `bun run check`                                         | Format, lint and typecheck in one pass (`vp check`); add `-- --fix` to apply safe fixes |
| `bun run lint` / `bun run format` / `bun run typecheck` | Individual Vite+ checks                                                                 |
| `bun run lat:check`                                     | Validate the `lat.md/` knowledge graph                                                  |
| `bun run dev:portless`                                  | Optional named local URL through portless                                               |

## Design direction

The original colour direction is kept and sampled into tokens in `src/app/globals.css`:

| Token                      | Light     | Use                           |
| -------------------------- | --------- | ----------------------------- |
| `--alm-navy` / `--sidebar` | `#161F3E` | Navy sidebar                  |
| `--alm-blue` / `--primary` | `#4354D2` | Primary actions, Requirements |
| `--alm-teal`               | `#2F7D7A` | Tasks                         |
| `--alm-amber`              | `#C7883F` | Defects                       |
| `--alm-green`              | `#2F8F6B` | Test cases                    |
| `--background`             | `#F5F6FB` | Cool-gray canvas              |
| `--card`                   | `#FFFFFF` | Cards and surfaces            |

Light is the default; the header toggle switches to a dark adaptation of the same palette. Typography is Inter, icons come from Keyline (Panelo blocks) and Lucide (shadcn primitives). The brand mark is in `public/logo.svg` and `src/app/icon.svg`.

## Project structure

```text
src/
  app/                  App Router pages, layout, global tokens
  components/
    panelo-ui/          Panelo UI free items (ui/, blocks/, hooks/, lib/)
    ui/                 shadcn/ui primitives (ui-sdk base)
  data/                 Typed seed data (single source of mock content)
  lib/                  Shared helpers
docs/
  WORKFLOW.md           The development workflow, in French, for the friend taking over
  adr/                  Architecture Decision Records (English)
  reference/            The two screenshots of the old UI
  SCREENS.md            Route ↔ blocks ↔ data map (Phase 2)
  HANDOFF.md            How to wire the backend and extend the UI
lat.md/                 lat.md knowledge graph (architecture, decisions)
.agents/skills/         pzz skills + pinned react-best-practices skill
GLOSSARY.md             Shared ALM and tooling vocabulary
```

## Documentation

- [`docs/WORKFLOW.md`](docs/WORKFLOW.md) — **French**. The step-by-step workflow the friend follows: framing, setup, building screens, interface review, iteration, handoff.
- [`GLOSSARY.md`](GLOSSARY.md) — shared vocabulary for the ALM domain and the tooling.
- [`docs/adr/`](docs/adr) — accepted decisions with their context and trade-offs.
- [`AGENTS.md`](AGENTS.md) — agent guidance, commands and conventions.

## How components are sourced

Everything on screen is composed from installed blocks and primitives; custom code stays thin.

```bash
# Panelo UI free items, UI SDK edition (already installed)
bunx --bun shadcn@latest add @panelo/<item>

# Bklit UI chart
bunx --bun shadcn@latest add @bklit/<chart>
```

Installed Panelo items: `dashboard-pages-16` (My Week Dashboard shell and patterns), `sidebars-4` (Workspace Sidebar), `tables-1` (Task Table), `tables-2` (Records Table), `tables-3` (Audit Log), `settings-1` (Appearance Settings), `sales-trend`, `trends-chart`, `activity-heatmap`, `pie-chart`.

Cilo is deliberately not used: its registry only supports shadcn projects on Base UI, while this project runs on the UI SDK base.

## License notes

Panelo UI free items are MIT. The vendored `react-best-practices` skill is MIT, © Vercel Labs, commit `18e8440f8e9eebe072fe1617bf19af957e942a97` (see `SOURCE.md` next to the skill).
