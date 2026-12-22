# Verification report

Run: 2026-12-22T04:05:20.912Z
Agave feature set: [`b2b6b06663`](https://github.com/anza-xyz/agave/blob/b2b6b066631de12672c92f401446356d3fab465f/feature-set/src/lib.rs)
- mainnet-beta: slot 484,460,549, epoch 1121
- devnet: slot 535,737,493, epoch 1240
- testnet: slot 479,249,798, epoch 1122

> Machine verification only. Passing checks mean an observed source agreed with the claim at
> the time shown. They are **not** expert review, and nothing here edits or publishes content.

## Summary

| Outcome | Claims |
|---|---|
| Machine-verified | 22 |
| Conflict | 0 |
| Source unavailable | 0 |
| Not machine-checkable | 1 |

## Changes since the last committed snapshot

- gate alpenglow on mainnet-beta: now tracked (active, epoch 1064)
- gate alpenglow on devnet: now tracked (active, epoch 1167)
- gate alpenglow on testnet: now tracked (active, epoch 1042)
- gate alpenglow_fast_leader_handover on mainnet-beta: now tracked (inactive)
- gate alpenglow_fast_leader_handover on devnet: now tracked (inactive)
- gate alpenglow_fast_leader_handover on testnet: now tracked (inactive)
- gate bls_pubkey_management_in_vote_account on mainnet-beta: now tracked (active, epoch 999)
- gate bls_pubkey_management_in_vote_account on devnet: now tracked (active, epoch 1084)
- gate bls_pubkey_management_in_vote_account on testnet: now tracked (active, epoch 977)
- gate disable_sbpf_v0_v1_v2_deployment on mainnet-beta: now tracked (active, epoch 1111)
- gate disable_sbpf_v0_v1_v2_deployment on devnet: now tracked (active, epoch 1224)
- gate disable_sbpf_v0_v1_v2_deployment on testnet: now tracked (active, epoch 1097)
- gate double_disinflation_rate on mainnet-beta: now tracked (inactive)
- gate double_disinflation_rate on devnet: now tracked (inactive)
- gate double_disinflation_rate on testnet: now tracked (inactive)
- gate enable_bls12_381_syscall on mainnet-beta: now tracked (active, epoch 986)
- gate enable_bls12_381_syscall on devnet: now tracked (active, epoch 1059)
- gate enable_bls12_381_syscall on testnet: now tracked (active, epoch 954)
- gate enable_sbpf_v3_deployment_and_execution on mainnet-beta: now tracked (active, epoch 993)
- gate enable_sbpf_v3_deployment_and_execution on devnet: now tracked (active, epoch 1069)
- gate enable_sbpf_v3_deployment_and_execution on testnet: now tracked (active, epoch 954)
- gate enable_tx_v1 on mainnet-beta: now tracked (active, epoch 1035)
- gate enable_tx_v1 on devnet: now tracked (active, epoch 1140)
- gate enable_tx_v1 on testnet: now tracked (active, epoch 1025)
- gate increase_tx_v1_account_lock_limit_128 on mainnet-beta: now tracked (inactive)
- gate increase_tx_v1_account_lock_limit_128 on devnet: now tracked (inactive)
- gate increase_tx_v1_account_lock_limit_128 on testnet: now tracked (inactive)
- gate increase_tx_v1_account_lock_limit_96 on mainnet-beta: now tracked (inactive)
- gate increase_tx_v1_account_lock_limit_96 on devnet: now tracked (inactive)
- gate increase_tx_v1_account_lock_limit_96 on testnet: now tracked (inactive)
- gate raise_block_limits_to_100m on mainnet-beta: now tracked (active, epoch 1009)
- gate raise_block_limits_to_100m on devnet: now tracked (active, epoch 1100)
- gate raise_block_limits_to_100m on testnet: now tracked (active, epoch 983)
- gate reduce_slot_time_to_200ms on mainnet-beta: now tracked (active, epoch 1052)
- gate reduce_slot_time_to_200ms on devnet: now tracked (active, epoch 1128)
- gate reduce_slot_time_to_200ms on testnet: now tracked (active, epoch 1006)
- gate reduce_slot_time_to_250ms on mainnet-beta: now tracked (active, epoch 1036)
- gate reduce_slot_time_to_250ms on devnet: now tracked (active, epoch 1123)
- gate reduce_slot_time_to_250ms on testnet: now tracked (active, epoch 1004)
- gate reduce_slot_time_to_300ms on mainnet-beta: now tracked (active, epoch 1023)
- gate reduce_slot_time_to_300ms on devnet: now tracked (active, epoch 1118)
- gate reduce_slot_time_to_300ms on testnet: now tracked (active, epoch 1002)
- gate reduce_slot_time_to_350ms on mainnet-beta: now tracked (active, epoch 1019)
- gate reduce_slot_time_to_350ms on devnet: now tracked (active, epoch 1115)
- gate reduce_slot_time_to_350ms on testnet: now tracked (active, epoch 1000)
- gate reenable_zk_elgamal_proof_program on mainnet-beta: now tracked (active, epoch 982)
- gate reenable_zk_elgamal_proof_program on devnet: now tracked (active, epoch 1055)
- gate reenable_zk_elgamal_proof_program on testnet: now tracked (active, epoch 954)
- npm @solana/kit: untracked → 8.7.0
- npm @solana/web3.js: untracked → 3.2.1
- npm @anchor-lang/core: untracked → 1.2.2
- npm @coral-xyz/anchor: untracked → 0.32.1
- npm codama: untracked → 1.11.1
- npm litesvm: untracked → 1.6.4
- npm gill: untracked → 0.14.0
- crates anchor-lang: untracked → 1.2.2
- crates pinocchio: untracked → 0.12.0
- crates litesvm: untracked → 0.18.4
- crates mollusk-svm: untracked → 0.18.1
- crates solana-sdk: untracked → 5.0.0
- crates solana-program: untracked → 6.0.0
- crates solana-winternitz: untracked → 0.3.0
- releases anza-xyz/agave: untracked → v4.5.0
- releases firedancer-io/firedancer: untracked → v26.11.4
- releases otter-sec/anchor: untracked → v1.2.2
- releases solana-foundation/surfpool: untracked → v1.11.0
- releases LiteSVM/litesvm: untracked → v0.18.4
- SIMD-0178 front-matter status: untracked → Activated
- SIMD-0286 front-matter status: untracked → Activated
- SIMD-0326 front-matter status: untracked → Review
- SIMD-0385 front-matter status: untracked → Activated
- SIMD-0387 front-matter status: untracked → Activated
- SIMD-0388 front-matter status: untracked → Activated
- SIMD-0500 front-matter status: untracked → Idea
- SIMD-0525 front-matter status: untracked → Activated
- SIMD-0550 front-matter status: untracked → Review
- SIMD-0596 front-matter status: untracked → Draft
- SIMD-0743 front-matter status: untracked → Draft

