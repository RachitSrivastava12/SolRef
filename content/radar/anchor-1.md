---
id: anchor-1
title: Anchor 1.x is the stable line, with a renamed TypeScript package
summary: Anchor 1.0 moved the TS client to @anchor-lang/core, targets Solana 3.x, uses Surfpool for anchor test, and rejects duplicate mutable accounts by default.
kind: release
category: sdk
impact: high
breaking: true
audience: [programs, apps]
since: { registry: crates, name: anchor-lang, version: "1.0.0" }
packages: ["crates:anchor-lang", "npm:@anchor-lang/core", "npm:@coral-xyz/anchor"]
features: []
simds: []
claims: [anchor-crate-is-1x, anchor-ts-client-is-anchor-lang-core, coral-anchor-package-is-legacy]
pages: [/docs/pda, /docs/instructions-cpis, /docs/accounts-model]
sources:
  - { label: "Anchor 1.0.0 release notes", url: "https://github.com/otter-sec/anchor/blob/7b108db7987afedd1e72edd783d7fc00416e213f/docs/content/docs/updates/release-notes/1-0-0.mdx" }
  - { label: "Anchor CHANGELOG", url: "https://github.com/otter-sec/anchor/blob/master/CHANGELOG.md" }
reviewStatus: unreviewed
updated: 2026-12-22
---

## What changed

Anchor 1.0's release notes list these breaking changes:

- **TypeScript package renamed** from `@coral-xyz/anchor` to `@anchor-lang/core`. IDL types now import from the package root. The old name stays on the 0.x line.
- **Targets Solana 3.x** toolchains. The `anchor` CLI no longer needs the `solana` binary on `PATH`.
- **`anchor test` and `anchor localnet` use Surfpool** by default. `--validator legacy` keeps `solana-test-validator`.
- **Duplicate mutable accounts are rejected by default.** Opt in per account with the `dup` constraint.
- **On-chain IDL moved to the Program Metadata Program.** To migrate a deployed program, first close existing IDL accounts using the 0.32.1 CLI.
- **`CpiContext::new` takes a program ID**, not the program's `AccountInfo`.
- Only one `#[error_code]` block per program. The `interface-instructions` feature is removed.
- `anchor init` defaults to a **LiteSVM** test template.

## What it means for you

Installing `@coral-xyz/anchor` does not give you Anchor 1.x. Programs that intentionally pass the same mutable account twice fail at runtime after upgrading unless you mark those accounts `dup`. That is a behaviour change worth a test, not just a compile fix.

## What to do

1. Switch TS imports to `@anchor-lang/core`, and pin the crate and the package to the same 1.x minor.
2. Search your account structs for intentional duplicate `mut` accounts, and add `dup` deliberately where you need it.
3. Plan the IDL migration before your first 1.x deploy of an existing program.
4. Keep a 0.x branch if you still need older toolchains. SolRef labels each example with the Anchor version it targets.
