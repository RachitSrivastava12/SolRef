---
id: transaction-v1
title: Transaction v1 is live on mainnet
summary: A new transaction format with up to 4,096 bytes, fees and compute limits in the message header, and no address lookup tables.
kind: protocol
category: transactions
impact: high
breaking: false
audience: [apps, wallets, infra]
features: [enable_tx_v1]
simds: ["0385", "0296"]
claims: [tx-v1-live-mainnet, tx-v1-lock-limit-96-not-live]
pages: [/docs/versioned-tx, /docs/transactions, /docs/lookup-tables, /docs/compute-units, /docs/priority-fees]
sources:
  - { label: "SIMD-0385 — Transaction v1", url: "https://github.com/solana-foundation/solana-improvement-documents/blob/main/proposals/0385-transaction-v1.md" }
  - { label: "SIMD-0296 — Larger transactions", url: "https://github.com/solana-foundation/solana-improvement-documents/blob/main/proposals/0296-larger-transactions.md" }
reviewStatus: unreviewed
updated: 2026-12-22
---

## What changed

SIMD-0385 adds a third transaction format next to legacy and v0. A v1 transaction can be up to 4,096 bytes, where legacy and v0 are capped at 1,232. Fee and resource requests move out of Compute Budget instructions into a `TransactionConfigMask` in the message. The format has no address lookup tables. The other limits are unchanged: 12 signatures, 64 accounts and 64 instructions per transaction.

## What it means for you

- **An unset compute-unit limit is 0.** In v1, a field whose mask bit is not set takes its minimum value. Without bit 2, the transaction requests 0 compute units.
- **The priority fee is a total, in lamports.** Bits 0–1 carry the total priority fee as a u64. It is not a micro-lamports-per-CU price.
- **Compute Budget instructions are ignored.** A v1 transaction's `ComputeBudgetProgram` instructions do not configure anything. They still execute as no-ops and still cost compute units.
- **The loaded-accounts data limit defaults to 0, not 64 MiB.** Set bit 3 if your transaction loads meaningful account data.
- **No lookup tables.** You get the extra space from the 4,096-byte size instead. Account locks are still capped at 64. Raising that to 96 (SIMD-0596) is not active yet.

## What to do

1. Keep v0 wherever you depend on lookup tables. A separate proposal to remove v0 is under review (see *Removing transaction v0*).
2. When you build v1 messages, always set the compute-unit limit, and set the priority fee as a total. Port any code that computes `price × limit`.
3. Make sure your RPC reads request `maxSupportedTransactionVersion` high enough for the transactions you fetch.
