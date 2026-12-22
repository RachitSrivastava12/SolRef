---
id: tx-v1-account-limits
title: "Coming: more accounts per v1 transaction (96, then 128)"
summary: Gates to raise v1's account-lock limit from 64 to 96 and to 128 exist in Agave. Neither is active.
kind: protocol
category: transactions
impact: medium
breaking: false
audience: [apps]
features: [increase_tx_v1_account_lock_limit_96, increase_tx_v1_account_lock_limit_128]
simds: ["0596", "0743"]
claims: [tx-v1-lock-limit-96-not-live, tx-v1-lock-limit-128-not-live]
pages: [/docs/versioned-tx]
sources:
  - { label: "SIMD-0596 — 96 account locks for v1", url: "https://github.com/solana-foundation/solana-improvement-documents/blob/main/proposals/0596-increase-txv1-account-lock-limit-to-96.md" }
  - { label: "SIMD-0743 — 128 account locks for v1", url: "https://github.com/solana-foundation/solana-improvement-documents/blob/main/proposals/0743-increase-txv1-account-lock-limit-to-128.md" }
reviewStatus: unreviewed
updated: 2026-12-22
---

## What changed

SIMD-0596 raises the maximum number of account addresses in a **v1** transaction from 64 to 96: signers, programs, writable and read-only accounts. Legacy and v0 keep 64. SIMD-0743 goes further, to 128. Both gates are declared in Agave and inactive on every cluster.

## What it means for you

Until they activate, v1 is capped at 64 accounts, the same as v0 with lookup tables. These gates are what make v1 a full replacement for lookup-table-heavy transactions such as multi-pool swap routes.

## What to do

Design routing and batching code so the account limit is a parameter, not a constant. This entry's timeline shows when each step reaches each cluster.
