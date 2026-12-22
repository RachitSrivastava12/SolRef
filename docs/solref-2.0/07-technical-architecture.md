# 7. Proposed technical architecture

## 7.1 Rendering: move from client-only SPA to static pre-rendered pages

**Problem.** Every URL serves an identical empty shell (audit §1.2). Crawlers, link unfurlers
(X, Slack, Discord, Telegram), `curl`-based agents and no-JS readers get nothing. The 207 KB gzip
main chunk also delays first paint on every page.

**Options considered**

| Option | Pros | Cons |
|---|---|---|
| A. Keep Vite SPA + add prerender plugin (`vite-react-ssg` or a puppeteer prerender) | Smallest diff | Still hydrates the whole app per page. Prerender plugins for React Router 6 are fragile. Content still parsed client-side |
| B. **Astro 5 + React islands + content collections** *(recommended)* | Static HTML per page by default. Zod-validated collections replace the hand-written parsers. React components (labs, diagrams, ⌘K) reused as islands. Ships near-zero JS for prose pages. First-class MDX, sitemap, RSS. Good CWV | Migration of page components (Layout, ConceptPage, etc.). Team must learn Astro |
| C. Next.js (App Router, static export) | Familiar React. RSC | Heavier runtime and more config for a docs site. Vercel coupling is fine here but not needed |
| D. Starlight (Astro docs theme) | Fastest to a working docs site | Generic look, which the brief explicitly rejects. Customizing it deeply costs about as much as B |

**Recommendation: B.** Existing React components move largely unchanged into `src/components/`
and are hydrated with `client:visible` only where interactive. The Markdown files in `content/`
are already in the right shape for content collections. The URL scheme is preserved one-to-one.

**De-risking.** Build the Astro site in the same repo on a branch. Render the 39 concept pages, the
9 deep dives and the 8 tracks first. Diff the URL list against the current `public/sitemap.xml` in CI
(every old URL must exist or 301), then switch Vercel's build command.

## 7.2 Content pipeline

```
content/**/*.md(x) ──► Astro content collections (Zod schema = single source of truth)
        │                      │
        │                      ├─► static pages (/docs/:id, /guides/:id, /security/:id, /radar/:id)
        │                      ├─► /docs/:id.md, /llms.txt, /llms-full.txt
        │                      ├─► search index (Pagefind, build time)
        │                      ├─► /radar/feed.xml, /changelog/feed.xml
        │                      └─► graph.json (related concepts, Radar→page links)
        │
examples/**  ──► typechecked + executed in CI (tsc, cargo test, LiteSVM) ──► `examples[].status: tested`
```

- One Zod schema module (`src/content/schema.ts`). The current four regex parsers are replaced
  by this module. `scripts/check-reference-content.mjs` keeps only the link and cross-reference checks the
  schema cannot express.
- **Code examples move out of Markdown into `examples/`** as real files with a `package.json` /
  `Cargo.toml` pinned to versions. Pages include them by path. CI compiles each one, and runs the ones
  marked runnable against LiteSVM or Surfpool. This is the only way to make "working code example"
  true, and it ends the web3.js-v3 breakage class.
- Syntax highlighting at build time (Shiki). No client-side highlighter JS.

## 7.3 Search

- **Pagefind** builds a static, chunked index at build time. It loads lazily (~10–30 KB initial),
  works offline after first use, and needs no server or external service.
- Keep the existing **alias table** (`ALIASES` in `searchIndex.ts`): it carries real user vocabulary
  (gas→priority fees, frontrunning→MEV). Feed aliases into Pagefind as weighted metadata.
- Index separate facets: concept, guide, security, Radar entry, error code, API symbol (e.g.
  `setComputeUnitPrice`, `invoke_signed`), code example.
- ⌘K palette: keep the current component and its accessible combobox; swap its data source to Pagefind.

## 7.4 Freshness and Radar system ("content intelligence")

Scheduled GitHub Actions only. No databases, queues or servers.

```
cron (daily) ─► collectors ─► snapshot JSON committed to data/upstream/ ─► diff vs previous
                                                                         │
                                                ┌────────────────────────┴──────────────┐
                                                ▼                                       ▼
                                       affected pages (via dependsOn)            new Radar candidates
                                                │                                       │
                                                └──────► open/update ONE review PR ◄────┘
                                                         (labels: freshness, radar)
                                                         human edits + merges → deploy
```

**Collectors** (each is a small Node script with no API keys, except `GITHUB_TOKEN` in Actions):

