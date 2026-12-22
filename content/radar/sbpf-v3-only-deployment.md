---
id: sbpf-v3-only-deployment
title: New deployments and upgrades must be SBPFv3
summary: Deploying, upgrading or finalizing an SBPFv0/v1/v2 program now fails on mainnet. Existing programs keep running.
kind: protocol
category: programs
impact: high
breaking: true
audience: [programs]
features: [disable_sbpf_v0_v1_v2_deployment, enable_sbpf_v3_deployment_and_execution]
simds: ["0500", "0178", "0189", "0377"]
claims: [sbpf-v3-only-deployment-live, sbpf-v3-execution-live]
pages: [/docs/svm-bytecode]
sources:
  - { label: "SIMD-0500 — Disable deployment of SBPF v0, v1 and v2", url: "https://github.com/solana-foundation/solana-improvement-documents/blob/main/proposals/0500-disable-deployment-of-sbpf-v0-v1-v2.md" }
reviewStatus: unreviewed
updated: 2026-12-22
---

## What changed

With SIMD-0500's gate active, loader-v3 rejects `DeployWithMaxDataLen`, `Upgrade` and finalization (`SetAuthority`/`SetAuthorityChecked` with no new authority) with `InstructionError::InvalidAccountData` when the ELF is SBPFv0, v1 or v2. `InitializeBuffer`, `Write`, `ExtendProgram` and `Close` are unaffected. **Execution** of existing v0–v2 programs is still supported.

## What it means for you

An upgrade built with an old toolchain now fails at the final step, after you have already paid to write the buffer. The SIMD's own count shows how many programs this touches: on mainnet, 17,279 upgradeable loader-v3 programs were SBPFv0 when it was written. Each of them needs a rebuild before its next upgrade.

Test environments may not match mainnet. The SIMD notes that testing frameworks either need this feature on, or will mask the failure by bypassing deployment.

## What to do

1. Rebuild with a toolchain that emits SBPFv3, then check the ELF version before you write a buffer.
2. Run your deploy pipeline against a local validator or a test framework with this feature **enabled**, so the failure shows up in CI and not on mainnet.
3. Finalizing a program (removing its upgrade authority) is also blocked for v0–v2 ELFs.
