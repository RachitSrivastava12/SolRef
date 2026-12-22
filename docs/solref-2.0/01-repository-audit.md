# 1. Repository audit

Audited at commit `4632ffc` ("automatic SEO sitemap"), branch `main`, clean tree, 2026-12-22.

## 1.1 Stack and structure

| Area | Current state |
|------|---------------|
| Framework | Vite 5 + React 18 + TypeScript 5.8, React Router 6 (client-side routing only) |
| Styling | `src/styles/solref.css` (1,553 lines, custom tokens: pure black, `#14f195` accent, Geist + JetBrains Mono) plus Tailwind 3 and the shadcn/ui component kit |
| Hosting | Vercel. `vercel.json` rewrites every non-`/api` path to `/` |
| Analytics | `@vercel/analytics` |
| Content | `content/` — 39 concept pages, 9 deep dives, 8 learning tracks, as Markdown + YAML frontmatter, GPL-3.0-only |
| Content loading | `import.meta.glob(..., { eager: true, query: "?raw" })` in `src/lib/concepts.tsx`, `deepDives.ts`, `chapters.ts`; parsed with `yaml` **in the browser** |
| Interactive | `src/lib/Labs.tsx` (PoH, Sealevel, priority fee, Tower lockout), `src/lib/Diagrams.tsx` (one SVG schematic per concept), `/lifecycle`, `/sandwich` |
| Search | `src/lib/searchIndex.ts` — hand-tuned token scoring + per-concept alias table, ⌘K palette in `Layout.tsx` |
| Server code | `api/` is empty. The AI chat, hint and quiz endpoints were deleted in `99ecc00` (2026-09-24) |
| CI | `.github/workflows/reference-content.yml`: metadata + TS example syntax + build on PRs touching `content/`; quarterly link check |
| Scripts | `check-reference-content.mjs` (schema, sections, track coverage, link HEAD checks), `generate-sitemap.mjs` (prebuild) |
| Governance | `content/CONTRIBUTING.md`, `content/MAINTENANCE.md`, two issue templates (feedback, reference request) |

Routes: `/`, `/docs`, `/docs/:id`, `/deep-dives`, `/deep-dives/:id`, `/learn`, `/labs`,
`/innovations`, `/lifecycle`, `/sandwich`, `/resources`, `*`.

## 1.2 Baseline measurements (2026-12-22)

| Check | Result |
|-------|--------|
| `tsc --noEmit` | Passes. But `strict: false`, `noImplicitAny: false`, so this proves little |
| `eslint .` | **3 errors, 18 warnings.** Errors: empty interfaces in `ui/command.tsx`, `ui/textarea.tsx`; `require()` in `tailwind.config.ts` |
| `vitest run` | 1 test (`example.test.ts`, a placeholder). Effectively **no test coverage** |
| `check:reference-content` | 56 files, 124 source links — OK |
| `check:reference-examples` | OK. This only checks TS *syntax*, not types or whether the code runs |
| `vite build` | Succeeds in 1.1 s. **Main chunk 673 KB (207 KB gzip)**. It holds all Markdown content, the YAML parser, lucide icons and Layout |
| Live site, `/docs/pda` | HTTP 200, 1,123 bytes, `<title>SolRef — be a dot sol</title>`. **Identical for every route** |
| Live site, `/llms.txt`, unknown URLs | HTTP 200 with the SPA shell (soft 404) |

I did not run Lighthouse in this phase. Without SSR, LCP waits on the 207 KB gzip bundle being
parsed. Phase 8 should record Lighthouse/CrUX numbers. I am not reporting estimates in their place.

## 1.3 What is worth preserving

- **The content model.** Markdown + frontmatter, one file per page, the site renders the same file
  that reviewers edit. Fields already exist for `reviewStatus`, `lastReviewed`, `expertReviewer`,
  `temporalStatus`, `exampleStatus`, `aiAssisted`, `provenance` and per-link `sourceKind`. Few
  documentation sites get this far, and it is the foundation of the trust strategy.
