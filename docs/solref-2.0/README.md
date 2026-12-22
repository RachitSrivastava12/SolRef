# SolRef 2.0 — Phase 1 deliverables

Prepared 2026-12-22. Nothing in this folder changes application code. It is the
audit, research and plan to review before any architectural change.

| # | Document | What it answers |
|---|----------|-----------------|
| 1 | [Repository audit](01-repository-audit.md) | What exists, what works, what is broken or risky |
| 2 | [Research report](02-research-report.md) | Verified state of Solana as of December 2026, with sources and status |
| 3 | [Content gap matrix](03-content-gap-matrix.md) | Every requested domain vs. current coverage, priority and decision |
| 4 | [Information architecture](04-information-architecture.md) | Proposed sections, URLs, page templates, metadata schema |
| 5 | [Differentiation](05-differentiation.md) | Where SolRef can win against existing resources, and where it should not try |
| 6 | [Roadmap](06-roadmap.md) | Phases 2–8 with files, trade-offs, acceptance criteria and verification |
| 7 | [Technical architecture](07-technical-architecture.md) | Rendering, content pipeline, search, freshness system, assistant |
| 8 | [Design direction](08-design-direction.md) | Visual system, layout, typography, interaction rules |
| 9 | [First ten improvements](09-first-ten.md) | The highest-value work to ship first |
| 10 | [Assumptions and limitations](10-assumptions-and-limitations.md) | What could not be verified, and what this plan assumes |

## The five findings that matter most

1. **Search engines and link previews see an empty page.** The site is a client-rendered
   SPA. Every URL, including `/docs/pda`, returns the same 1.1 KB HTML shell with the
   title "SolRef — be a dot sol". `/llms.txt` and any mistyped URL return HTTP 200 with
   that shell. This undermines distribution more than any missing content. Fixing it
   means pre-rendering, which is the main argument for a platform change.
2. **Code examples break on a fresh install.** 31 of 39 concept pages import
   `@solana/web3.js`. npm `latest` for that package is now **3.2.1** (verified against the registry
   on 2026-12-22). In v3, `Keypair.generate()` and `Transaction.serialize()` are async, and
   the default commitment changed. No page uses `@solana/kit` (8.7.0), Anchor 1.x, Pinocchio,
   LiteSVM, Mollusk or Surfpool.
3. **The protocol content is current in most places, but it has gaps.** The October 2026 refresh
   tracks Alpenglow, 200 ms slots, tx v1 and 100M CU blocks correctly. I checked those facts
   against **on-chain feature-gate accounts**. The site does not cover **SIMD-0500 (SBPFv3-only
   deployment, active on mainnet since epoch 1111)**, which affects every program developer. It also
   does not cover the proposed removal of v0 transactions (SIMD-0741, in Review). There is no
   security, tooling, quantum, or protocol-engineering content.
4. **The trust layer is built but no expert has used it yet.** Every one of the 56 content files is
   `pending-expert-review`, 25 are `temporalStatus: unclassified`, and 54 are
   `aiAssisted: unknown`. The schema and CI checks are good. What is missing is a review workflow
   and a reviewer.
5. **Repository hygiene problem: possible secret exposure.** Public git history contains committed headless-Chrome
   profile directories (`.codex-chrome-cdp-muted/`, `.codex-screens/chrome-profile/`), which include
   `Cookies` and `Login Data` files. The packed repo is about 281 MiB. This needs your review before anything else
   (see audit §7).

## Recommendation in one paragraph

Keep the content model, the review metadata and the validated Markdown pipeline. Move rendering to
static pre-rendered pages (Astro with React islands is the recommendation). Make **verification**
the product's identity: each fact that changes over time is tied to a primary source that a machine can check
(feature-gate account, SIMD file, crate or npm version). A scheduled job detects drift and opens a
review PR, and each page shows when it was last verified. Build the Ecosystem Radar from that same
machinery instead of as a news feed. Ship fewer, deeper pages: fix the 39 existing pages and
add security, tooling/migration, and transaction-format references before expanding to DeFi protocol
guides. Defer the AI assistant. It was built and removed once already, and it should wait until the
corpus is verified.
