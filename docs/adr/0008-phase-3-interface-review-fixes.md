# ADR 0008 — Phase 3: interface review fixes

- **Status:** Accepted
- **Date:** 2026-12-27

## Context

Phase 3 ran the `better-interface` review over the Phase 2 build: seven domain reviews, a 66 page-configuration headless-Chrome audit and keyboard/focus walks. The full record is `docs/reviews/2026-12-27-phase-3-better-interface.md`. Ten HIGH, six MEDIUM and two LOW findings came out. The accessibility fixes are not one-off patches: they settle how links, destructive colours, motion, dialogs, route changes, tables and small screens must be built from now on.

## Decision

- **Links vs fills.** Text links use `text-alm-blue` (`--alm-blue`: `#4354d2` light, `#7f8df2` dark). `--primary` is a fill token (buttons, active pills) and its dark value `#4c5fe0` must not be used for text.
- **Destructive colour.** `--destructive` is `#b42318` light and `#f28b82` dark, so destructive text (`Delete item`, `Today` chip) passes 4.5:1 on its tinted backgrounds.
- **Motion.** `src/app/globals.css` keeps a global `@media (prefers-reduced-motion: reduce)` reset (animations and transitions 0.01 ms, iteration 1, no delay, `scroll-behavior: auto`); new motion relies on it rather than adding per-component guards.
- **Dialogs.** The `Dialog` root stays mounted with controlled `open` / `onOpenChange`; the form body is a child that unmounts on close (resetting fields); no native `autoFocus`. UI SDK focuses the first field and restores focus to the trigger. Applied to New project, New document, Invite member, New release and the Delete item confirmation.
- **Route changes.** `AppShell` owns scroll and focus on navigation: a `pathname` effect scrolls `<main>` to top and focuses the new `<h1>` (`tabindex="-1"`), with `main:focus, h1:focus { outline: none }`.
- **RecordsTable (patched Panelo block).** Adds `headingLevel` (`"h1"` default, `"h2"` where the page has its own `h1`), higher-contrast foreground levels, and invisible `before:` pseudo-element hit areas for the 13 px row checkbox and 16×24 drag handle. Title cells are owned by each view: a real `<Link>` or `<button>` with `stopPropagation`, while row click stays for pointer users.
- **Small screens.** Below `sm`, "New project" is icon-only with `aria-label="New project"`, and the `/admin` roles matrix becomes stacked role cards; from `sm` up the table sits in a `tabIndex={0}` scroll region with `overscroll-contain`. Modals use `overscroll-contain`; shared controls list transition properties explicitly.

## Consequences

- **Positive:** every keyboard path, contrast pair, 320 px layout and dialog focus return is verified in the same phase; tokens and patterns are reusable, so the next screen inherits the fixes; the review can be repeated from the record.
- **Trade-offs:** `RecordsTable`, the five dialogs and `AppShell` carry ALM-specific patches that must be re-applied after `shadcn add --overwrite`; the global reduced-motion reset is blunt (an opt-out would need a deliberate exception); the 24 px hit areas are invisible to rectangle-based audits; real screen readers, physical touch, 200 % browser zoom, RTL and Firefox/Safari remain unverified.
