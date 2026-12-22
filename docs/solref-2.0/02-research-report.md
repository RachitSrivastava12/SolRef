# 2. Research report — state of Solana, December 2026

Research window: 2026-12-22. Every claim carries a status label and a source tier.

**Status labels:** `LIVE` (active on mainnet) · `QUEUED` (feature gate created, not yet active) ·
`TESTNET/DEVNET` · `ACCEPTED` · `PROPOSED` (SIMD in Draft/Review/Idea) · `RESEARCH` (no SIMD) ·
`DEPRECATED` · `HISTORICAL`.

**Source tiers:** **T0** = checked by me against chain state or a primary registry (mainnet RPC,
GitHub repo contents, npm, crates.io) · **T1** = official publication (Solana Foundation, Anza,
Firedancer, SIMD text) · **T2** = reputable secondary (infra-provider docs, established outlets) ·
**T3** = aggregator or blog, used only for leads.

> **Access limitation.** Every fetch of `solana.com` (upgrade pages, news) returned **HTTP 429**,
> both through the fetch tool and through `curl`. I used search-engine extracts of those pages
> (marked T1\*) and checked the important facts at T0 where possible. The T1\* extracts
> should be re-read in a browser before publishing.

> **Errata (2026-12-22, found by the verification engine; see `verification/`).**
> 1. Gates listed below as **QUEUED** or **NOT ACTIVE** have *no feature account* on mainnet. Their addresses
>    are System-owned, pre-funded accounts, so "queued" here means only "declared in Agave's source and not active".
>    It does not mean an activation is pending. The engine reports these as `inactive`.
> 2. The latest *stable* Agave release on GitHub is **v4.5.0**. v4.5.1 exists but is marked as a prerelease.

## 2.1 How the protocol facts were verified (method worth productizing)

A feature on Solana is live when its **feature account** exists on-chain and records an activation
slot. I took the feature IDs from Anza's `agave/feature-set/src/lib.rs` (GitHub, main branch) and
read the accounts with `getMultipleAccounts` against mainnet. This method has two advantages: it is
the ground truth, and it can be automated. It should be the backbone of the Ecosystem Radar and of
the content-freshness system (see doc 7).

Mainnet slot at check time: **484,438,832** (epoch 1121).

| Feature (Agave name) | Feature ID | On-chain state | Activation epoch | Related SIMD |
|---|---|---|---|---|
| `alpenglow` | `A1pengvuM6JEcyNuTnMqepBKhwHE3N6PmUrdATGawhJS` | **LIVE**, slot 459,648,000 | 1064 | SIMD-0326 |
| `reduce_slot_time_to_350ms` | `iBRL5RuWhw4yqaAZu96RUULHckHTZAoe2b77qaV38JZ` | **LIVE**, slot 440,208,000 | 1019 | SIMD-0525 |
| `reduce_slot_time_to_300ms` | `iBRLL3k18HST852F1Mf3Lv83waTNQmmqvKDxvYGwQFL` | **LIVE**, slot 441,936,000 | 1023 | SIMD-0525 |
| `reduce_slot_time_to_250ms` | `iBRLMc81UjRa8fn8A6eE8bJTnRbgQoPTynM51akENCV` | **LIVE**, slot 447,552,000 | 1036 | SIMD-0525 |
| `reduce_slot_time_to_200ms` | `iBRLjhJnkmDZgNoZRDMW11d8ZV7HvsL3vAyRjZB5npW` | **LIVE**, slot 454,464,000 | 1052 | SIMD-0525 |
| `enable_tx_v1` | `txv1aq4pp281K9um3tnPgkfX8UqtFT6wcVW3hNezGLL` | **LIVE**, slot 447,120,000 | 1035 | SIMD-0385 (+0296) |
| `raise_block_limits_to_100m` | `P1BCUMpAC7V2GRBRiJCNUgpMyWZhoqt3LKo712ePqsz` | **LIVE**, slot 435,888,000 | 1009 | SIMD-0286 |
| `reenable_zk_elgamal_proof_program` | `zkexuyPRdyTVbZqEAREueqL2xvvoBhRgth9xGSc1tMN` | **LIVE**, slot 424,224,000 | 982 | — |
| `enable_bls12_381_syscall` | `b1sgUiJ3qu7hYm3tNDyyqZNQd6gLGJmJppnLNa93PCQ` | **LIVE**, slot 425,952,004 | 986 | — |
| `bls_pubkey_management_in_vote_account` | `AnAP9zPV4KL7czAPQbFhpDKV2tx7g4UGNbK9wvXwjaRo` | **LIVE**, slot 431,568,000 | 999 | — |
| `disable_sbpf_v0_v1_v2_deployment` | `B8JJXCy5amZyWG9r7EnUYLwzXSXTxG7GZ1qZ1qggo83g` | **LIVE**, slot 479,952,000 | 1111 | SIMD-0500 |
| `alpenglow_fast_leader_handover` | `FExvq8oXh3wk3n4vDzLQUFhYWzbyiyhrKSQDmNfucoBN` | **QUEUED**, not active | — | — |
| `double_disinflation_rate` | `3jcLEDNBGKmoMcr92WadR7ZWKHqX52im2V7vRrrStz7v` | **QUEUED**, not active | — | SIMD-0550 |
| `increase_tx_v1_account_lock_limit_96` | `28mfE1G1NQXsPZCEFSUe2YdX35v3ZVSKvqZBKQfq7HFp` | **NOT ACTIVE** (account exists, no data) | — | SIMD-0596 |
| `increase_tx_v1_account_lock_limit_128` | `CqijsG1WUeeLRtFNE89UdY7Z1cnhJ4WLgrSS4knP4xSY` | **NOT ACTIVE** (account exists, no data) | — | SIMD-0743 |