| Collector | Source | Output |
|---|---|---|
| Feature gates | `agave/feature-set/src/lib.rs` (+ Firedancer feature map) → `getMultipleAccounts` on mainnet/testnet/devnet | `{name, id, cluster, state, slot}` — the method in research §2.1, already proven |
| SIMDs | `solana-improvement-documents/proposals/*` front-matter + PR list | new/changed SIMDs, status changes |
| Releases | GitHub releases: agave, firedancer, anchor, kit, pinocchio, litesvm, mollusk, surfpool, codama, yellowstone-grpc | version + release notes link |
| Registries | npm + crates.io versions for packages in any page's `dependsOn` | semver drift |
| Advisories | GitHub Security Advisories for the same repos | advisory list |
| Official feeds | solana.com changelog/news RSS (if available; otherwise skip — it 429s automated clients) | new posts |
| Links | existing `--links` check | dead/redirected sources |

**Detectors** (pure functions over snapshots + content metadata):
- A page depends on feature X, and X changed state → flag the page with the diff.
- A page pins `npm:@solana/kit@^8` and a new major is released → flag.
- A page has `status: proposed` but its feature is now active → **conflicting status** (hard
  error).
- A page has `lastVerified` older than 90 days (configurable per kind) → soft flag.
- Deprecated-API lint: regex/AST rules over `examples/` (e.g. `getRecentBlockhash`, sync
  `Keypair.generate()` under web3.js v3, `@coral-xyz/anchor` import).
- Missing citations: a key-facts row without a source → error.

**AI's role (optional, reviewable):** a job may draft suggested edits *into the PR description*,
using the diff and the affected page as input. It never commits page content directly. All
content changes need a human merge. `aiAssisted: yes` is set automatically on any file whose
change originated from a suggestion.

## 7.5 Tools (client-side, no keys, no signing)

Implemented as React islands. Each tool is a pure TS module with unit tests and a thin UI:
- Uses `@solana/kit` codecs (no web3.js) for decoding and address derivation.
- Read-only RPC calls go through a **user-selectable endpoint** (default devnet). Mainnet reads use a
  proxy with rate limits, or the user's own RPC URL. The public mainnet RPC is not called from every
  visitor's browser.
- Shareable state lives in the URL hash only (e.g. seeds + program id), never secret material.
  No tool accepts private keys or seed phrases. Inputs are validated as public data.

## 7.6 AI assistant (deferred; design if pursued)

If it is pursued after launch, it must meet all the brief's requirements:
- Retrieval over the Pagefind/graph corpus **built at build time**, filtered by `status` and
  `versions` (version-aware). Only `expert-reviewed` pages count as "verified" citations. Other
  pages are labelled.
- One Vercel edge function. Provider behind an interface (Anthropic/OpenRouter/other via env), with
  timeout and fallback to "here are the relevant pages" (the pattern the June prototype already used).
- Prompt-injection posture: retrieved text sits in a delimited data block, the model is told that
  content is untrusted, there are no tools with side effects, and output links are restricted to an
  allowlist of SolRef and primary-source domains.
- Cost controls: per-IP and global daily budgets (Vercel KV or Upstash), max tokens, cache by
  normalized question.
- **Gate:** build it only once ≥50% of reference pages are expert-reviewed *and* search analytics show
  unmet queries that pages cannot answer.

## 7.7 Agent integrations (recommended early, cheap)

- `/llms.txt` (index) + `/llms-full.txt` (all reviewed content) + `/docs/:id.md`.
- A read-only MCP server (a separate small package in `mcp/`, stdio + optional HTTP) exposing
  `search_docs`, `get_page`, `feature_status(name|simd)`, `radar_recent`. It reads the same build
  artifacts. No write tools.

## 7.8 Quality gates (CI on every PR)

`astro check` (strict TS) · ESLint (0 errors) · Vitest (schema, search ranking, tool modules) ·
content schema + cross-ref check · examples compile and test · link check (changed pages only on PR,
full weekly) · Playwright smoke + axe accessibility on key templates · Lighthouse CI budgets
(LCP < 1.8 s mobile on 4G profile, CLS < 0.05, JS < 50 KB on prose pages) · URL-preservation check
against the previous sitemap.

## 7.9 Hosting and security

Stay on Vercel (static output + at most two edge functions: tool RPC proxy, optional assistant).
Add security headers in `vercel.json`: CSP (no inline script except hashes), `X-Content-Type-Options`,
`Referrer-Policy`, `Permissions-Policy`. Return real 404s. Remove the catch-all rewrite once
static routes exist.

## 7.10 Dependencies

Remove: `lovable-tagger`, `monaco-editor`, `@monaco-editor/react`, `recharts`, `react-query`,
`react-day-picker`, `embla-carousel-react`, `input-otp`, `vaul`, `react-hook-form`,
`@hookform/resolvers`, `next-themes`, `date-fns` (verify usage first), and unused shadcn components.
Add: `astro`, `@astrojs/react`, `@astrojs/mdx`, `@astrojs/sitemap`, `@astrojs/rss`, `pagefind`,
`shiki` (bundled with Astro), `@solana/kit` (tools only).
