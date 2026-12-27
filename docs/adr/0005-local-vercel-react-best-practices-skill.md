# ADR 0005 — Local Vercel react-best-practices skill

- **Status:** Accepted
- **Date:** 2026-12-27

## Context

Agents writing React 19 and Next.js 16 code tend to reintroduce known performance problems: request waterfalls, oversized client bundles, unnecessary re-renders, misplaced `"use client"`. Vercel publishes `vercel-labs/agent-skills` with `skills/react-best-practices` (70 rules in 8 priority categories, from `async-` to `advanced-`), under the MIT licence per the repository README (© Vercel Labs; the repository has no standalone LICENSE file). The decision is to work with a local copy instead of relying on the model's memory.

## Decision

- Copy `skills/react-best-practices` from `vercel-labs/agent-skills` into `.agents/skills/react-best-practices/` with a shallow, blobless, sparse clone, without its `.git` directory.
- **Pin commit `18e8440f8e9eebe072fe1617bf19af957e942a97`** (2026-12-11, "fix: Use REFERENCE.md files instead of AGENTS.md to not leak tokens"). Files: `SKILL.md`, `REFERENCE.md`, `rules/` (70 rule files), `README.md`, `metadata.json`, plus a local `SOURCE.md` recording the source repository URL, the pinned commit and the refresh command. The harness auto-discovers the skill as `vercel-react-best-practices` from `.agents/skills/react-best-practices/`.
- **Apply on write:** before writing or refactoring React/Next.js code, read `SKILL.md` and the rule files that match the task.
- **Apply on review:** when reviewing a diff, check it against the rule categories in priority order. In this UI-only mock, rules about server data fetching, caching and network waterfalls apply only to what the mock actually does (ADR 0003) and never justify adding a network call.
- **Update deliberately:** to move to a newer commit, bump the SHA here, in `SOURCE.md` and in `docs/WORKFLOW.md`.

## Consequences

- **Positive:** reviewable, offline, reproducible guidance; the friend can read the same rules; rule files are narrow enough to load on demand.
- **Trade-offs:** the copy does not auto-update and can drift from upstream; `REFERENCE.md` is large, so only load the rules a task needs; project conventions (Vite+ checks, Tailwind v4, Panelo/shadcn idioms) win when a generic Vercel example conflicts.
