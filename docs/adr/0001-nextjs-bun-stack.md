# ADR 0001 — Next.js 16 + Bun as the application stack

- **Status:** Accepted
- **Date:** 2026-12-27

## Context

The deliverable is a production-looking UI mockup of an ALM dashboard that a friend will later connect to his own backend. The code must be modern, typed end to end, quick to iterate on for both an agent and a human, and runnable locally with one command. Nothing is deployed and no server infrastructure is needed.

## Decision

Build the app with the stack installed in Phase 1 and pinned in `package.json`:

- **Next.js 16.5.3** (App Router, `src/` directory, Turbopack, `cacheComponents`) and **React 19.3.1**.
- **Tailwind CSS 4.3.3** through `@tailwindcss/turbopack`, plus **shadcn/ui** for primitives (see ADR 0002).
- **TypeScript strict** and **Vite+ 1.12.0** (`vite-plus`) as the single format/lint/typecheck toolchain: `bun run check` is `vp check` (Oxfmt format, Oxlint type-aware lint, tsrs typecheck). `create-next-app --biome` scaffolded Biome 2.4.2 first, but Biome was removed (`bun remove @biomejs/biome`, `biome.json` deleted) once `pzz init` added Vite+.
- **Bun 1.5.0** as package manager and runtime: every script calls `bun --bun next …` (`dev`, `build`, `start`), so Next.js only starts on the Bun runtime.
- **pzz 1.3.0 tooling** on top: portless (`bun run dev:portless`), lat.md (`bun run lat:check`), env.style, Tear (`@anomaly/tear`), TLA (`tla`), Wish (`.wish.json`, `scripts/wish-*`, `.github/workflows/wish-lock.yml`, commit-msg hook), `vite.config.ts`, the managed blocks in `AGENTS.md`, and the ten `pzz-*` skills under `.agents/skills/`.
- **Scripts:** `check` (`vp check`), `lint` (`vp lint`), `format` (`vp fmt`), `format:check` (`vp fmt --check`), `typecheck` (`vp check --no-fmt --no-lint`), `dev:portless`, `lat:check`, `lat:init`, `pzz:init`, `pzz:update`, `dev:test`.
- **Local only:** no deployment target and no hosted services; the only GitHub workflow is the Wish lock check.

Next.js 16 differs from older versions in APIs and file conventions. Read `node_modules/next/dist/docs/` before changing framework code.

## Consequences

- **Positive:** one toolchain for packages, scripts and runtime; strict typing catches shape errors in seed data and props; Tailwind v4 needs no config file; Vite+ replaces separate formatter, linter and typechecker commands with the single `bun run check`.
- **Trade-offs:** Next.js 16 and `cacheComponents` are recent, so older examples mislead; choosing Bun means a friend who works on Node-only flows must still install Bun; pzz adds scripts, hooks, Tear/TLA/Wish tooling and a CI workflow he did not choose and should be kept or removed deliberately; Vite+ replaced Biome after the scaffold, so the `--biome` flag in the Phase 1 history is a detour, not a dependency.
