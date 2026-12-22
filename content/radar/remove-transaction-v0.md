---
id: remove-transaction-v0
title: "Proposed: removing transaction v0 (and address lookup tables)"
summary: SIMD-0741 would reject v0 transactions, removing address lookup tables as a transaction feature. It is a proposal with no feature gate yet.
kind: proposal
category: transactions
impact: high
breaking: true
audience: [apps, wallets, infra]
features: []
simds: ["0741"]
claims: []
pages: [/docs/lookup-tables, /docs/versioned-tx]
sources:
  - { label: "SIMD-0741 — Remove Transaction V0", url: "https://github.com/solana-foundation/solana-improvement-documents/blob/main/proposals/0741-remove-transaction-v0.md" }
reviewStatus: unreviewed
updated: 2026-12-22
---

## What changed

SIMD-0741 proposes that, once its gate is active, leaders reject v0 transactions and replayers reject blocks that contain them. Its rationale: resolving lookup tables forces validators to load ALT accounts from disk just to sanitize a transaction, and that blocks "bankless leaders" and the multiple-concurrent-proposer work. Transaction v1 offers the same headroom through larger transactions.

## What it means for you

This is a **proposal**. No feature gate for it exists in Agave yet, and nothing changes until one is created and activated. If it lands, every program, wallet and backend that relies on address lookup tables has to move to v1. Today v1 is limited to 64 account locks, while v0 with lookup tables also reaches 64. The proposals to raise v1's account limit to 96 and 128 are inactive.

## What to do

Inventory where you depend on lookup tables, and prototype the same flows with v1. SolRef's verification engine will flag this entry the moment a gate for SIMD-0741 appears in Agave's source.
