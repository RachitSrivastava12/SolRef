---
id: alpenglow
title: Alpenglow replaced Tower BFT on mainnet
summary: Votor voting with BLS-aggregated certificates is live. Finality no longer waits for 32 rooted slots, and confirmed and finalized now report the same slot.
kind: protocol
category: consensus
impact: high
breaking: false
audience: [apps, wallets, infra, validators]
features: [alpenglow, bls_pubkey_management_in_vote_account, enable_bls12_381_syscall]
simds: ["0326"]
claims: [alpenglow-live-mainnet, bls-pubkey-in-vote-account-live, confirmed-equals-finalized, alpenglow-finality-is-a-target]
pages: [/docs/alpenglow, /docs/tower-bft, /docs/proof-of-history, /docs/tx-lifecycle, /docs/rpc-infra]
sources:
  - { label: "SIMD-0326 — Alpenglow", url: "https://github.com/solana-foundation/solana-improvement-documents/blob/main/proposals/0326-alpenglow.md" }
reviewStatus: unreviewed
updated: 2026-12-22
---

## What changed

Alpenglow's Votor replaced Tower BFT. Validators vote directly and aggregate BLS signatures into certificates, instead of submitting vote transactions into blocks. A block is fast-finalized after one round of notarize votes from 80% of stake, or slow-finalized after two rounds at 60%. SIMD-0326 summarizes the visible effect: optimistic confirmation is superseded by actual finality. Vote accounts register BLS public keys, and that gate went live first.

## What it means for you

- **`confirmed` and `finalized` converge.** SolRef's engine samples mainnet and finds `finalized` trailing `confirmed` by 0–2 slots. Under Tower the gap was about 32 slots. Waiting for `finalized` is no longer expensive.
- **`processed` is still provisional.** It can still be rolled back.
- **Vote transactions no longer fill blocks.** Block space and fees previously spent on votes are freed up.
- **Finality numbers are targets.** About 150 ms is the design target. Treat published latency figures as measurements under specific conditions.

## What to do

1. If you used `confirmed` as a cheaper stand-in for `finalized`, re-evaluate: `finalized` now costs almost no extra wait.
2. Indexers that used vote transactions as a liveness or consensus signal need another source.
3. Validator operators: watch the *fast leader handover* entry, which changes how slots map to banks.
