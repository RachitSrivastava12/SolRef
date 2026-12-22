# 3. Content gap matrix

**Coverage:** ● deep (deep dive exists) · ◐ reference card only · ○ missing.
**Accuracy:** ✓ consistent with Dec 2026 research · ! needs an update · ? unverified.
**Priority:** P0 ship first · P1 core launch · P2 after launch · ✗ recommend not building.

## Fundamentals

| Topic | Coverage | Accuracy | Gap | Priority |
|---|---|---|---|---|
| Accounts & ownership | ◐ `accounts-model` | ✓ | Needs an ownership/writability rules table, sysvars and an account-lifecycle diagram | P1 |
| Transactions & instructions | ◐ `transactions`, `instructions-cpis` | ! | Examples break on web3.js v3. Needs a three-format comparison (legacy/v0/v1) as one canonical table, and SIMD-0741 v0 removal | **P0** |
| PDAs | ◐ `pda` | ✓ | Canonical bump, seed collision, and validation (links to security) | P1 |
| CPIs | ◐ | ✓ | Privilege extension rules, depth limit, reentrancy constraints | P1 |
| Account serialization | ○ | — | Borsh vs zero-copy vs Pinocchio layouts, discriminators, versioning and realloc | P1 |
| Address Lookup Tables | ◐ `lookup-tables` | ! | Add v1-has-no-ALT and SIMD-0741 (proposed v0 removal) prominently | **P0** |
| Versioned transactions | ◐ `versioned-tx` | ✓/! | Merge into the transaction-formats canonical page | **P0** |
| Compute units | ◐ | ✓ | v1 in-message limits; per-account 12M cap | P1 |
| Priority fees | ◐ + lab | ✓ | v1 total-fee model in the lab; per-account fee estimation | P1 |
| Confirmation & commitment | ◐ `tx-lifecycle` | ✓ | Post-Alpenglow commitment semantics deserve their own page; 30 s blockhash window | **P0** |
| Rent & lifecycle | ◐ | ✓ | Closing accounts (links to security), SIMD-0433 program resize refunds | P1 |
| SPL Token & Token-2022 | ◐ `token-extensions` | ? | Extension compatibility matrix, confidential transfers re-enabled at epoch 982 (devnet status unverified) | P1 |
| Simulation | ○ | — | `simulateTransaction`, replace-blockhash, sig-verify flags, CU estimation loop | P1 |
| Deployment & upgrades | ○ | — | **SBPFv3-only deploys (SIMD-0500, live)**, loader v3/v4, upgrade authority, verifiable builds, buffer accounts | **P0** |

## Protocol internals

| Topic | Coverage | Accuracy | Gap | Priority |
|---|---|---|---|---|
| SVM / sBPF | ● | ! | SBPFv3, JIT intrinsics (proposed), ABI v1 proposals | **P0** (v3 section) |
| Tx processing pipeline | ◐ `tx-lifecycle` + lifecycle page | ✓ | One authoritative end-to-end pipeline page | P1 |
| Consensus & finality | ● Alpenglow, ● Tower | ✓ | Votor certificate types and timeouts; measured vs target finality | P1 |
| Proof of History (current role) | ● | ? | Current role after Alpenglow must be checked against Agave source | P1 |
| Banking stage / scheduling | ● | ? | Scheduler implementation in Agave 4.x; Firedancer pack | P2 |
| Account locking / parallel execution | ● Sealevel | ✓ | — | — |
| Turbine / Rotor | ◐ | ✓ | Rotor status; XDP | P2 |
| Gulf Stream | ◐ | ? | With BAM and SWQoS, "no mempool" framing needs nuance | P2 |
| Validator architecture | ◐ | ? | Agave vs Firedancer tile architecture side by side | P2 |
| Networking (QUIC/SWQoS, gossip) | ● | ✓ | — | — |
| Ledger & storage | ● AccountsDB | ✓ | Snapshots, blockstore, accounts lattice hash | P2 |

## Modern developments (all as Radar entries + concept updates)

