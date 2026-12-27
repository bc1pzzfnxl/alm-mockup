# ALM Mockup Architecture

What the repository is, what it deliberately is not, and the rules every screen follows.

## Product scope

The project is a UI-only mockup of an ALM workspace: workspace **Atlas**, project **Mistral**, signed-in user `ines@atlas.test`. It looks and behaves like a production app, but it has no backend, no network calls and no API routes.

- Every screen reads typed seed data from `src/data/` and keeps its state in memory; a reload resets the demo.
- Eleven primary routes cover the screens visible in `docs/reference/project-home.jpg` and `docs/reference/create-item.jpg`; secondary routes lay the base for the sidebar entries the friend will finish later.
- The audience is the friend who receives the UI: every non-trivial choice is written down in `docs/adr/` and the workflow in `docs/WORKFLOW.md`.

## Stack

Next.js 16 App Router with React 19, Tailwind CSS v4 and shadcn/ui on the `ui-sdk` base, run with Bun (`bun --bun next …`). Lint, format and typecheck go through Vite+ (`bun run check`).

- Framework docs live in `node_modules/next/dist/docs/`; read the relevant guide before using framework APIs.
- Checks: `bun run check`, `bun run build`, `bun run lat:check`. No test runner is configured yet.
- Local only: the app is meant to run with `bun run dev`.

## Components and design tokens

Panelo UI free blocks, the shadcn/ui primitives and the ALM theme tokens are the only building blocks; custom code stays thin and composes them.

- Panelo UI items install into `src/components/panelo-ui/` in their UI SDK edition (`@panelo/<item>`), so every control is also readable by agents through Vercel's UI SDK.
- shadcn/ui primitives live in `src/components/ui/`; the project was initialised with `--base ui-sdk` and style `ui-sdk-nova`.
- Bklit charts (`@bklit/<chart>`) and deterministic avatars (`@outpacelabs/avatars`) fill the few gaps; Cilo is not used because it only supports Base UI shadcn projects.
- `src/app/globals.css` carries the ALM colour direction sampled from the reference screenshots: navy sidebar `#161F3E`, blue accent `#4354D2`, cool-gray canvas `#F5F6FB`, white cards, and the four item-type colours (`--alm-blue`, `--alm-teal`, `--alm-amber`, `--alm-green`). Both light and dark themes are defined there; components read tokens, never raw hex values.
- Dark mode is a `dark` class on `<html>` persisted in `localStorage` under `panelo:theme`, applied before first paint by a small inline script in `src/app/layout.tsx`.

## Tooling

The pzz toolbox adds portless, lat.md, env.style, Vite+ checks and Wish; the Vercel react-best-practices skill is vendored for agents.

- `pzz init` owns the managed blocks in `AGENTS.md`, the `lat.md/` graph, `vite.config.ts`, and the helper scripts under `scripts/`.
- `.agents/skills/react-best-practices/` is a pinned copy of `vercel-labs/agent-skills` at commit `18e8440f8e9eebe072fe1617bf19af957e942a97` (MIT); read it before writing or reviewing React code.
- Documentation is English except [[docs/WORKFLOW.md]], which is French and meant for the friend taking over.
