---
id: web3js-v3
title: "@solana/web3.js now installs v3 by default"
summary: The latest dist-tag points at web3.js 3.x, which is built on Kit. Key, signing and serialization helpers are async, and many results are bigint.
kind: release
category: sdk
impact: high
breaking: true
audience: [apps, wallets, infra]
since: { registry: npm, name: "@solana/web3.js", version: "3.0.0" }
packages: ["npm:@solana/web3.js", "npm:@solana/kit"]
features: []
simds: []
claims: [web3js-latest-is-v3]
pages: [/docs/transactions, /docs/pda, /docs/priority-fees]
sources:
  - { label: "web3.js 3.0.0 release notes", url: "https://github.com/solana-foundation/solana-web3.js/blob/main/packages/web3.js/RELEASE_NOTES.md" }
  - { label: "web3.js v3.0.0 release", url: "https://github.com/solana-foundation/solana-web3.js/releases/tag/v3.0.0" }
reviewStatus: unreviewed
updated: 2026-12-22
---

## What changed

web3.js 3.0 keeps the class-based API, but it now runs on Kit's typed transports and moves toward `Uint8Array`, `bigint` and async signing. Since October 2026, `npm install @solana/web3.js` with no version installs 3.x. The release notes list these breaking changes, among others:

- `Keypair.generate()`, `Keypair.fromSecretKey()`, `Keypair.fromSeed()`, `Transaction.serialize()` and `Transaction.verifySignatures()` are **async**.
- Many `Connection` methods return **`bigint`** instead of `number`. Account data is a readonly `Uint8Array`, and `space` is a `bigint`.
- The implicit `Connection` default commitment changed from `finalized` to **`confirmed`**.
- The FeeCalculator APIs (`getRecentBlockhash` and friends), the `Account` class, `PublicKey.unique()` and several deprecated `Connection` methods are gone.
- `getMinimumBalanceForRentExemption` now **rejects** on RPC failure, where v1 resolved to `0`.

## What it means for you

Unpinned installs, scaffolds and CI images can silently move to v3 and fail with missing `await`s, `bigint`/`number` mismatches, or `JSON.stringify` errors on `bigint`. Code that relied on the old `0` fallback for rent could treat a failed request as a rent-free account; v3 now raises instead.

## What to do

1. Pin the major version you actually use, `@solana/web3.js@1` or `@3`, in every package.
2. To migrate, follow the upgrade notes: add `await` at every serialize, verify and keypair call site, and carry `bigint` through app state until a display boundary.
3. For new code, consider using `@solana/kit` directly. SolRef's examples state which SDK and version they target.
