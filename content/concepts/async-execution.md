---
id: async-execution
order: 24
title: Async Execution & Rising Block Limits
tag: Frontier
level: advanced
icon: Activity
diagramKey: null
reviewStatus: pending-expert-review
lastReviewed: null
expertReviewer: null
temporalStatus: mixed
exampleStatus: needs-expert-verification
provenance: revised-2026-12-22-from-agave-source
license: GPL-3.0-only
links:
  - label: SIMD-0256 — raise block limits to 60M
    url: https://github.com/solana-foundation/solana-improvement-documents/blob/main/proposals/0256-raise-block-limits-to-60M.md
    sourceKind: implementation
  - label: SIMD-0286 — raise block limits to 100M
    url: https://github.com/solana-foundation/solana-improvement-documents/blob/main/proposals/0286-raise-block-limits-to-100M.md
    sourceKind: implementation
  - label: Agave runtime slot parameters (200 ms limits, SIMD-0698 stages)
    url: https://github.com/anza-xyz/agave/blob/1336c90739ae64c1abb5dcdd92bd412afb184d89/runtime/src/slot_params.rs
    sourceKind: implementation
  - label: SIMD-0525 — reduce slot times (limits scale with slot time)
    url: https://github.com/solana-foundation/solana-improvement-documents/blob/main/proposals/0525-reduce-slot-times.md
    sourceKind: primary
  - label: SIMD-0698 — staged 200 ms block-limit increases
    url: https://github.com/solana-foundation/solana-improvement-documents/blob/main/proposals/0698-raise-block-limits-to-100M.md
    sourceKind: primary
aiAssisted: unknown
codeLanguage: typescript
---

## Overview

Block limits on Solana are set per slot, so they scale with slot time. SIMD-0286 raised the block limit to 100 million compute units (CU) at the 400 ms baseline, and its gate activated in epoch 1009. SIMD-0525 then shortened slots to 200 ms in four steps and scaled every per-slot limit by the same ratio, so per-second capacity stayed the same. On mainnet today, Agave applies **50 million CU per block** and **20 million CU per writable account per block**. SIMD-0698 defines five gates that would raise the 200 ms block limit in stages, to 60M, 70M, 80M, 90M and then 100M CU. None of them is active. Asynchronous Program Execution (APE) is a separate research direction, and it is not how execution works today.

## Key facts
- Current mainnet limits at 200 ms slots: 50M CU per block and 20M CU per writable account. That is the same budget per second as 100M CU and 40M CU at 400 ms.
- The limits come from Agave's slot parameters, and SolRef's verification engine watches every gate that changes them. If a SIMD-0698 stage activates, the block limit becomes that stage's value; the largest active stage wins.
- The per-transaction ceiling is unchanged at 1.4M CU (`MAX_COMPUTE_UNIT_LIMIT`).
- The block limit is shared by every transaction in the slot. The writable-account limit caps how much of one block can touch one hot account.
- Raising the block limit does not remove account conflicts or guarantee capacity for a hot account.
- APE and multiple concurrent proposers are research directions. They are not live.

## Why it matters

Anything that budgets in "CU per block" has to account for slot time. Throughput per second did not change when slots got shorter, but a single block now holds half as much as a 400 ms block did. That matters for searchers sizing bundles, schedulers estimating how much of a block a hot market can take, and capacity models written against the 100M figure. A popular writable account now saturates at 20M CU per 200 ms block, and transactions that write it compete for that budget whatever the overall block limit is.

## Common mistakes
- Quoting 100M CU as the current per-block limit. That figure is the 400 ms baseline, and mainnet runs 200 ms slots with 50M CU blocks.
- Quoting 12M CU per writable account. That was the limit under SIMD-0286's original text; the implemented 200 ms limit is 20M CU.
- Assuming a block-limit increase raises the per-transaction limit, which stays at 1.4M CU.
- Converting slots to time with 400 ms. Mainnet slots target 200 ms.
- Describing APE as live, or assuming it has changed how programs execute.

## Example

```typescript
import { ComputeBudgetProgram, Transaction } from "@solana/web3.js";

// This example uses legacy/v0 Compute Budget instructions.
const tx = new Transaction().add(
  // Set a limit after simulating your actual instructions.
  ComputeBudgetProgram.setComputeUnitLimit({ units: 300_000 }),
  // Optional: legacy/v0 priority fee = CU price × requested limit.
  ComputeBudgetProgram.setComputeUnitPrice({ microLamports: 50_000 }),
  // ...your real instructions here
);

// Mainnet at 200 ms slots: 50M CU per block, 20M CU per writable account.
// A priority fee can affect scheduling, but cannot guarantee inclusion.
```

## References
- [Agave runtime/src/slot_params.rs](https://github.com/anza-xyz/agave/blob/1336c90739ae64c1abb5dcdd92bd412afb184d89/runtime/src/slot_params.rs)
- [SIMD-0525 — reduce slot times](https://github.com/solana-foundation/solana-improvement-documents/blob/main/proposals/0525-reduce-slot-times.md)
- [SIMD-0698 — staged 200 ms block-limit increases](https://github.com/solana-foundation/solana-improvement-documents/blob/main/proposals/0698-raise-block-limits-to-100M.md)
- [SIMD-0256 — raise block limits to 60M](https://github.com/solana-foundation/solana-improvement-documents/blob/main/proposals/0256-raise-block-limits-to-60M.md)
- [SIMD-0286 — raise block limits to 100M](https://github.com/solana-foundation/solana-improvement-documents/blob/main/proposals/0286-raise-block-limits-to-100M.md)