- **The content checker and CI.** Schema enforcement, section ordering, the rule that every concept
  must sit in a learning track, and the rule that an `expert-reviewed` page needs a named reviewer,
  a date and a verified example.
- **Honest review policy** in `CONTRIBUTING.md`: AI-assisted content cannot be marked reviewed by
  the AI.
- **Per-concept SVG diagrams** (`Diagrams.tsx`): consistent visual language, one per concept.
- **The four labs.** The PoH, Sealevel conflict and fee labs teach things that prose cannot. The
  Tower lab is correctly labelled historical.
- **The ⌘K palette's fallback actions** ("request this as a reference" opens a prefilled GitHub
  issue). This is a good demand signal.
- **Recent protocol accuracy.** The October 2026 Alpenglow refresh is careful. It separates Votor
  from Rotor and 150 ms finality from 200 ms slots, and it covers `bank_id` for Geyser consumers.
  I spot-checked these facts against on-chain feature accounts and they hold (see report §2).
- **The URL scheme** `/docs/:id` and `/deep-dives/:id`. These are in the sitemap and must not break.

## 1.4 Content audit

### Coverage and status

| Kind | Count | Review status | Temporal status |
|------|-------|---------------|-----------------|
| Concepts | 39 | 39 pending | 21 current, 9 mixed, 2 historical, 7 unclassified |
| Deep dives | 9 | 9 pending | mostly unclassified |
| Tracks | 8 | 8 pending | mostly unclassified |
| **Total** | **56** | **0 expert-reviewed** | **25 unclassified** |

`aiAssisted` is `unknown` on 54 files and `yes` on 2. Source links: 83 primary, 11 implementation,
30 secondary.

Concept pages are short: 63–171 lines including frontmatter, usually a 3–4 sentence overview, 6–10
bullet facts and one example. That depth suits a reference card, not the engineering-depth
article the brief asks for. Deep dives are deeper, but only 9 exist.

### Outdated or incorrect items found

| Item | Where | Issue | Severity |
|------|-------|-------|----------|
| Legacy web3.js examples | 31 concept pages | `@solana/web3.js` `latest` is 3.2.1. v3 makes `Keypair.generate`, `Transaction.serialize`, `sign` paths async, changes the default commitment and returns `bigint`. Examples written for 1.x **fail as written on fresh install**. There is no version pin and no Kit alternative | High |
| SBPFv3-only deployment | `svm-bytecode` | Not mentioned. SIMD-0500 (feature `B8JJXCy5…83g`) **activated at slot 479,952,000 (epoch 1111)**. New deploys and upgrades must target SBPFv3, and older Anchor versions still emit v0 by default | High |
| v0 removal proposal | `versioned-tx`, `lookup-tables`, `transactions` | SIMD-0741 "Remove Transaction V0" (Review, 2026-11-29) and SIMD-0742/0743 (Drafts: 8 KB / 128-account v1) are not mentioned. ALT guidance should warn about this | Medium |
| Alpenglow switchover slot | `innovations.ts`, `alpenglow` | Says "slot 459,653,000". The feature account shows **activation at 459,648,000** (the first slot of epoch 1064). The two figures may describe gate activation and effective handover respectively. The page should state which | Low |
| Fast leader handover | `alpenglow`, `blocks-slots` | `alpenglow_fast_leader_handover` is queued but **not active** on mainnet. The pages describe multiple banks per slot, which comes with this feature. Confirm whether the wording implies it is live | Medium |
| Resource links | `Resources.tsx`, `Landing.tsx` | `docs.solana.com` (legacy domain), `solanacookbook.com` (superseded by solana.com/developers/cookbook), `solana-labs.github.io/solana-web3.js` (moved to solana-foundation) | Low |
| Anchor | everywhere | No Anchor 1.x coverage. The TS package moved to `@anchor-lang/core`, and `anchor test` uses Surfpool by default | High |
| Disinflation | `validator-economics` | SIMD-0550 passed the governance vote but its gate is **queued, not active**. The page must not state the new rate as live | Check |
| Track naming | `frontier-2025` | Title "Frontier · 2025–26" and id `frontier-2025` age badly. The id stays because it is a public URL. Update the title | Low |
| Example verification | all 39 | `exampleStatus: needs-expert-verification` everywhere. Nothing compiles or runs the examples | High |

