# 5. Product differentiation

## The landscape (as I understand it; see limitations doc)

| Resource | Strength | Weakness SolRef can exploit |
|---|---|---|
| **solana.com/docs** (Foundation) | Authoritative, broad, maintained, now has upgrade tracker + weekly changelog | Written for onboarding; internals are shallow; upgrade pages are announcements, not engineering explanations; no cross-linking of "this change affects these concepts" |
| **Anza docs / Agave repo** | Ground truth for validator behaviour | Operator-oriented; code is the docs for internals |
| **Firedancer docs** | Excellent architecture writing for its client | Client-specific |
| **Helius blog** | Best long-form ecosystem writing | Vendor blog; articles age without status updates; no structured reference |
| **Anchor / Kit / Pinocchio docs** | API reference | Per-tool; no "which one and how to migrate" view |
| **Blueshift, Rareskills, Turbin3, Ackee School** | Courses and challenges | Course format; not a reference you return to in 10 seconds |
| **Solana StackExchange** | Real error answers | Unstructured, many answers outdated |
| **Security firms (OtterSec, Neodyme, Sec3, Zellic blogs)** | Real vulnerability knowledge | Scattered across posts |
| **Aggregators / news sites** | Fast | Frequently wrong about activation status (this research found several conflicting dates) |

## Where SolRef can be the best in the ecosystem

1. **Verified status as the product.** Every time-sensitive claim is tied to a machine-checkable
   source (feature account, SIMD file, crate version) and shows when it was last verified. During
   this research, secondary sources disagreed with one another on *every* major 2026 upgrade. A reference
   that settles those disagreements from chain state is useful by itself.
2. **Change → impact mapping.** A Radar entry links to every SolRef page it changes, and every page
   shows "what changed recently". solana.com's tracker describes what changed but does not show the
   effect on concepts.
3. **Internals at engineering depth, explained once and kept current.** The existing deep dives
   (Alpenglow, PoH, AccountsDB, banking stage) already go deeper than the official docs. SolRef can be the
   maintained internals book.
4. **Migration and decision guides across tools.** "Kit vs web3.js v3 vs gill", "LiteSVM vs Mollusk
   vs Surfpool", "Anchor 0.32 → 1.x + SBPFv3". No vendor has an incentive to write a neutral one.
5. **Security catalogue with paired code in two frameworks.** Anchor 1.x constraints *and* Pinocchio
   checks, with runnable LiteSVM exploit tests.
6. **Agent-ready.** Clean per-page Markdown, `llms.txt`, and a read-only MCP server with
   `get_page`, `search`, and `feature_status`. Coding agents get the same verified status data.

## Where SolRef should not compete

- **Beginner tutorials and courses.** The Foundation, Blueshift and Turbin3 already do this. Link to them
  from learning paths.
- **API reference.** Link to docs.rs and the Kit and Anchor sites. Do not mirror them.
- **News.** The Radar covers only things with a verifiable artifact (SIMD, feature gate, release,
  advisory). No market news, no funding rounds.
- **Breadth of DeFi primitives at launch.** Three excellent protocol guides are worth more than
  fourteen thin ones.

## Assumptions I am challenging from the brief

| Brief asks for | Recommendation | Why |
|---|---|---|
| AI assistant | **Defer to after launch** (Phase 7, conditional) | It was built and removed in Sept 2026. Its value depends on a verified corpus, which does not yet exist (0 reviewed pages). Ship the MCP server and `llms.txt` first: they have near-zero running cost and let users' own agents do the work |
| 11 interactive tools | **Ship 5** (doc 9) | The ownership and CPI "visualizers" are better as diagrams inside concept pages. The lifecycle visualizer already exists as a page |
| Protocol guides for 14 DeFi areas | **3 in P2, rest deferred** | These need domain experts, and thin versions undermine trust |
| Full quantum section | **One research page + one concept page** | Proportional to the risk. The Foundation itself says no change is needed now |
| Developer bookmarks | **Skip** | Browser bookmarks plus deep links cover it. Accounts would add auth and privacy surface for no real gain |
| "Thousands of articles" risk | Hard cap: no page ships without a primary source per key fact and a reviewer | This is already the policy in `CONTRIBUTING.md`. Enforce it in CI |
| Dec 2026 research "complete" | Not possible in one pass | See doc 10 |
