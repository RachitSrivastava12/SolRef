---
id: block-limits-200ms
title: "Block limits at 200 ms: 50M CU per block, with staged increases proposed"
summary: The 100M-CU gate is live, but limits scale with slot time. At 200 ms a block holds 50M CU. SIMD-0698 defines five gated steps back up to 100M; none is active.
kind: protocol
category: transactions
impact: medium
breaking: false
audience: [apps, infra, validators]
features: [raise_block_limits_to_100m, raise_block_limit_200ms_60m, raise_block_limit_200ms_70m, raise_block_limit_200ms_80m, raise_block_limit_200ms_90m, raise_block_limit_200ms_100m]
simds: ["0286", "0698"]
claims: [block-limit-100m-cu-live, block-limits-at-200ms, block-limit-200ms-60m-not-live, block-limit-200ms-100m-not-live, per-transaction-cu-limit]
pages: [/docs/async-execution, /docs/compute-units]
sources:
  - { label: "SIMD-0286 — Raise block limits to 100M", url: "https://github.com/solana-foundation/solana-improvement-documents/blob/main/proposals/0286-raise-block-limits-to-100M.md" }
  - { label: "SIMD-0698 — staged 200 ms block-limit increases", url: "https://github.com/solana-foundation/solana-improvement-documents/blob/main/proposals/0698-raise-block-limits-to-100M.md" }
  - { label: "Agave runtime/src/slot_params.rs", url: "https://github.com/anza-xyz/agave/blob/1336c90739ae64c1abb5dcdd92bd412afb184d89/runtime/src/slot_params.rs" }
reviewStatus: unreviewed
updated: 2026-12-22
---

## What changed

SIMD-0286 raised the block limit to 100M CU at the 400 ms baseline. When slots dropped to 200 ms, SIMD-0525 scaled that to 50M CU per block and 20M CU per writable account. SIMD-0698 defines five gates that raise the 200 ms block limit in steps of 10M CU, from 60M up to 100M. In Agave's implementation the largest active step wins.

## What it means for you

Today a block holds **50M CU** and a single writable account can take **20M CU** of it. The per-transaction ceiling is still 1.4M CU. Each SIMD-0698 step that activates raises per-second block capacity; the per-account limit is not part of those steps.

## What to do

Read limits as "per slot at the current slot time", not as fixed constants. The status timeline on this entry updates automatically as SIMD-0698 gates activate.
