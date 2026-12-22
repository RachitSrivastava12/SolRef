# SolRef 2.0 — implementation progress

Branch: `solref-2.0` (from `origin/main` @ `5e4af82`). Nothing has been merged to `main` or force-pushed, and
production has not changed (still `5e4af82`). The branch is pushed and Vercel builds **Preview** deployments from it. Measurements are real runs on the author's machine (Apple Silicon, Chrome stable, local
static servers). They are not estimates.

## Status board

| Phase | Item | Status |
|---|---|---|
| 0 | Exposure assessment (paths, categories, counts only) | ✅ `security/chrome-profile-exposure.md` |
| 0 | Ignore rules, hygiene gate, gitleaks CI, documented exception | ✅ commit `0536d22` |
| 0 | History-cleanup plan | ✅ written, **not executed** (needs approval) |
| 0 | Licensing check | ✅ `licensing-check.md`. MIT **not applied**, pending grant terms |
| 1 | Astro proof of concept (landing, concept + deep dive, track, labs, search, nav, 404) | ✅ passes acceptance criteria (below) |
| 1 | Port remaining routes (`/docs`, `/deep-dives`, `/learn`, `/innovations`, `/lifecycle`, `/sandwich`, `/resources`) | ✅ all 56 sitemap URLs + 404 build statically |
| 1 | Switch build/deploy to Astro, retire Vite SPA entry, Vercel config | ✅ in branch (**not deployed**). See "Cut-over" below |
| 1 | Per-page Open Graph cards (1200×630, satori + resvg), self-hosted fonts | ✅ `c27582c`. Missing `og:image` resolved |
| 1 | Stricter TypeScript (`strict`, `noImplicitReturns`, `noUnusedLocals`, `noFallthroughCasesInSwitch`) | ✅ `91cbd4c`. 0 errors; 2 real fixes, nothing suppressed |
| 1 | Browser error monitor reviewed and tightened | ✅ see "Browser monitor" below |
| 4 | Verification engine: claims registry, on-chain gates, registries, SIMDs, scheduled PR workflow | ✅ `0073111`, `255e2e9` |
| 4 | First content correction found by the engine (200 ms block limits) | ✅ `de5332f` |
| 5 | Radar: 11 entries, derived status, filters, entry pages, method page, RSS | ✅ `901bdf5` |
| 2 | Light/dark themes (tokens, no-flash, OS default), status-badge vocabulary | ✅ `901bdf5`. Concept and lab views still have some inline colours (see below) |
| 2 | Navigation Reference / Guides / Research / Radar / Labs (URLs unchanged), Research hub, new footer | ✅ `901bdf5` |
| 2 | Homepage redesign | ✅ `95822f2` |
| 2 | Per-article verification panel, 3-pane article layout, heading anchors, Shiki | ⏳ next |
| 3 | Content modernization (SBPFv3, tx v1, Kit / web3.js v3, Anchor 1.x, testing stack), tested `examples/` | ⏳ |
| 6–8 | Quantum pages, five labs, llms.txt / exports / MCP | ⏳ |

## Milestone: verification engine, Radar, themes, homepage (2026-12-22)

**Push and preview.**
- Before the first push: gitleaks over every branch commit and over the branch tree found no leaks, and the hygiene gate passed.
  `.env.local` is ignored, untracked and was never read or printed. `.env.example` holds placeholders only.
  The branch fast-forwards from `origin/main`.
- `git push -u origin solref-2.0` was a new branch, with no force and nothing to `main`. Every later push was rescanned.
- Vercel created **Preview** deployments only (`91cbd4c` and `901bdf5`). Production is still `5e4af82`, from `main`.
- The preview is behind Vercel Deployment Protection (302 to Vercel SSO, `x-robots-tag: noindex`). **Not yet verified on the
  preview:** status codes, canonicals, social cards and analytics. That needs the owner signed in to Vercel in the browser,
  or a protection-bypass token, which is a credential the owner would have to create. The same checks pass against the
  local static build (`E2E_BASE_URL` lets the Playwright suite run against the preview unchanged).
