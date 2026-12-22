# 8. Design direction

## Position

The current design (pure black, neutral greys, one green accent, Geist + JetBrains Mono) is a good
base and you have said you like it. 2.0 should **refine it into a system**, not replace it:
add a light theme, move styles from inline objects into tokens and components, and treat
documentation pages as the main product rather than a marketing surface.

## Principles

1. **Answer above the fold.** Every concept page opens with title, status, verification line and
   TL;DR. A reader gets the answer without scrolling.
2. **Status is visible, not decorative.** Each page has a status badge (`Live`, `Queued`,
   `Proposed`, `Research`, `Historical`) using the same five colours everywhere: on pages, in search
   results, in Radar and in the sidebar.
3. **Density with rhythm.** A 4 px spacing scale and a 16/17 px body size at 1.65 line-height in a
   68–72ch measure. Tables are first-class (key facts, comparisons), and code is never wider than
   the content column without horizontal scroll.
4. **Green means action or live.** Use the `#14f195` accent only for links, focus rings, the
   primary button and the `Live` status. Never for decoration.
5. **Motion has a job.** 120–180 ms transitions for state changes (palette open, tab switch, copy
   confirmation). No scroll-triggered reveal animations on docs pages. Honour
   `prefers-reduced-motion`.
6. **No glass, no gradient cards, no hero illustrations on docs.** The landing can keep the rays
   map, but it should be smaller and placed below the search.

## Tokens (proposed)

| Token | Dark | Light |
|---|---|---|
| `--bg` | `#000000` | `#ffffff` |
| `--surface-1/2/3` | `#0a0a0a / #111 / #181818` | `#fafafa / #f4f4f5 / #ececee` |
| `--line` | `#1f1f1f` | `#e4e4e7` |
| `--text` | `#fafafa` | `#0a0a0a` |
| `--text-mid` | `#b2b2b2` | `#3f3f46` |
| `--text-dim` | `#8a8a8a` (raised from `#767676` for small mono labels) | `#71717a` |
| `--accent` | `#14f195` | `#008a52` (AA on white) |
| Status | live `#14f195`, queued `#f5c451`, proposed `#7aa2ff`, research `#b48cff`, historical `#8a8a8a` | darker equivalents meeting AA |

Typography: Geist (UI and prose) and JetBrains Mono (code, ids, slots, feature keys). Headings
tracked tight (`-0.02em`), with tabular numerals for all numbers in tables.

## Layout

```
┌───────────────────────────────────────────────────────────────────────────┐
│ SolRef   Reference  Guides  Security  Radar  Tools        [⌘K search…] ◐ ⎇ │
├────────────┬───────────────────────────────────────────────┬──────────────┤
│ Sidebar    │ Foundations / Transactions                     │ On this page │
│ (groups,   │ Transaction formats         [Live] [Verified ·  │  TL;DR       │
│  status    │                              2026-12-22]        │  Model       │
│  dots)     │ TL;DR ...                                       │  How it works│
│            │ ┌ diagram ───────────────────────────────────┐ │  Example     │
│            │ └────────────────────────────────────────────┘ │  Mistakes    │
│            │ [Kit] [web3.js v3] [Anchor] [Pinocchio]  copy   │  Changed     │
│            │ ```code```                                      │  Sources     │
│            │ What changed recently → Radar: SIMD-0741        │              │
└────────────┴───────────────────────────────────────────────┴──────────────┘
```

Mobile: sidebar becomes a sheet, the TOC collapses into a "On this page" dropdown under the title,
code tabs scroll horizontally, and the ⌘K entry becomes a search button in the header.

## Home page

Above the fold, on one screen:

> **Everything you need to understand, build and engineer on Solana.**
> *[ Search concepts, errors, APIs… ⌘K ]*
> Reference · Guides · Security · Radar · Tools (as five plain entry rows with one-line descriptions)

Below: "Changed recently" (latest 5 Radar entries with status badges), "Start a path" (paths as
a compact list), and the existing rays map as an optional "explore the system" visual. Remove
the "be a dot sol" tagline from the title and meta, because it does not describe the product.

## Diagrams

Keep the existing SVG toolkit (`Wrap`, `Node`, `Pipeline`). Add theme-aware colours through CSS
variables, a "copy as SVG/PNG" control (good for sharing and for educators), and a rule that every
diagram has an HTML caption plus a text alternative.

## Reference points (inspiration, not imitation)

- Stripe Docs: 3-pane layout, language tabs that persist across pages.
- Rust docs and MDN: status and compatibility shown inline, plain dense prose.
- Linear and Vercel: restrained colour, crisp type, fast palette.
- Ethereum.org: a clear split between "learn" and "build" audiences.

## Review method

Before Phase 2 merges, take Chrome-headless screenshots of 5 templates × 2 themes × 2 viewports and
put them side by side in the PR. Run the `design-taste` and `frontend-design-guidelines` checklists
(available in this environment) as review passes, not as generators.