IDs taken from `anza-xyz/agave` `feature-set/src/lib.rs` (main), 2026-12-22.

**Modelling lesson:** the epoch in which a gate activates can differ from the epoch in which the behaviour
takes effect. Secondary sources date the 350/300/250/200 ms steps to epochs 1020/1024/1037/1053,
one epoch after each gate, and date the Alpenglow handover to slot 459,653,000, 5,000 slots after
the gate. SolRef metadata should record *both* `gateActivatedSlot` and `effectiveFrom`, not one
"activation date".

**Second lesson:** the `status:` field in the SIMD repo lags reality. SIMD-0326 (Alpenglow) and
SIMD-0296 still read `Review` although the features are live. Never derive deployment status from
SIMD front-matter alone.

## 2.2 Consensus and timing

### Alpenglow (Votor) — `LIVE` since epoch 1064 (2026-10-21) · T0 + T1\*
- **What:** A new consensus protocol that replaces Tower BFT. Votor is the voting and finality layer.
  Validators send votes directly to each other (not as on-chain vote transactions), and BLS
  signatures are aggregated into certificates. It has a fast path (one round at ≥80% stake) and a
  slow path (two rounds at ≥60%), plus skip certificates.
- **Why:** Tower's finality took about 32 slots (about 12.8 s at 400 ms slots). Vote transactions used a
  large share of block space and fees. PoH-paced timeouts coupled consensus to the clock.
- **Effect on developers:** Execution, the SVM, transaction formats and fees are unchanged. Commitment
  semantics changed: on mainnet, `confirmed` and `finalized` now report the same consensus state. Foundation
  guidance (T1\*, plus T2 Triton/Chainstack) says to prefer `finalized`. `confirmed` is described as removed in
  a future release, but solana.com says all three levels keep working for now. **Treat removal
  as `PROPOSED`, not scheduled.** A new RPC method, `getAgGenesisCert`, signals the switch (T2).
- **Effect on infra:** Vote transactions disappear from blocks. Validators need a registered BLS key
  (`bls_pubkey_management_in_vote_account`, LIVE) and pay a Validator Admission Ticket (T1\*: 0.8 SOL
  per epoch per the existing SolRef page. **I could not re-verify the amount**).
- **Measured finality:** the 150 ms figure is a *target*. Post-launch measurements in secondary
  sources range from 54 ms (test cluster) to 404 ms and higher. One outlet quoted 6.6 s at
  press time, which probably measured something else. **SolRef should say "target" and link
  measurement sources rather than state a number.**
- **Rotor** (Turbine replacement): `RESEARCH/PROPOSED`, not scheduled (T1\*).
- **Fast leader handover** (multiple banks per slot, `UpdateParent`): `QUEUED` on mainnet (T0). The
  Foundation page tells indexers to key buffers by `(slot, bank_id)`. Agave 4.3 adds `bank_id` to
  Geyser events (T1\*).
