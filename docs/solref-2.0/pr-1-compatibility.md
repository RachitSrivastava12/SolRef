# PR #1 compatibility plan

**PR:** #1 "content(alpenglow): clarify finality latency and embed the SCL simulation" by AkashJana18.
Branch `feature/alpenglow-consensus-embed` → `main`. It has 4 commits and is open and mergeable into `main`.

**Status of this plan:** prepared, not executed. Nothing has been pushed to the PR, the PR has not been commented on,
and it has not been closed. Every step below that touches GitHub needs the owner's go-ahead.

## What the PR changes

| Area | Files | Notes |
|---|---|---|
| Content | `content/concepts/alpenglow.md`, `content/deep-dives/alpenglow.md`, `content/tracks/consensus-finality.md` | Makes clear that the ~150 ms finality target is measured after block completion, not from submission. Adds the Alpenglow white paper v1.1 as a primary source. Marks `aiAssisted: yes`. |
| Embed | `src/lib/Labs.tsx`, `src/pages/ConceptPage.tsx`, `src/pages/Labs.tsx`, `src/lib/searchIndex.ts`, `public/alpenglow-embed-poster.jpg` | An iframe of solanaconsensuslab.com on `/docs/alpenglow#lab`, a lab card on `/labs`, and a search entry. |
| Styles | `src/styles/solref.css` | About 100 lines of `.scl-*` styles. |
| Config | `.env.example` | `VITE_SCL_ORIGIN` (embed origin override). |

## Trial merge onto `solref-2.0` (read-only)

`git merge-tree solref-2.0 pr/1` (no branch or working tree touched) gives this result:

- **Merges cleanly:** all three content files, `src/lib/Labs.tsx`, `src/lib/searchIndex.ts`, `src/views/Labs.tsx` and the poster.
  Git's rename detection maps the PR's `src/pages/*.tsx` edits onto their new home in `src/views/`.
- **Conflicts:** two files.
  - `src/views/ConceptPage.tsx`: the PR edits the lab render line and the scroll effect, which the Astro port also changed.
  - `src/styles/solref.css`: both sides append at the end of the file.

## Changes the embed needs to work on 2.0

These come from how the Astro port works. They are not problems with the contributor's work.

1. **Hydration.** In 2.0, `ConceptPage` is static HTML, and labs are passed in as a hydrated island through the `lab` slot
   in `src/pages/docs/[id].astro`. The PR renders `<AlpenglowEmbed />` inside the static view, so its `onLoad` handler
   never runs and the "Loading the simulator…" overlay never clears.
   **Fix:** have `hasLab("alpenglow")` return `true`, pass `<AlpenglowEmbed client:visible />` through the existing `lab` slot,
   and render `<AlpenglowInfo />` statically (it has no state).
2. **Scroll-to-hash effect.** This is not needed in 2.0. Pages are real documents, so the browser handles `#lab` natively.
   Drop the PR's `useEffect` when resolving the `ConceptPage` conflict.
3. **Environment variable.** Astro exposes only `PUBLIC_*` variables to browser code, so `VITE_SCL_ORIGIN` would always be
   `undefined`. The embed would still fall back to the production origin, so nothing breaks, but the local-review override
   would silently do nothing. **Fix:** rename it `PUBLIC_SCL_ORIGIN` in `Labs.tsx` and `.env.example`.
4. **Light theme.** `#050505` (×2) and `rgba(0,0,0,.58)` → `var(--surface)` and `var(--overlay)`. The lab card's inline
   `rgba(0,0,0,.25)` overlay and `#04140d` text should use `var(--overlay)` and `var(--accent-ink)`.
5. **Tests.** The browser monitor records failed requests and HTTP ≥ 400 from subframes too. CI would then depend on a third-party
   site being up, and the right answer is not to add an exemption to the monitor.
   **Fix:** in Playwright, `page.route("https://www.solanaconsensuslab.com/**", …)` serves a local stub page. Add one test that
   the iframe has a `title`, loads lazily, and the overlay clears after `load`.
6. **Iframe hardening (suggestion).** Add `sandbox="allow-scripts allow-same-origin"` unless the simulator needs more, and
   `allow=""` so no device permissions are granted. Ask the contributor what the simulator needs before adding these.

## Content review

- The 150 ms figure is a **target from the white paper's evaluation**. It is not something the verification engine can
  measure. It should be a `manual` claim (`alpenglow-finality-target`) with the white paper v1.1 as its primary source,
  so it appears in the claim list with its real provenance.
- "About 12.8 seconds" for Tower-era finality (32 slots × 400 ms) should be phrased as the *historical* figure.
- What the engine did measure fits the PR's point: confirmed and finalized currently report the same slot on mainnet
  (claim `confirmed-equals-finalized`, at most 2 slots apart).
- The code sample pins `@solana/web3.js 1.x`. That is acceptable because it is pinned, but `@solana/web3.js` `latest`
  is now 3.x (see Radar `web3js-v3`). The sample should get a Kit/v3 version when examples become tested
  (`examples/` workspace).
- `aiAssisted: yes` and `reviewStatus: pending-expert-review` are correct. The PR does not claim expert review.

## Recommended order (needs owner approval at each GitHub step)

1. **Review and merge PR #1 into `main` first, as the contributor wrote it.** Its commits and authorship then stay in
   history unchanged, and production gets the clarification immediately. Production still runs the SPA, where the PR works
   as written.
2. **Then merge `main` into `solref-2.0` with a merge commit, not a rebase**, so no history is rewritten. Resolve the two
   conflicts as above, and apply fixes 1–5 in a follow-up commit on `solref-2.0` that credits the PR
   ("Port the SCL embed from #1 to the Astro island model").
3. **Alternative if the owner prefers to wait:** leave PR #1 open until `solref-2.0` lands, then offer the contributor the
   file mapping (`src/pages/X.tsx` → `src/views/X.tsx`; the lab goes through the `lab` slot) or do the port and add them as
   co-author. Either way, any comment on the PR is posted by the owner.