- CI now runs on pushes to `solref-2.0`. Run 50972068241 (site checks: lint, check, unit, claims, content, build,
  99 Playwright tests) passed, and so did the hygiene and secret-scanning run.

**Verification engine** (`scripts/verify/`, `verification/`).
- 31 claims. Latest run: 28 machine-verified, 0 conflicts, 0 unavailable, 3 manual. All 31 are `review: unreviewed`, and
  the schema refuses `expert-reviewed` without a named reviewer and date.
- The daily workflow (`verification.yml`) opens or updates a `verification/auto` PR and never merges.
- Two facts for the owner. Scheduled workflows run only from the default branch, so the schedule starts once this reaches
  `main`. The repository setting "Allow GitHub Actions to create and approve pull requests" must be on for the PR step to work.
- **Correction found:** at 200 ms slots Agave sets 50M CU per block and 20M per writable account (pinned
  `runtime/src/slot_params.rs`). The site said 100M and 12M. Fixed in `async-execution` and `compute-units`.

**Radar.**
- `content/radar/*.md` holds editorial text only. Status, dates and versions are derived from the snapshot at build time
  (`src/lib/radar-status.ts`, 19 unit tests).
- An entry cannot claim a status, and an unknown claim id fails the build.

**Themes and navigation.**
- Dark stays the brand default. Light follows the OS unless the reader picks, and the choice is set before first paint
  (tested with a MutationObserver on the first `<body>`). axe reports no serious violations in either theme on the new pages.
- Remaining inline colours to tokenise: `ConceptPage.tsx` (5), `Labs.tsx` (5), `Diagrams.tsx` (4) and a few in
  `Layout.tsx` icons. They read correctly in dark; some look heavy in light.

**Homepage.**
- The "Mainnet now" rows are each tied to a gate (and, where needed, a claim). An unknown gate fails the build, and an
  inactive gate renders "Gate not active".
- Trust counts are computed from the data: 28/31 claims machine-verified, 0/47 pages expert-reviewed.
- The client-side public-RPC TPS fetch is gone.
- Lighthouse, mobile, local preview (earlier baseline in brackets):

  | Page | Perf | A11y | Best practices | SEO | LCP | TBT | JS |
  |---|---|---|---|---|---|---|---|
  | `/` | 100 (97) | 100 (96) | 96 | 100 | 0.90 s | 0 ms | ~2 KB |
  | `/radar` | 100 | 100 | 96 | 100 | 0.75 s | 0 ms | ~2 KB |
  | `/radar/transaction-v1` | 100 | 100 | 96 | 100 | 0.90 s | 0 ms | ~2 KB |

  The best-practices 96 has not been investigated. The likely cause is the analytics script, which only exists on Vercel
  and so 404s locally.

**Browser monitor** (`tests/e2e/monitor.ts`).
- It records console errors, page errors, failed requests and responses ≥ 400, including from subframes.
- There is one exemption: `/_vercel/insights/*`, and only when testing the local build, where that endpoint cannot exist.
  It is not exempted on a deployed preview.
- `monitor.spec.ts` injects a missing image and a thrown error, and fails if either goes unreported.

**Tests at this milestone.**
- ESLint 0 errors and 0 warnings. `astro check` 0 errors, 0 warnings, 0 hints. `tsc` strict 0 errors.
- Vitest: 53 tests. Playwright: 105 passed, 5 skipped (platform-specific). Claims `--offline --strict` OK. Content checks:
  56 files, 127 links. 71 pages built.
- Two tests were changed to match deliberate IA changes, and both were made more exact rather than looser:
  - the sitemap test now asserts 56 + 3 + one URL per Radar entry;
  - the mobile-menu test asserts all five new labels, and that "Reference" still goes to `/docs`.

