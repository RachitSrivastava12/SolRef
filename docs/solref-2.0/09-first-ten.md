# 9. The ten highest-value improvements to ship first

Ranked by developer value ÷ effort, with dependencies respected.

| # | Improvement | Why it ranks here | Effort | Depends on |
|---|---|---|---|---|
| 1 | **Pre-rendered pages with unique titles, descriptions, OG images, canonicals and real 404s** | Today, search engines and every link preview see an empty shell. Nothing else compounds until this is fixed | L | — |
| 2 | **Pin and fix every code example; move them to a CI-tested `examples/` workspace** | 31 pages break on `npm install @solana/web3.js` today (v3 is `latest`). Runnable examples are the strongest credibility signal a reference can have | M | — (can start before #1) |
| 3 | **SBPFv3 / program deployment page + Anchor 1.x migration guide** | SIMD-0500 went live at epoch 1111. Older Anchor builds emit v0, so deploys and upgrades fail. It is very recent and has almost no good write-ups yet | S–M | — |
| 4 | **Transaction formats canonical page** (legacy / v0 / v1; ALTs; SIMD-0741 v0 removal; 0742/0743 drafts; RPC -32015) | Covers a live change (v1) and an upcoming one (v0 removal). Currently spread across 4 pages | S | — |
| 5 | **Client SDK decision guide + web3.js v1→v3 and v1→Kit migration guides** | Every TS developer faces this now, and no neutral guide exists | M | #2 |
| 6 | **Status badges + "last verified" + `dependsOn` metadata on every page** | Makes the trust model visible. Prerequisite for the Radar | S | #1 (schema) |
| 7 | **Feature-gate tracker as the first Radar page** (generated from on-chain feature accounts, daily Action) | The verification method is already proven (research §2.1). It settles the conflicting dates found across aggregators in this research | M | #6 |
| 8 | **Five client-side tools:** v1-aware transaction decoder · PDA deriver · Anchor discriminator + account layout decoder · fee/CU calculator (legacy/v0 vs v1 models) · token amount/decimals converter | These are the tasks developers open a new tab for. All can be built offline with Kit codecs | M | #1 |
| 9 | **Security catalogue, first five classes**, with Anchor 1.x + Pinocchio vulnerable/fixed code and LiteSVM exploit tests | The largest gap in the ecosystem's references; high search intent | M–L | #2 |
| 10 | **`llms.txt`, per-page `.md`, and a read-only MCP server** | Coding agents are now a main way developers read docs. Cheap to build, no running cost, and it carries the verified status data | S | #1, #6 |

Explicitly **not** in the first ten: the AI assistant, DeFi protocol guides, bookmarks, the CPI and
ownership visualizers, and a redesign of the landing hero.
