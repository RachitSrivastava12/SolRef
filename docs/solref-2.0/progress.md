# SolRef 2.0 — implementation progress

Branch: `solref-2.0` (from `origin/main` @ `5e4af82`). Nothing has been merged to `main`, force-pushed or
deployed. Measurements are real runs on the author's machine (Apple Silicon, Chrome stable, local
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
| 2+ | Design system, verification engine, Radar, content, tools, agents | ⏳ |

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
- **`og:image`** points at `/og/default.png`, which does not exist yet. It is planned with the design-system work.
- **RSS** is linked in the layout but there is nothing to syndicate until Radar exists (Phase 5). The link will be removed
  until then.
- **`.env.local`** contains what looks like a live API key (untracked, never committed). Revoke it if it is unused.

## Verification commands

```bash
npx astro build                       # static build → dist/
npm run verify                        # hygiene, lint, astro check, unit, content, build
npx playwright test                   # 65 e2e + a11y tests (desktop + mobile)
npm run check:reference-content       # content schema
npm run check:hygiene                 # repository hygiene gate
```