- Sources: [SIMD-0326](https://github.com/solana-foundation/solana-improvement-documents/blob/main/proposals/0326-alpenglow.md) ·
  [solana.com/upgrades/alpenglow](https://solana.com/upgrades/alpenglow) ·
  [alpenglow-fast-leader-handover](https://solana.com/upgrades/alpenglow-fast-leader-handover) ·
  [Anza design post](https://www.anza.xyz/blog/alpenglow-a-new-consensus-for-solana) ·
  [Chainstack guide (T2)](https://docs.chainstack.com/docs/solana-alpenglow-consensus) ·
  [Triton integrator guide summary (T3)](https://solanacompass.com/news/triton-one-publishes-alpenglow-integrator-guide-what-solana-rpc-grpc-and-indexing-users-must-change)

### Tower BFT and Proof of History — `HISTORICAL` (Tower) / reduced role (PoH)
Tower BFT is retired on mainnet. PoH no longer paces consensus timeouts. Its role after
Alpenglow should be described carefully as "the ordering and entry hash chain inside a block,
not a clock for consensus". **Confirm the exact current role against Agave source before
publishing a deep dive.** Existing SolRef pages already label Tower as historical, which is correct.

### Reduced slot times (SIMD-0525) — `LIVE`, 200 ms since about 2026-10-09 · T0 + T1\*
Four 50 ms steps, each behind its own gate, with skip rate as the go/no-go signal. **Developer impact:**
blockhash validity (150 slots) is now about 30 s instead of about 60 s. An epoch (432,000 slots) is now
about 24 h. Any code that converts slots to wall time with 400 ms is wrong.

## 2.3 Transactions and execution

| Development | Status | Key facts | Tier |
|---|---|---|---|
| Transaction v1 (SIMD-0385, size via SIMD-0296) | `LIVE` epoch 1035 | Up to 4,096 B (base64 only; base58 stays 1,232), 64 accounts, 64 instructions, 12 signatures, inline addresses, **no ALTs**, compute and priority-fee settings in the message instead of Compute Budget instructions. RPC returns error -32015 for v1 unless `maxSupportedTransactionVersion: 1` | T0 + T1\* + T2 |
| Remove transaction v0 (SIMD-0741) | `PROPOSED` (Review, created 2026-11-29) | Would retire v0 and with it ALTs as a transaction feature. **Major future migration for anyone relying on ALTs** | T0 (SIMD file) |
| v1 to 8,192 B (SIMD-0742), 128 accounts (SIMD-0743), 96 accounts (SIMD-0596) | `PROPOSED` (Drafts), 96/128 gates not active | — | T0 |
| Typed transaction signers (SIMD-0759) | `PROPOSED` (Idea, 2026-12-08) | Relevant to post-quantum agility; read before writing the quantum section | T0 |
| 100M CU blocks (SIMD-0286) | `LIVE` epoch 1009 (2026-07-29) | Per-writable-account cap stays 12M CU | T0 + T1\* |
| SIMD-0698 staged 100M | `PROPOSED` Draft | Status relative to SIMD-0286 needs reading; possibly a re-spec | T0 |
| SBPFv3-only deployment (SIMD-0500) | `LIVE` epoch 1111 (about 2026-12-10) | New deploys, upgrades and finalizations must be SBPFv3. Existing programs keep running. Reported toolchain floor: platform-tools ≥1.56, `cargo build-sbf --arch v3`. Older Anchor (0.30.2/0.31.2/0.32.2) still emits v0 by default. `solana-test-validator` 4.3+ starts with the feature on | T0 + T2 |
| Program resize on upgrade (SIMD-0433) | Reported `LIVE` 2026-12-11 | Programs resize on upgrade and refund rent on shrink | T2/T3, **gate not checked** |
| SVM JIT intrinsics (SIMD-0645), float-op removal (SIMD-0607), ABI v1 invoke_signed v2 (SIMD-0670), single program runtime env (SIMD-0688) | `PROPOSED` | Runtime direction; watch list for the Radar | T0 |
| Async / decoupled execution (APE) | `RESEARCH` | No activation; SolRef already labels it correctly | T2 |
| Multiple concurrent proposers ("Constellation") | `RESEARCH` | Whitepaper revisions in Mar and Nov 2026. **No SIMD, no code, no date** (T2). Anza intends an "initial MCP version focused on in-batch ordering" in 2026, but I found no shipped artifact | T2 |

## 2.4 Fees and economics

- Base fee 5,000 lamports per signature. 50% of the base fee is burned. **100% of the priority fee goes to the
  leader** (SIMD-0096, live since 2025). SolRef already states this correctly.
- v1 transactions set a **total** priority fee in lamports. Legacy and v0 use CU price × requested CU limit.
- **SIMD-0550 (double disinflation, 15%→30%/yr):** passed the validator vote (Aug 2026, about 67%), gate
  `QUEUED`, **not active** (T0). Long-term 1.5% floor unchanged.
- SIMD-0123 (block revenue sharing to stakers): `PROPOSED` (Review since 2024).
- Local fee markets: per-writable-account CU cap of 12M remains the mechanism that isolates hot
  accounts.

## 2.5 Validator clients and networking

| Topic | Status | Notes | Tier |
|---|---|---|---|
| Agave | `LIVE` | Latest stable crate **4.5.1** (2026-12-16); 5.0.0-alpha.2 published. v4.4.2 was an urgent upgrade on 2026-11-27 | T0 (crates.io) + T2 |
| Firedancer (full) | `LIVE` with a minority of stake | Sources disagree on launch date (Dec 2025 vs May 2026) and share (about 11–17% of stake by late 2026). Frankendancer (Firedancer networking + Agave runtime) holds roughly a further 20%. **Need a primary source (Firedancer docs or on-chain client version stats) before SolRef states numbers** | T2/T3 |
| Alpenglow support per client | Check | The existing SolRef page says the migration guide listed only Agave-based clients. Firedancer's Alpenglow status after activation **is unverified** | T1\* (stale) |
| Sig (Syndica), others | `TESTNET/RESEARCH` | Not researched in depth in this pass | — |
| XDP kernel-bypass networking | `LIVE` (operator choice) | >70% of stake enabled; cited as the enabler for 100M CU (T1\*) | T1\* |
| DoubleZero | Unverified | No reliable 2026 status found in this pass | — |
| Jito BAM (Block Assembly Marketplace) | `LIVE` (since Sep 2025) | TEE-based block building. 37–40% of stake by Oct–Nov 2026. Third-party BAM operators (Triton, Bitwise, SOL Strategies) began on testnet in Nov 2026. Preconfirmations via Helius and Triton | T2 |

## 2.6 Tokens, privacy, compression

- **Token-2022 confidential transfers:** the ZK ElGamal proof program was disabled in June 2025
  after a proof-system bug. It was **re-enabled on mainnet at epoch 982** (T0, about 2026-06-04). One November 2026
  developer README says confidential accounts still cannot be configured on devnet. **Treat devnet status as
  unverified.** A Least Authority audit of Token-2022 confidential transfers exists (T1).
- `spl-token-2022` crate 12.0.0. JS clients: `@solana-program/token-2022` 0.21.0 (Kit-based) and
  legacy `@solana/spl-token` 0.4.15 (T0).
- **BN254 / BLS12-381 syscalls:** BLS12-381 `LIVE` (T0). This matters for ZK verifiers and
  aggregate signatures in programs.
- **ZK compression (Light Protocol):** `LIVE`. Helius acquired Light Protocol (June 2026, T2) and
  says existing ZK Compression users are unaffected while the Light Token SDK is being sunset.
  `light-sdk` 0.25.0, `@lightprotocol/stateless.js` 0.23.3 (last published 2026-03, which may indicate slowdown). V2
  batched trees reported live from Jan 2026 (T3 only). **Needs primary confirmation.**
- **State compression / cNFTs** (concurrent Merkle trees + DAS): `LIVE`, mature.

## 2.7 Developer tooling (verified against registries 2026-12-22, T0)

| Package | Latest | Notes |
|---|---|---|
| `@solana/kit` | **8.7.0** | Recommended TS SDK per solana.com docs |
| `@solana/web3.js` | **3.2.1** (`latest`) | v3 is the classic API rebuilt on Kit. **Breaking:** async keypair, sign and serialize; default commitment changed; `bigint` results; `getRecentBlockhash` removed. Pin `@solana/web3.js@1` for legacy code. [Migration guide](https://github.com/solana-foundation/solana-web3.js/blob/main/docs/web3js-v1-to-v3-migration.md) |
| `gill` | 0.14.0 | Kit-based convenience layer |
| `@solana/client` / `@solana/react-hooks` | 1.7.0 / 1.4.1 | "framework-kit". Last published Jan 2026 |
| `@solana/wallet-adapter-react` | 0.15.40 | A new wallet adapter shipped alongside web3.js v3 (T2). Confirm the package name |
| `anchor-lang` (crate) | **1.2.2** stable, 2.0.0-rc.4 | 1.0 released 2026-04-02. TS package moved to **`@anchor-lang/core`** (1.2.2). `@coral-xyz/anchor` frozen at 0.32.1. `anchor test` uses Surfpool by default |
| `pinocchio` | 0.12.0 | Zero-dependency native program library |
| `litesvm` (crate / npm) | 0.18.4 / 1.6.4 | In-process SVM for tests |
| `mollusk-svm` | 0.18.1 | Instruction-level program test harness |
| Surfpool | v1.10.0 (per Foundation changelog, Dec 10) | Local mainnet-fork validator; Rust and Node SDKs |
| `codama` | 1.11.1 | IDL → client generation (Kit-first) |
| `solana-sdk` / `solana-program` | 5.0.0 / 6.0.0 | Crates split into many `solana-*` component crates |
| `solana-winternitz` | 0.3.0 | Blueshift WOTS implementation |

The Solana Foundation publishes a weekly **developer changelog** (e.g. `solana.com/news/solana-changelog-december-10-2026`).
It is the best T1 feed for the Radar's tooling lane.

## 2.8 Post-quantum

- **Official position (T1\*, Solana Foundation "Quantum Readiness", 2026-04-27, co-authored with Anza
  and Firedancer):** No change is required now. Falcon (FN-DSA) is the selected direction because of its
  compact signatures (Falcon-512: 666 B signature, 897 B public key), compared with ML-DSA's much larger
  signatures. The plan has three phases: research, then PQ wallets for new users *if the threat becomes credible*,
  then migration of existing wallets. Both clients have early Falcon implementations in their repos.
- **SIMD-0416** (Falcon verification syscall) is reported as proposed. **SIMD-0461** (Falcon
  syscall) is reported closed or paused in June 2026 in favour of exploring a Keccak-f1600 syscall
  (T3). Neither is in the merged `proposals/` directory as of today (T0). **Status: `RESEARCH`.**
- **Winternitz vault (Blueshift, Jan 2025):** an ordinary program with no protocol change, giving
  hash-based one-time signatures. Each spend closes the vault and rolls the remainder into a new one. It gives
  about 176-bit PQ security under the 1,232 B limit (SHA-256 truncated), and v1's larger size allows
  more. Adoption is reported as negligible (T3). **No independent audit found.**
- **What SolRef must say clearly:** a Winternitz vault protects funds *held in that vault* against
  a future attacker who can forge Ed25519 signatures. It does **not** make Solana quantum-resistant.
  Fee payers, vote and validator identity keys, every normal wallet, and the protocol's own Ed25519
  transaction signatures remain classical. Solana is **not** quantum-proof, and no authoritative
  source claims it is.
- NIST standards to cover: FIPS 203 (ML-KEM), FIPS 204 (ML-DSA), FIPS 205 (SLH-DSA); FN-DSA (Falcon)
  standard **in draft (FIPS 206)**. Confirm the publication state before writing.
- Sources: [solana.com/news/quantum-readiness](https://solana.com/news/quantum-readiness) ·
  [Blueshift research](https://blueshift.gg/research/quantum-proofing-solana) ·
  [Anagram — Taking Solana post-quantum](https://blog.anagram.xyz/taking-solana-post-quantum/) ·
  [arXiv 2512.13333 SoK](https://arxiv.org/abs/2512.13333)

## 2.9 Infrastructure

- Yellowstone gRPC is the de facto Geyser streaming interface. Post-Alpenglow consumers must handle
  `bank_id` and must not merge two banks per slot once fast leader handover activates (T1\*).
- RPC: v1-aware decoding (`maxSupportedTransactionVersion: 1`), `getAgGenesisCert`, removed
  deprecated methods ([solana.com/docs/rpc/deprecated](https://solana.com/docs/rpc/deprecated)).
- Transaction landing: SWQoS, Jito/BAM bundles and preconfirmations, priority-fee estimation per
  writable account. 200 ms slots halve the blockhash window, so retry logic needs tightening.

## 2.10 Things I did not research in this pass (explicit)

Lending, perps, AMM math, prediction markets, stablecoin and payment standards, cross-chain bridges,
liquid staking specifics, the Sig client, DoubleZero status, and the security-advisory history
(Agave GHSA advisories). These are Phase 3–4 research tasks, and the roadmap sequences them.