**PR #1.** Left untouched. See `pr-1-compatibility.md`. A read-only trial merge conflicts in two files. The embed needs
porting to the island model, because as written its loading overlay would never clear on 2.0.

## Phase 1 proof of concept — acceptance criteria

| Criterion | Result | Evidence |
|---|---|---|
| Meaningful HTML without JS | ✅ `/docs/pda` 715 words, `/docs/proof-of-history` 1,552, landing 444, track 507, labs 546 (baseline: **0** on every route, 1,123-byte shell) | `curl` + Playwright `javaScriptEnabled: false` |
| Existing URLs preserved | ✅ `/`, `/docs/:id` (all 39), `/deep-dives/:id` (all 8), `/labs` | build output |
| Design preserved | ✅ desktop screenshots match the baseline (landing, concept, track, labs) | side-by-side captures, see below |
| Interactive React components | ✅ labs hydrate as islands (`client:visible`); RaysHero hover/click hydrates | Playwright: PoH step, fee slider |
| Global search | ✅ ⌘K, `/`, header button, mobile menu button; arrow and Enter navigation; Escape closes and restores focus; index lazy-loaded | Playwright |
| Navigation | ✅ desktop dock, mobile menu (aria-expanded), active state via `aria-current` | Playwright |
| Per-page metadata, canonical, OG, Twitter, JSON-LD | ✅ unique `<title>`/description on every page; `TechArticle` JSON-LD on concepts | Playwright (no-JS) |
| Real 404 | ✅ HTTP 404 + `noindex` (baseline: 200 soft-404) | Playwright |
| Sitemap | ✅ `@astrojs/sitemap` → `sitemap-index.xml` | build |
| No accessibility regressions | ✅ axe serious/critical identical to baseline on 5 pages × 2 viewports; Lighthouse a11y equal (96) after a heading-order fix | axe comparison |
| No console errors | ✅ | Playwright |

### Measured comparison (Lighthouse 12, mobile preset, local static servers)

| Page | Build | Perf | FCP | LCP | TBT | JS transferred |
|---|---|---|---|---|---|---|
| `/` | Vite SPA (baseline) | 77 | 3.45 s | 4.41 s | 8 ms | 203 KB |
| `/` | Astro | **97** | 2.03 s | 2.20 s | 0 ms | 52 KB (hero island) |
| `/docs/pda` | Vite SPA | 77 | 3.54 s | 4.46 s | 0 ms | 225 KB |
| `/docs/pda` | Astro | **98** | 1.83 s | 1.83 s | 0 ms | **2 KB** |
| `/docs/proof-of-history` | Vite SPA | 77 | 2.79 s | 4.95 s | 65 ms | 225 KB |
| `/docs/proof-of-history` | Astro | **99** | 1.78 s | 1.78 s | 0 ms | 2 KB at load (lab hydrates when visible) |

Caveats: the local preview servers do not gzip, so "total transferred" figures overstate production
for both builds. Lighthouse SEO scored 100 for both builds because Lighthouse executes JavaScript. The
SEO difference shows up for crawlers and link unfurlers that do not, which is what the no-JS check measures.

### How the migration works (design decisions)

- **Views unchanged where possible.** React page components moved from `src/pages/` to `src/views/`
  (Astro owns `src/pages/`). They render to static HTML at build time.
- **`react-router-dom` shim** (`src/compat/router.tsx`, aliased in `astro.config.mjs`): `Link` becomes
  `<a href>`, and route data arrives as a prop through `withRoute(View)`. Each page is a real
  document, so client routing is unnecessary.
- **Islands through Astro named slots.** A view accepts a `lab`/`hero` prop, and the `.astro` page passes
  the hydrated island into it (e.g. `<ConceptLab slot="lab" client:visible />`).
