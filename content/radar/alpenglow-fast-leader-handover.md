---
id: alpenglow-fast-leader-handover
title: "Coming: Alpenglow fast leader handover"
summary: Implemented in Agave behind a gate that is not yet active on any cluster. Indexers that assume one bank per slot should prepare.
kind: protocol
category: consensus
impact: medium
breaking: false
audience: [infra, validators]
features: [alpenglow_fast_leader_handover]
simds: ["0326"]
claims: [alpenglow-fast-leader-handover-not-live]
pages: [/docs/alpenglow, /docs/geyser]
sources:
  - { label: "SIMD-0326 — Alpenglow", url: "https://github.com/solana-foundation/solana-improvement-documents/blob/main/proposals/0326-alpenglow.md" }
  - { label: "Agave feature registry", url: "https://github.com/anza-xyz/agave/blob/master/feature-set/src/lib.rs" }
reviewStatus: unreviewed
updated: 2026-12-22
---

## What changed

Agave declares an `alpenglow_fast_leader_handover` gate under SIMD-0326. It is **not active** on mainnet, devnet or testnet. Its address has been funded, but no feature account exists.

## What it means for you

Nothing changes until the gate activates. The status here updates on its own when it reaches testnet, devnet or mainnet. This entry does not yet describe how the change affects Geyser event ordering, because SolRef has not verified that against Agave's source. That will be added, with a source, before the gate goes live.

## What to do

If you run an indexer or a Geyser plugin, follow this entry. Avoid hard assumptions that a slot maps to exactly one bank.