| Topic | Coverage | Status to show | Priority |
|---|---|---|---|
| Alpenglow (Votor) | ● | LIVE; Rotor RESEARCH; fast handover QUEUED | ✓ maintain |
| Firedancer / Frankendancer / Agave | ◐ | LIVE; stake share unverified | P1 |
| 200 ms slots | ◐ (inside other pages) | LIVE | **P0** short dedicated page |
| 100M CU blocks | ◐ | LIVE | ✓ |
| Tx v1, v0 removal, 8 KB/128-account | ◐ | LIVE / PROPOSED | **P0** |
| SBPFv3 | ○ | LIVE | **P0** |
| Disinflation SIMD-0550 | ◐ | QUEUED | P1 |
| MCP / Constellation, APE | ◐ async-execution | RESEARCH | P2 |
| ZK compression, confidential transfers | ◐ | LIVE (with caveats) | P1 |
| BAM | ◐ `jito` | LIVE | P1 |

## Quantum

| Topic | Coverage | Priority |
|---|---|---|
| Threat model (Shor vs Grover, harvest-now/forge-later, exposed public keys) | ○ | P1 |
| Ed25519 exposure on Solana: every address *is* a public key | ○ | P1 |
| Hash-based signatures, WOTS, Winternitz vault walkthrough with real code | ○ | P1 |
| NIST FIPS 203/204/205 + Falcon draft; size and CU trade-off table | ○ | P1 |
| Foundation roadmap; Falcon syscall SIMDs; tx v1 size as enabler | ○ | P1 |
| "What is and is not quantum-resistant on Solana today" box | ○ | P1 (non-negotiable on that page) |

One long-form research page plus one concept page is enough. A whole section would be oversized
for a risk the Foundation itself calls not urgent.

## Tooling

| Topic | Coverage | Priority |
|---|---|---|
| Kit vs web3.js v1 vs web3.js v3 vs gill decision guide + **v1→v3 and v1→Kit migration** | ○ | **P0** |
| Anchor 1.x (incl. `@anchor-lang/core` rename, Surfpool default, 0.x→1.x migration, SBPFv3 build) | ○ | **P0** |
| Pinocchio | ○ | P1 |
| Testing: LiteSVM vs Mollusk vs Surfpool vs test-validator decision table | ○ | **P0** |
| Codama / IDL / client generation | ○ | P1 |
| Verifiable builds, deployment, upgrade authority, multisig | ○ | P1 |
| Debugging & CU profiling | ○ | P1 |
| Wallet integrations (wallet-standard) | ○ | P2 |

## Infrastructure

| Topic | Coverage | Priority |
|---|---|---|
| JSON-RPC (v1-aware, commitment, removed methods) | ◐ `rpc-infra` | P1 |
| WebSocket subscriptions | ○ | P1 |
| Geyser / Yellowstone gRPC incl. `bank_id` | ◐ | P1 |
| Indexing architecture (accounts, transactions, reorg handling) | ○ | P1 |
| Transaction landing (SWQoS, fees, retries at 200 ms, bundles) | ◐ spread | **P0** single guide |
| Jito / BAM / MEV | ◐ | P1 |
| Historical data, observability, validator ops | ○ | P2 |

## Protocol engineering (DeFi etc.)

| Topic | Priority | Note |
|---|---|---|
| AMMs (constant product → CLMM math, tick arrays on Solana) | P2 | Write 3 excellent guides, not 14 thin ones |
| Lending + liquidations + oracles (combined) | P2 | |
| CLOBs on Solana (account layout and crank constraints) | P2 | |
| Perps, prediction markets, stablecoins, payments, LSTs, launches, bridges | ✗ for 2.0 launch | Each needs expert authorship. Thin versions would hurt trust. Revisit after the review pipeline works |

## Security

| Topic | Coverage | Priority |
|---|---|---|
| Vulnerability catalogue (signer, owner, substitution, PDA validation, arbitrary CPI, duplicate mutable accounts, overflow, precision, reinit, closure, oracle manipulation, slippage, access control, upgrade authority, token handling) with **vulnerable vs fixed code in Anchor 1.x and Pinocchio** | ○ | **P0** start (5 highest-frequency), P1 rest |
| Audit checklist + links to public audit reports | ○ | P1 |
| Security advisories feed (Agave/Firedancer GHSA) | ○ | Radar P1 |

## Recommendations to cut or merge

- **Merge `/innovations` into the docs/deep-dives structure.** It repeats concept content with a
  different framing.
- **Keep `/sandwich` as a lab, not a nav item.**
- **Do not build** the "account ownership visualizer" or the "CPI execution visualizer" as standalone
  tools. Build them as diagrams inside their concept pages.
- **Do not build** generic articles for every DeFi primitive at launch.