- **Search loads only when a reader asks for it.** `src/scripts/search-loader.ts` (about 1 KB) imports React
  and the palette on the first ⌘K, `/` or click. The index (`/search-index.json`, 111 KB raw / 34 KB gzip)
  is fetched on first open, and on hover of the search button to warm it.
- **Progressive enhancement without React:** header scroll state and the mobile menu (inline script), copy
  button and TOC scroll-spy (`src/scripts/docs-page.ts`).
- **Behaviour change (intended, from the audit):** the landing page no longer calls the public mainnet
  RPC from every visitor's browser for a live TPS readout. The statically rendered landing omits it.

### Known issues carried forward (pre-existing, measured on baseline too)
- Colour contrast: 12–40 nodes per page (`--text-dim` on small mono labels). Fix in the design-system work.
- `label-content-name-mismatch` on the search button; `label` on two lab range inputs;
  `scrollable-region-focusable` on code blocks (mobile).
- These are recorded in `tests/e2e/a11y-baseline.json`, and CI fails on any increase.
- Tailwind is still loaded for its preflight reset and two icon utilities. Replace it with a small reset.
- Fonts load through a render-blocking Google Fonts `@import` (twice). Self-host them.

## Cut-over (commit after the PoC)

- **Routes:** `/docs` keeps `?cat=` filtering. Without JS every category shows, and a 0.5 KB script filters in place.
  `/innovations` (commitment explorer), `/lifecycle` and `/sandwich` hydrate their interactive bodies as islands;
  `/learn`, `/resources` and `/deep-dives` ship no page-specific JS.
- **Sitemap:** generated at the same URL (`/sitemap.xml`) from content, with `lastmod` from `last_reviewed`.
  This replaces the prebuild script. The test checks all 56 URLs.
- **Removed:** Vite SPA entry (`index.html`, `main.tsx`, `App.tsx`, `vite.config.ts`, `lovable-tagger`), 48 unused
  shadcn/ui components, `bun.lockb`, the placeholder test, 45 unused dependencies (Radix, react-query, recharts, Monaco,
  zod, react-router-dom…). Runtime dependencies are now `react`, `react-dom`, `lucide-react`, `yaml` and `@vercel/analytics`.
- **Vercel (`vercel.json`):** Astro output, `cleanUrls`, no trailing slash, immutable caching for `/_astro/*`,
  baseline security headers (nosniff, referrer policy, permissions policy, frame options, HSTS). The SPA catch-all
  rewrite is gone, so unknown URLs now return a real 404. **A preview deployment is needed before production**,
  and it needs your approval.
- **Analytics:** Vercel Analytics is kept (same as before), now through its Astro component.
- **Tooling:** `astro check` (0 errors), ESLint 0 errors (was 3), Vitest 14 real unit tests (was 1 placeholder),
  Playwright 65 tests. New `site.yml` CI runs lint → check → unit → content → build → Playwright on every PR.
  TypeScript `strict` is still off; turning it on is a follow-up.

## Unresolved / needs a decision
- **PR #1 (AkashJana18)** edits `src/pages/ConceptPage.tsx`, `src/pages/Labs.tsx` and `src/lib/Labs.tsx`. After this branch
  those views live in `src/views/`, so the PR will conflict. The content files (`content/*.md`) merge cleanly.
- **Brand:** the header wordmark uses the Solana coin mark. The OG cards deliberately avoid it. Consider whether an
  independent reference should use another project's logo in its own mark.
- **Named reviewers:** nothing is marked expert-reviewed. The homepage and Radar say so plainly.
- **History rewrite** (Phase 0 plan): not approved, not executed.
- **`.env.local`** contains what looks like a live API key (untracked, never committed). Revoke it if it is unused.

## Verification commands

```bash
npx astro build                       # static build → dist/
npm run verify                        # hygiene, lint, astro check, unit, content, build
npx playwright test                   # 65 e2e + a11y tests (desktop + mobile)
npm run check:reference-content       # content schema
npm run check:hygiene                 # repository hygiene gate
```
