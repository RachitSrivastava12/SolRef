---
id: double-disinflation
title: "Proposed: doubling SOL's disinflation rate"
summary: SIMD-0550 would change the yearly disinflation rate from 15% to 30%. Its gate is declared in Agave but not active.
kind: protocol
category: economics
impact: medium
breaking: false
audience: [validators, stakers]
features: [double_disinflation_rate]
simds: ["0550"]
claims: [double-disinflation-not-live]
pages: [/docs/validator-economics]
sources:
  - { label: "SIMD-0550 — Double disinflation", url: "https://github.com/solana-foundation/solana-improvement-documents/blob/main/proposals/0550-double-disinflation.md" }
reviewStatus: unreviewed
updated: 2026-12-22
---

## What changed

SIMD-0550 proposes increasing the disinflation rate (the yearly taper on inflation) from 15% to 30%. Per the SIMD, issuance does not jump at activation. The new taper applies from the activation epoch onward, it is anchored at the rate in effect at that moment, and it depends on SIMD-0607's integer inflation schedule activating first. Agave declares the `double_disinflation_rate` gate; it is not active.

## What it means for you

If it activates, staking yields fall faster over time. Nothing is applied retroactively, so rewards for the epoch in which the gate fires are computed on the old schedule.

## What to do

If you model staking yield or validator revenue, parameterize the taper. This entry updates when the gate activates.