## 1.5 UX and product audit

- **Navigation:** six top-level items (Innovations, Deep Dives, Docs, Labs, Learn, Resources) for
  roughly 60 pages of content. "Innovations" and "Deep Dives" overlap with "Docs", and a newcomer
  cannot tell where an answer lives. The peer feedback from June ("almost everything takes you back
  to docs") still applies.
- **No light mode.** The CSS has no `prefers-color-scheme` or theme tokens.
- **Inline styles:** 411 `style={{…}}` objects across pages, components and `src/lib` (Layout 49,
  ConceptPage 63). This makes theming and consistency expensive.
- **Unused surface:** about 45 shadcn/ui components and dependencies (`monaco-editor`, `recharts`,
  `react-query`, `react-day-picker`, `embla-carousel`, `input-otp`, `vaul`, `react-hook-form`) are
  installed, and most are not used by any page. `lovable-tagger` is a scaffolding leftover.
  `package.json` name is still `vite_react_shadcn_ts`.
- **Landing live stats** call the public mainnet RPC (`api.mainnet-beta.solana.com`) from every
  visitor's browser. That endpoint is rate-limited and not meant for production traffic.
- **Missing doc-site basics:** per-page `<title>`/description/OG, canonical URLs, syntax
  highlighting (code renders as plain `<pre>`; a copy button exists), heading anchors, "edit this page",
  "last verified" display, previous/next within a section.
- **Accessibility:** the palette has combobox/listbox roles and `aria-activedescendant`, which is
  good. Not yet audited: focus traps in the dialog, labs keyboard operability, and contrast of
  `--text-dim #767676` on `#000` (4.6:1, passes AA for body text, borderline for small mono labels).

## 1.6 Code quality

- `strict: false`. Turning on strict mode is cheap now and costly later.
- Content parsing happens at runtime in the browser. It should move to build time with schema
  validation (Zod is already a dependency), so a malformed file fails the build, not the page.
- The parsers in `concepts.tsx`, `deepDives.ts` and `chapters.ts` repeat the same frontmatter regex
  three times, and the checker script has a fourth copy. Use one shared schema module.
- The placeholder test suite gives no protection against regressions in search, parsing or labs.

## 1.7 Security and repository hygiene

1. **Browser profiles in public git history (action required).** Commits `a4c9608` and `a4f496c`
   added `.codex-screens/chrome-profile/` (502 files) and `.codex-chrome-cdp-muted/` (about 590
   files), including `Default/Cookies`, `Login Data` and `Login Data For Account`. `99ecc00` deleted
   them, but they remain in history in a **public** repository. They were probably headless
   automation profiles with no real logins, but I have not opened them, and you should decide:
   - If any real account was ever signed in to those profiles, revoke those sessions and passwords.
   - Rewriting history (`git filter-repo`) removes them and shrinks the 281 MiB repo, but it is
     destructive and forces collaborators to re-clone. **Not done. Needs your approval.**
2. `.env.local` exists locally and is correctly git-ignored and untracked.
3. `.env.example` still documents `OPENROUTER_API_KEY` for endpoints that no longer exist.
4. No CSP or security headers are configured in `vercel.json`.
5. External links open with `noopener,noreferrer`, which is good.

## 1.8 Git history summary

13 commits, 2026-06-02 → 2026-10-30. The arc runs: an interactive site with quizzes and an AI chat (June), then a
UI overhaul, then **removal of the AI and quiz features in favour of "only references"** (Sept),
then an Alpenglow content update (Oct 23), then the content moved to Markdown with review metadata, issue templates, CI
and a sitemap (Oct 30). The project already tried breadth (AI, quizzes) and pulled back to
verified references. That history supports the depth-first direction in this plan.
