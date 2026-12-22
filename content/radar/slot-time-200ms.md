---
id: slot-time-200ms
title: Mainnet slots are now 200 ms
summary: Slot time was halved in four gated steps. Anything measured in slots now passes twice as fast, including blockhash validity.
kind: protocol
category: consensus
impact: high
breaking: false
audience: [apps, wallets, infra, validators]
features: [reduce_slot_time_to_350ms, reduce_slot_time_to_300ms, reduce_slot_time_to_250ms, reduce_slot_time_to_200ms]
simds: ["0525"]
claims: [slot-time-350ms-live, slot-time-300ms-live, slot-time-250ms-live, slot-time-200ms-live, block-limits-at-200ms]
pages: [/docs/blocks-slots, /docs/transactions, /docs/tx-lifecycle, /docs/compute-units, /docs/async-execution]
sources:
  - { label: "SIMD-0525 — Reduce slot times", url: "https://github.com/solana-foundation/solana-improvement-documents/blob/main/proposals/0525-reduce-slot-times.md" }
  - { label: "Agave runtime/src/slot_params.rs", url: "https://github.com/anza-xyz/agave/blob/1336c90739ae64c1abb5dcdd92bd412afb184d89/runtime/src/slot_params.rs" }
reviewStatus: unreviewed
updated: 2026-12-22
---

## What changed

SIMD-0525 cut the target slot time from 400 ms to 200 ms in four feature-gated steps: 350, 300, 250 and 200 ms. Each step takes effect one epoch after its gate. Ticks per slot (64), leader windows (4 slots) and epoch length (432,000 slots) stay the same. Per-slot limits scale with slot time, so per-second budgets do not change. At 200 ms, Agave applies 50M CU per block and 20M CU per writable account.

## What it means for you

- **Blockhashes expire in about half the wall-clock time.** The blockhash queue length did not change, and the SIMD lists this explicitly as user-facing behaviour that gets shorter. A transaction signed against a blockhash has roughly half as long to land.
- **`slots × 400 ms` is wrong.** That includes epoch-length estimates (an epoch is now about a day), countdowns, timeouts, and anything that turns slot deltas into durations.
- **Per-block budgets halved.** Per-second budgets did not. Capacity models written in "CU per block" need updating.
- **SDK constants may lag the cluster.** The SIMD warns that static constants for slot duration, ticks per second and slots per year can still describe 400 ms.

## What to do

1. Fetch a fresh blockhash closer to signing, and shorten retry windows that assumed about 60 seconds.
2. Replace hard-coded slot durations. Prefer cluster-provided timing, or measure it with `getRecentPerformanceSamples`.
3. Revisit capacity math that uses per-block CU limits (see *Async Execution & Rising Block Limits*).
