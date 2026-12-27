# ADR 0004 — Keep the ALM colour direction

- **Status:** Accepted
- **Date:** 2026-12-27

## Context

The reference screenshots (`docs/reference/project-home.jpg`, `docs/reference/create-item.jpg`) show the current ALM interface. Its layout is rough, but its identity is clear: dark navy sidebar, one blue accent, a light cool-gray canvas, white cards and colour-coded stat cards. The decision is to keep that identity and refine the execution rather than redesign the palette. Values below were sampled from the JPGs, so they are close anchors rather than pixel-exact brand values.

| Role                   | Sampled                                    | Notes                                                                  |
| ---------------------- | ------------------------------------------ | ---------------------------------------------------------------------- |
| Sidebar navy           | `#161F3E`                                  | flat background of the whole sidebar                                   |
| Sidebar workspace card | `#25365E`                                  | fill of the Atlas card, hairline around `#283C66`                      |
| Sidebar active item    | `#374CB7`                                  | Project home / Requirements highlight                                  |
| Blue accent            | `#4053D4`                                  | New project, Board and Save buttons; logo bars `#4756C5` and `#7887F1` |
| Canvas                 | `#F4F5FA`                                  | cool gray behind every card (also sampled `#F5F6FB`)                   |
| Card                   | `#FFFFFF`                                  | fill, border about `#E2E2EA`                                           |
| Stat-card top borders  | `#4D5699`, `#3C706F`, `#BA9775`, `#3C706F` | Requirements, Tasks, Defects, Test cases, in that order                |
| Mint and teal          | `#74E2C5`, `#3CA99A`                       | avatar disc, logo teal                                                 |
| Badge and link tint    | `#ECEFFD`, `#5460AD`                       | Demo badge fill, link text (anti-aliased sample)                       |

In `project-home.jpg` the Test cases border samples the same teal as Tasks, while green lives in the avatar and logo; the mock keeps a distinct green-family test-case token so the four stat cards read apart.

## Decision

- Map the anchors onto the shadcn/Panelo semantic tokens in `src/app/globals.css`, normalised rather than copied byte for byte: `--sidebar` `#161f3e`, `--primary` `#4354d2` (sampled `#4053D4`), `--background` `#f5f6fb` (sampled `#F4F5FA`), `--card` `#ffffff`, `--border` `#e3e7f1`, `--foreground` `#101b35`, `--muted-foreground` `#5e6b84`.
- Give the four item types their own tokens (`--alm-blue`, `--alm-teal`, `--alm-amber`, `--alm-green`, mirrored in `--chart-1` to `--chart-4`): blue `#4354d2`, teal `#2f7d7a`, amber `#c7883f`, green `#2f8f6b`.
- Panelo blocks keep their own class names but read these tokens, so one accent re-themes sidebar highlights, buttons, links and charts.
- **Light is the default** (`:root`); a dark toggle adds `.dark` on `<html>` and swaps in deep navy surfaces (`--background` `#0b1226`, `--card` `#111b36`, `--sidebar` `#0c142b`) with the same accent (`--primary` `#4c5fe0`) and status families, body text at 4.5:1 or better.

## Consequences

- **Positive:** the friend and existing users recognise their product; Panelo and shadcn components look native with little per-component styling; light and dark share one token set; `src/app/globals.css` is the single source of truth when it and this ADR disagree.
- **Trade-offs:** sampled JPG values are approximate and were normalised (accent, canvas, border, ink, link); default Panelo demo palettes must be overridden; a distinct test-case green departs slightly from the reference, where Tasks and Test cases share teal.
