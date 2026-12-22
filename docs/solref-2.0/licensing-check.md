# Licensing check (for the proposed MIT application licence)

Checked 2026-12-22. This is not legal advice. It records facts for your decision.

## Current state

| Item | Licence today |
|---|---|
| `content/**` (prose + code examples) | **GPL-3.0-only**, declared in `content/LICENSE` and every frontmatter. **Kept as-is**, per your decision |
| Application code (`src/`, `scripts/`, config) | **No licence declared.** There is no root `LICENSE`, and `package.json` has no `license` field and `"private": true`. By default, all rights are reserved by the author |
| Dependencies | Predominantly MIT/ISC/Apache-2.0 (npm). Compatible with MIT for the app |
| Fonts | Geist and JetBrains Mono (both SIL OFL 1.1), loaded from Google Fonts |
| `public/solana-coin*.png`, favicon | Appear to be Solana brand marks. Governed by the Solana Foundation brand guidelines, **not** by any code licence. Keep them out of the MIT grant |

## Contributor rights

- `main` history: **all commits authored by you** (two author emails, same person). No external code
  has been merged, so you can license the application code as MIT unilaterally.
- **Open PR #1 by AkashJana18** touches application code (`src/lib/Labs.tsx`, `ConceptPage.tsx`,
  `Labs.tsx`, `searchIndex.ts`, `solref.css`) and content. If it merges *before* a licence is
  declared, you would need the contributor's agreement to license their code as MIT. **Recommendation:**
  add the MIT `LICENSE` first (or ask them to confirm in the PR, "I agree to license my contribution
  under MIT (code) and GPL-3.0-only (content)").
- The remote `version-2` branch (Feb 2026, unrelated history) is also authored by you.

## Grant obligations

`content/CONTRIBUTING.md` says "SolRef's grant scope is reference content". It also aims for
content to be upstreamable to the Solana docs repo, which is why the content is GPL-3.0-only. **I don't
have the grant agreement.** Before adding MIT, check whether the grant:
1. requires a specific licence for funded deliverables (common: MIT/Apache-2.0 for code,
   CC-BY or the upstream licence for docs), or
2. assigns or licenses IP to the grantor.

If the grant covers only reference content, MIT for the app does not conflict with it.

## Recommendation

- Add a root `LICENSE` (MIT, application code) with a header that excludes `content/` (GPL-3.0-only)
  and brand assets. Add `"license": "MIT"` to `package.json`. Add an SPDX note in the README.
- Add a short "Licensing" section to `CONTRIBUTING.md` that states the dual arrangement and
  inbound=outbound terms.
- **Not applied yet.** This is pending your confirmation of the grant terms (one consequential
  decision).
