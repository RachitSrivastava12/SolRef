# SolRef verification engine

The engine checks **claims**: specific, falsifiable statements SolRef pages make. It checks them against
primary sources on a schedule and reports what it observed. It never edits articles, never publishes and
never marks anything as expert-reviewed.

```
verification/
  claims/*.yaml        authored claims (human-written, human-reviewed)
  sources.yaml         packages and releases to watch
  snapshot/            machine-collected observations (committed, reviewed through PRs)
    feature-gates.json   gate state on mainnet-beta, devnet and testnet, pinned to an Agave commit
    packages.json        npm, crates.io and GitHub release versions
    simds.json           SIMD front matter (reference only, see below)
    claims.json          every claim evaluated against the snapshot (read by the site at build time)
  REPORT.md            human-readable result of the last collection run
scripts/verify/        the engine (Node, no dependencies beyond `yaml`)
```

## Methods

| Method | Source of truth | What it can establish |
|---|---|---|
| Feature gate | The gate's on-chain feature account, read with `getMultipleAccounts` on each cluster. Gate names and addresses come from `anza-xyz/agave` `feature-set/src/lib.rs` at a recorded commit | Whether a protocol change is active on a cluster, and the slot and epoch the **gate** activated |
| Package / release | npm registry, crates.io API, GitHub releases (highest stable version; RC/beta tags excluded) | The current version line of an SDK or client |
| SIMD | The proposal file's front matter | The proposal's *document* status only |
| Manual | None. These claims need a person | Recorded so the page can show that it has not been machine-checked |

Things the engine deliberately does **not** infer:

- **Deployment status from SIMD status.** SIMD front matter lags reality. SIMD-0326 (Alpenglow) still reads
  `Review` and SIMD-0500 reads `Idea`, but both features are live on mainnet.
- **When the behaviour started from when the gate activated.** Some changes take effect an epoch or a number of slots
  after the gate. Pages that need the effective time state it separately, with a source.
- **A pending activation from a funded gate address.** Gate addresses are often pre-funded. An account owned by the
  System program is *not* a feature account. Only an account owned by `Feature111…` counts.

## Outcomes

| Outcome | Meaning |
|---|---|
| `verified` | The check ran against the primary source and agreed, at the timestamp shown |
| `conflict` | The check ran and disagreed. CI fails (`npm run verify:claims`) until a person updates the claim or the page |
| `unavailable` | The source could not be read (rate limit, outage). The previous observation is kept and marked stale. Stale data is never reported as verified |
| `manual` | Not machine-checkable |

## Machine verification is not expert review

`review.status` in a claim file is the only place review is recorded, and it is set only by a person.
`expert-reviewed` requires a named reviewer and a date, and the schema rejects it otherwise. A claim can be
`verified` and `unreviewed` at the same time, and most claims are. The site shows the two separately.

## Running it

```bash
npm run verify:sources   # collect from all sources, evaluate, write snapshot + REPORT.md (network)
npm run verify:claims    # validate claims and evaluate them against the committed snapshot (offline, CI)
```

RPC endpoints default to the public cluster endpoints. Override them with `SOLREF_RPC_MAINNET`, `SOLREF_RPC_DEVNET`
and `SOLREF_RPC_TESTNET`. Requests retry with backoff and honour `Retry-After`.

## Schedule

`.github/workflows/verification.yml` runs daily and on demand. When the run finds a **semantic** change (a gate
changed state, a new gate appeared in Agave, a version moved, a SIMD's front matter changed), it pushes the
snapshot to the `verification/auto` branch and opens or updates one PR whose body is `REPORT.md`. Timestamp-only
changes produce no PR. Nothing merges automatically.

Two repository facts to know:

- Scheduled workflows only run from the default branch, so the schedule starts once this is merged to `main`.
- For the workflow to open PRs, *Settings → Actions → General → "Allow GitHub Actions to create and approve pull
  requests"* must be on. PRs opened with the built-in token do not trigger other workflows, so run CI on the PR
  manually, or re-push it as a maintainer.

## Writing a claim

```yaml
- id: tx-v1-live-mainnet                     # kebab-case, stable
  statement: "Transaction v1 is enabled on mainnet-beta; its gate activated in epoch 1035."
  check: { type: feature-gate, feature: enable_tx_v1, cluster: mainnet-beta, expect: active, epoch: 1035 }
  simd: "0385"
  sources:                                   # at least one non-secondary source for machine-checked claims
    - { url: "https://github.com/anza-xyz/agave/blob/master/feature-set/src/lib.rs", kind: implementation }
    - { url: "https://github.com/solana-foundation/solana-improvement-documents/blob/main/proposals/0385-transaction-v1.md", kind: specification }
  pages: [/docs/versioned-tx]                # pages whose text depends on this claim
  review: { status: unreviewed, reviewer: null, reviewedAt: null }
```
