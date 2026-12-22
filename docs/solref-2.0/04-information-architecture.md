# 4. Proposed SolRef 2.0 information architecture

## Principle

Readers come with three kinds of intent. Each needs one obvious home:

1. **"What is X / how does X work?"** → **Reference** (concepts + deep dives, one URL per concept)
2. **"How do I do Y correctly?"** → **Guides** (tooling, migration, landing, security patterns)
3. **"What changed and does it affect me?"** → **Radar** (status-tracked developments)

Tools and learning paths serve these three intents. They are not separate silos.

## Top navigation (5 items, down from 6)

```
Reference   Guides   Security   Radar   Tools        [⌘K]  [theme]  [GitHub]
```

"Learn" (paths) is reachable from the home page and from every page's sidebar header, not from the top bar.
"Resources" moves to the footer.

## URL map

| Section | URL | Notes |
|---|---|---|
| Home | `/` | Search-first (see design doc) |
| Reference index | `/docs` | **Kept** |
| Concept | `/docs/:id` | **Kept**, all 39 existing ids stable |
| Concept deep dive | `/docs/:id#deep-dive` *(rendered on the concept page)* | Already the current behaviour |
| Track | `/deep-dives/:id` | **Kept** (public). New name in UI: "Paths". Optional alias `/paths/:id` → canonical stays `/deep-dives/:id` until the new URL has been stable for a release |
| Guides | `/guides/:id` | New, e.g. `/guides/web3js-v1-to-kit`, `/guides/anchor-1-migration`, `/guides/transaction-landing`, `/guides/testing` |
| Security | `/security`, `/security/:id` | New, e.g. `/security/missing-signer-check` |
| Radar | `/radar`, `/radar/:id`, `/radar/feed.xml` | New. Entries keyed by feature/SIMD, e.g. `/radar/simd-0500-sbpfv3` |
| Tools | `/tools/:id` | New. `/labs` keeps working and redirects to `/tools` with anchors |
| Error index | `/errors/:code` | New, P1. e.g. `/errors/-32015`, `/errors/InstructionError-Custom` |
| Changelog | `/changelog` | Site content changelog, generated from git |
| Machine-readable | `/llms.txt`, `/llms-full.txt`, `/docs/:id.md` | Raw Markdown per page |
| Removed | `/innovations` → 301 `/docs`, `/lifecycle` → 301 `/docs/tx-lifecycle#pipeline`, `/sandwich` → 301 `/tools/sandwich`, `/learn` → stays (paths hub), `/resources` → stays (footer link) | |

## Reference taxonomy (sidebar groups)

Groups are ordered by how a request flows, not alphabetically:

1. **Foundations:** accounts, transactions & formats, instructions & CPI, PDAs, signatures, clusters
2. **Programs & runtime:** SVM/sBPF, memory, compute, rent, serialization, deployment & upgrades, tokens
3. **Transaction path:** lifecycle, QUIC/SWQoS, Gulf Stream, banking stage, Sealevel, commitment
4. **Consensus & time:** Alpenglow, slots & epochs, PoH (current role), Tower (historical)
5. **Data & state:** AccountsDB, Turbine, gossip/repair, Geyser, RPC, compression
6. **Fees & markets:** fees, priority fees, local fee markets, MEV, Jito/BAM, economics
7. **Clients & frontier:** Agave, Firedancer, roadmap items (each with status badge)
8. **Cryptography:** signatures and precompiles, BLS, ZK ElGamal, post-quantum

## Page templates

### Concept page (reference)
```
Title · status badge · level · "Verified 2026-12-22 against Agave 4.5.1" · edit link
TL;DR (≤3 sentences)
Mental model (one diagram)
How it works (prose, engineering depth)
  ├ Key facts table (each row: value · source · verification method)
  └ Deep dive (if present, long-form sections)
Working example (tabs: Kit | web3.js v3 | Anchor 1.x | Pinocchio, each pinned to versions)
Common mistakes
Production considerations
What changed recently (auto-filled from Radar entries that reference this page)
Related concepts (graph neighbours)
Sources (primary first, tiered)
```

The brief's template applies, but **architecture diagram** and **working example** are required only
where they add value. They are not padding.

### Guide page
Goal · prerequisites (versions) · steps · complete runnable example (link to a tested file in
`examples/`) · troubleshooting by error string · sources.

### Security page
Vulnerability · impact · **vulnerable code** · exploit walkthrough · **fixed code** (Anchor 1.x
constraint *and* Pinocchio/native check) · how to detect in review · real incidents (sourced).

### Radar entry
What changed · why it matters · who is affected · what to do · **status timeline** (proposed →
accepted → testnet → devnet → mainnet, each with slot/epoch and evidence) · verify yourself
(feature ID + command) · SolRef pages affected.

## Content metadata schema (extends the existing frontmatter)

```yaml
id: lookup-tables
kind: concept            # concept | deep-dive | guide | security | radar | path
title: Address Lookup Tables
status: current          # current | historical | proposed | mixed  (replaces temporalStatus; `unclassified` disallowed after migration)
level: intermediate
lastVerified: 2026-12-22
verifiedBy: "Name (expertise)"      # null until human-reviewed
reviewStatus: pending-expert-review
aiAssisted: yes
versions:                 # what the page's claims and code were checked against
  agave: "4.5.1"
  kit: "8.7.0"
  anchor: "1.2.2"
dependsOn:                # machine-checkable facts; the freshness job watches these
  - feature: enable_tx_v1                 # Agave feature name → on-chain account
  - simd: "0741"                          # watch status changes
  - npm: "@solana/kit@^8"
claims:                   # optional, for key-facts rows the job can re-verify
  - text: "v1 transactions do not support ALTs"
    source: https://github.com/solana-foundation/solana-improvement-documents/blob/main/proposals/0385-transaction-v1.md
relatedConcepts: [versioned-tx, transactions]
sources:                  # replaces `links`; same shape plus `tier`
  - { label: "SIMD-0385", url: "...", sourceKind: primary }
examples:
  - { file: examples/lookup-tables/kit.ts, lang: ts, sdk: kit, status: tested }
```

Everything here can be validated with a Zod schema at build time (doc 7).

## Learning paths (structured, not gamified)

Each path is a `kind: path` file. It lists prerequisites, ordered page ids, one practical
exercise per stage (with a runnable repo or a LiteSVM test to make pass), and "go deeper" links.

| Path | Audience | Length | Exercise style |
|---|---|---|---|
| Solana from zero | New to blockchains | 8 stages | Transfer, create token, read accounts with Kit |
| Solana for Web2 / EVM engineers | Experienced devs | 6 | Map EVM concepts to Solana, then build and test a program |
| Anchor 1.x | App devs | 7 | Build a vault, then fix 3 seeded security bugs |
| Native Rust / Pinocchio | Perf-focused | 6 | Port an Anchor program and compare CU |
| Backend & infra | Backend engineers | 7 | Yellowstone indexer handling `bank_id` |
| Security researcher | Auditors | 8 | Exploit-and-fix labs using LiteSVM |
| Protocol & validator | Systems engineers | 8 | Reuses the 8 existing tracks (renamed) |
| DeFi engineer | P2. Wait for the protocol guides | — | — |

The existing 8 tracks become the "Protocol & validator" path, which preserves their URLs.
