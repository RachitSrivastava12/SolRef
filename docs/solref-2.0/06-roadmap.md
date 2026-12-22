# 6. Prioritized implementation roadmap

Every phase ends with `lint`, typecheck, tests, content checks and a production build passing, and
with your review before merging to `main`. Nothing is deployed to production without your approval.

## Phase 0 — Hygiene and safety (before anything else, about 1 day)

| | |
|---|---|
| **Build** | Decide on the browser-profile history issue. Fix 3 lint errors. Remove unused deps. Turn on `strict`. Stop calling the public mainnet RPC from every visitor. Correct `.env.example`. Add security headers |
| **Why** | Removes risk and noise before the migration |
| **Files** | `package.json`, `tsconfig.app.json`, `eslint.config.js`, `tailwind.config.ts`, `src/components/ui/*`, `src/pages/Landing.tsx`, `vercel.json`, `.env.example` |
| **Trade-off** | A history rewrite is destructive (needs approval). Strict mode may surface type errors in content parsers |
| **Accept** | 0 lint errors; tsc strict passes; bundle size recorded; your decision on history recorded |

## Phase 2 — Platform, IA, design system, search (about 2–3 weeks)

| | |
|---|---|
| **Build** | Astro migration (doc 7.1), Zod content schema, new nav/IA (doc 4), design tokens with light and dark modes (doc 8), Pagefind ⌘K, per-page metadata/OG/canonical, real 404s, redirects, `llms.txt`, Shiki, heading anchors, "last verified" badge, edit-on-GitHub link |
| **Why** | Fixes SEO and distribution. Gives every later phase a fast, typed place to land |
| **Files** | New: `astro.config.mjs`, `src/content/config.ts`, `src/layouts/*`, `src/pages/**/*.astro`. Moved: `src/components/*`, `src/lib/Diagrams.tsx`, `src/lib/Labs.tsx`. Removed: `src/App.tsx`, `src/main.tsx`, runtime parsers. Updated: `vercel.json`, CI workflow |
| **Trade-off** | About two weeks without new content. Accepted, because content written now would be rendered invisibly |
| **Accept** | Every URL in the old sitemap returns 200 or 301; each page has a unique `<title>`/description/OG image; `curl /docs/pda` contains the article text; prose pages ship <50 KB JS; ⌘K returns results in <50 ms locally; axe: 0 serious violations on 5 templates; Lighthouse mobile ≥95 perf/a11y/SEO on concept template |
| **Verify** | URL-diff script in CI, Playwright snapshots, Lighthouse CI |

## Phase 3 — Fix and deepen existing content + P0 references (about 3–4 weeks)

| | |
|---|---|
| **Build** | `examples/` workspace with pinned versions and CI execution. Rewrite all 39 examples to Kit (with web3.js v3 tabs where useful). New pages: Transaction formats (legacy/v0/v1, SIMD-0741), Commitment after Alpenglow, Deploying programs (SBPFv3/SIMD-0500, loader, upgrade authority), Testing (LiteSVM/Mollusk/Surfpool), Client SDK decision + migration guides (web3.js v1→v3, v1→Kit), Anchor 1.x migration, Transaction landing at 200 ms. Classify every `unclassified` page. Recruit 1–2 named reviewers |
| **Why** | Makes the existing corpus correct and runnable. Covers the changes that affect developers' code right now |
| **Accept** | 0 `unclassified`; all examples compile; runnable ones pass in CI; ≥10 pages `expert-reviewed` with named reviewer; each new page has primary sources per key fact |

## Phase 4 — Security, internals depth, quantum, infra (about 4–6 weeks, parallelizable)

| | |
|---|---|
| **Build** | Security catalogue: 5 highest-frequency classes first (signer, owner, PDA validation, arbitrary CPI, account closure/reinit), then the rest, each with Anchor 1.x + Pinocchio vulnerable/fixed code and a LiteSVM exploit test. Deep dives for svm-bytecode, banking-stage, accountsdb (from the June backlog), plus Firedancer architecture. Post-quantum research page. Infra: Yellowstone/Geyser indexing with `bank_id`, RPC + WebSockets, landing |
| **Accept** | Each security page's exploit test fails on vulnerable code and passes on fixed code in CI; quantum page passes a checklist ("does not claim protocol-level PQ resistance"; separates vault from protocol); deep dives cite Agave source paths at a pinned commit |

## Phase 5 — Tools (about 2 weeks)

| | |
|---|---|
| **Build** | 5 tools (doc 9 #8): transaction decoder (v1-aware), PDA deriver, Anchor discriminator + account layout decoder, fee/CU calculator (legacy/v0/v1 models), token amount converter. Existing labs re-homed under `/tools` |
| **Accept** | Each tool's core is a pure module with ≥90% test coverage; no tool accepts secret material (lint rule + review); URL-hash sharing round-trips; works offline after load except RPC lookups |

## Phase 6 — Radar and freshness automation (about 2 weeks)

| | |
|---|---|
| **Build** | Collectors and detectors (doc 7.4), daily Action opening one review PR, `/radar` with status timelines, RSS, "what changed" panels on pages. Seed with the ~15 entries from research §2 |
| **Accept** | Fixture tests: a synthetic feature activation flags the dependent pages; a conflicting status fails CI; a real daily run produces a PR or a "no changes" summary; no auto-merge path exists |

## Phase 7 — Agent integrations; assistant only if gated criteria are met

| | |
|---|---|
| **Build** | Read-only MCP server + `llms-full.txt`. Assistant per doc 7.6 **only if** the gate is met |
| **Accept** | MCP tools return the same data as the site; assistant (if built) passes an injection test suite and falls back gracefully with no provider |

## Phase 8 — Hardening and launch

Performance budgets, full a11y pass (keyboard on all labs), security headers verified, link check
clean, OG images for all pages, public changelog, contribution and correction workflow docs, and a
launch checklist. Deploy only with your approval.

## Sequencing rationale

The platform comes first because content written into a page that search engines cannot see does
not compound. Correctness of existing content comes before new breadth, because the site's
differentiation is trust. Security and tooling come before DeFi guides, because every developer needs them.
Automation comes after there is enough metadata (`dependsOn`) for it to act on.
