# 10. Assumptions, uncertainties and research limitations

## Research limitations

1. **solana.com could not be fetched.** Every request, through the fetch tool and through plain `curl`,
   returned HTTP 429. Facts attributed to solana.com pages (marked T1\* in the research report) come
   from search-engine extracts of those pages. Re-read them in a browser before publishing. The
   highest-impact facts were checked independently at T0 (on-chain feature accounts, SIMD repo,
   registries).
2. **One research pass, about 25 searches.** Breadth was prioritized over depth. Topics explicitly not
   researched are listed in research §2.10.
3. **Secondary sources disagreed often.** Activation dates, finality measurements, Firedancer
   stake share and BAM coverage all varied by source. Where chain state could settle a question, I
   used it. Where it could not (stake share, measured finality), the report says so and gives no
   single number.
4. **Firedancer feature IDs were not checked.** Feature status came from Agave's feature list. A
   feature defined only in Firedancer would be missed.
5. **SIMD-0433 activation** (program resize) is reported live by one outlet. Its gate was not checked.
6. **Model knowledge cutoff.** My training data ends before most of the 2026 events here. Every 2026
   fact in these documents comes from this session's tool results, not memory.
7. **Not opened:** the committed browser-profile files (deliberately), Agave source for PoH's current role,
   Firedancer docs, audit reports, Agave GHSA advisories.
8. **No Lighthouse or real-user metrics** were collected. Performance claims in the audit are limited to
   bundle sizes and the observed server response.

## Assumptions

1. The goal is an **independent** reference. It must not present itself as official, and it must not
   use Solana Foundation branding beyond nominative use. The current favicon and the "Solana coin" assets
   in `public/` should be checked against the Foundation's brand guidelines.
2. Hosting stays on Vercel, and the domain is `solref.fun` (the sitemap uses `www.solref.fun`; canonical
   host to be confirmed).
3. Content stays GPL-3.0-only. Application code licence is unspecified in the repo. **Decide this
   before accepting outside contributions.**
4. You (and possibly collaborators) can recruit at least one named expert reviewer. Without one, the
   `expert-reviewed` status stays empty and the trust model stays theoretical.
5. You accept a 2–3 week platform phase with no new content.
6. Budget for paid infrastructure is minimal: a free or low tier for any RPC proxy, and no LLM spend until
   Phase 7.
7. React stays the component language (Astro islands keep it).

## Open questions for you

1. **Git history:** were any real accounts ever signed in to the automation Chrome profiles? Do you
   want history rewritten (destructive, force-push) or left as is?
2. Approve **Astro** as the platform (doc 7.1), or prefer the smaller-diff prerender option?
3. Are there named reviewers available? Who?
4. Is "be a dot sol" brand language you want to keep anywhere?
5. Application code licence: MIT, Apache-2.0, or GPL to match the content?
6. Is the AI assistant a requirement from a grant or partner, or optional? The roadmap gates it.

## Uncertain claims currently on the site (to resolve in Phase 3)

- The Validator Admission Ticket amount (0.8 SOL per epoch) was not re-verified.
- Firedancer and Frankendancer support for Alpenglow after activation.
- The wording on multiple banks per slot in `alpenglow` and `blocks-slots`, given that fast leader handover is
  only queued.
- `confirmed` commitment "planned for removal": a reported plan, not a scheduled change.
- Devnet status of confidential transfers.
