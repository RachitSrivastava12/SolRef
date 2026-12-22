# Incident report: browser profiles committed to the public repository

Prepared 2026-12-22. No sensitive file contents were printed or copied during this assessment.
Database files were opened in a temporary directory only to count rows and check whether a Google
account was signed in, then deleted.

## Summary

| | |
|---|---|
| Severity | **Low** (assessed). No credentials, saved passwords, payment data, autofill or signed-in account found |
| Exposure | Public GitHub repository `RachitSrivastava12/SolRef`, `main` history since 2026-06-02 |
| Status | Files removed from the tree in `99ecc00` (2026-09-24). **They remain in history.** New commits are now blocked by hygiene and secret-scanning CI |
| Action required from you | Checklist below. History rewrite is optional and needs your explicit approval |

## Affected commits and paths

| Commit | Date | Message | Added |
|---|---|---|---|
| `a4c9608` | 2026-06-02 | interactive-stuff | `.codex-screens/chrome-profile/` (502 files), screenshots |
| `4941ebe` | 2026-06-02 | stuff | `.codex-screens/header-flow.png` |
| `a4f496c` | 2026-06-06 | ui revamped | `.codex-chrome-cdp-muted/` (about 640 files), `.codex-chrome-muted/` (620), `.codex-chrome-muted-surfaces/` (293), `.codex-screenshots/` (about 8,400 files: 21 headless profiles + PNGs) |
| `99ecc00` | 2026-09-24 | only refrences | Deleted all of the above from the tree |

In total, about 10,470 artifact files sit in history. They account for most of the repository's 281 MiB size.

## What categories of data could have been exposed

Each profile contained the standard Chrome data stores. I checked every historical version (177 blobs)
of the sensitive databases:

| Store | What it can hold | Found |
|---|---|---|
| `Login Data`, `Login Data For Account` | Saved usernames and passwords | **0 logins in every version** |
| `Web Data`, `Account Web Data` | Autofill, addresses, payment cards | **0 rows** in autofill, addresses, credit_cards |
| `Local State` | Signed-in Google profile | **No signed-in account in any version** |
| `Cookies` | Session cookies | 0 cookies in 24 versions; **1 cookie for `.google.com`** in 3 versions of `.codex-screenshots` profiles (an unsigned profile, so most likely an anonymous preference cookie; value not inspected) |
| `History` | Visited URLs | Only `http://127.0.0.1` (the local dev server) |
| `Preferences`, `Secure Preferences` | Settings + per-install integrity MACs | Present. gitleaks flags 288 "generic-api-key" matches here. These are Chrome's internal HMACs, not credentials |
| `Local Storage`, `Session Storage`, `Sessions`, `Storage` | Site storage, open tabs | Present, small (≤ 98 KB). Not opened. Created by visits to the local dev server |

**Assessment.** The profiles were disposable headless automation profiles used against
`127.0.0.1`. No credential or personal-data store contained data. Residual risks are low:
(1) one anonymous Google cookie, (2) local-storage contents of the SolRef dev site, and
(3) repository size and noise.

## Remediation checklist for you

- [ ] **Confirm** that no real browser profile was ever pointed at these directories. The data says
      no, but you know how the agent was launched.
- [ ] If you ever signed in to Google or any site inside an automated Chrome session around 2026-06-02 to
      2026-06-06, sign out of other sessions in that account (Google Account → Security → Your
      devices). This is optional given the findings.
- [ ] **Revoke the API key in your local `.env.local`** (OpenRouter, judging by `.env.example`) if you no
      longer use it. It is *not* committed, but the endpoints that used it were deleted in September,
      so the key has no purpose.
- [ ] Decide on history cleanup (below). Recommendation: **optional, low urgency**. Do it if you
      want the 281 MiB clone size back, ideally together with merging or closing PR #1.
- [x] Ignore rules added (`.gitignore`, automation and browser-profile patterns).
- [x] Hygiene gate added (`scripts/check-repo-hygiene.mjs`, run in CI on every PR and push).
- [x] Secret scanning added (`.github/workflows/repo-hygiene.yml`, gitleaks 8.30.1, redacted output;
      PRs scan their own commits, weekly full-history scan).
- [x] Historical artifact paths allowlisted in `.gitleaks.toml` with a documented reason, so the
      weekly scan stays meaningful. Remove the exception if history is rewritten.
- [ ] Optional: enable **GitHub secret scanning and push protection** (Settings → Code security).
      This is free for public repos and catches provider-specific tokens at push time.

## History cleanup plan (NOT executed — requires your explicit approval)

### Implications
- Every commit SHA from `a4c9608` onward changes. Commit links shared publicly will stop resolving.
- **PR #1 (AkashJana18)** is based on the old history. Merge or close it first, or the contributor
  must rebase.
- The remote `version-2` branch has unrelated history and is unaffected unless it contains the paths (it
  does not).
- Anyone with a clone (you, any collaborator, Vercel's build cache) must re-clone or hard-reset.
- GitHub keeps unreachable objects for a while, and caches pull-request refs (`refs/pull/*`)
  indefinitely. A complete purge needs GitHub Support to run garbage collection.
- **Forks keep the old history.** There is one public fork today, `AkashJana18/SolRef`. A rewrite cannot remove the artifacts from it. Only the fork owner (or GitHub Support, on request) can do that.

### Steps
1. **Freeze:** announce it, then merge or close PR #1. Pause pushes.
2. **Back up:** `git clone --mirror https://github.com/RachitSrivastava12/SolRef.git solref-backup.git`
   and keep it offline (it contains the artifacts, so do not push it anywhere).
3. **Rewrite in a fresh mirror clone:**
   ```bash
   pip install git-filter-repo
   git clone --mirror https://github.com/RachitSrivastava12/SolRef.git solref-clean.git
   cd solref-clean.git
   git filter-repo --invert-paths \
     --path-glob '.codex*' --path .codex-screens --path .codex-screenshots \
     --path .codex-chrome-muted --path .codex-chrome-cdp-muted --path .codex-chrome-muted-surfaces
   ```
4. **Verify before pushing:**
   - `git log --all --name-only | grep -c '^\.codex'` → `0`
   - `gitleaks git --redact .` → no leaks (with the `.gitleaks.toml` exception removed)
   - `git count-objects -vH` shows the reduced size
   - The tree of the new `main` HEAD is byte-identical to the old one:
     `git rev-parse HEAD^{tree}` matches the tree hash recorded before the rewrite
5. **Push (destructive):** `git push --force --mirror` (or per-branch `--force-with-lease`).
6. **After:** ask GitHub Support to purge cached views and run GC, delete the local `refs/agents/*`
   and `refs/codex/*` checkpoint refs (local only, they also pin the old objects), and re-clone
   everywhere. Remove the `.gitleaks.toml` exception.

Estimated time: 30 minutes plus GitHub Support turnaround.
