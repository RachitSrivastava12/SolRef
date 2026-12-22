// Package-registry, release and SIMD collectors. Each returns observations
// keyed by source, plus per-source errors; one failing source never aborts a run.
import { getJson, getText, githubHeaders } from "./http.mjs";

export async function npmLatest(name, versions = []) {
  const res = await getJson(`https://registry.npmjs.org/${name.replace("/", "%2F")}`);
  if (!res.ok) return { ok: false, error: res.error };
  const latest = res.data["dist-tags"]?.latest;
  if (!latest) return { ok: false, error: "no latest dist-tag" };
  const releases = Object.fromEntries(versions.map((v) => [v, res.data.time?.[v] ?? null]));
  return { ok: true, value: { version: latest, published: res.data.time?.[latest] ?? null, releases, url: `https://www.npmjs.com/package/${name}` } };
}

export async function crateLatest(name, versions = []) {
  const res = await getJson(`https://crates.io/api/v1/crates/${name}`);
  if (!res.ok) return { ok: false, error: res.error };
  const c = res.data.crate;
  const version = c?.max_stable_version ?? c?.newest_version;
  const at = (num) => res.data.versions?.find((x) => x.num === num)?.created_at ?? null;
  const releases = Object.fromEntries(versions.map((v) => [v, at(v)]));
  return { ok: true, value: { version, published: at(version), releases, prerelease: c?.newest_version !== version ? c?.newest_version : null, url: `https://crates.io/crates/${name}` } };
}

/** Compare dotted version strings ("v4.5.1" vs "4.10.0"). Pure; unit-tested. */
export function compareVersions(a, b) {
  const core = (v) => String(v).replace(/^[^\d]*/, "").split(/[-+]/)[0].split(".").map((x) => parseInt(x, 10) || 0);
  const pa = core(a), pb = core(b);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) if ((pa[i] ?? 0) !== (pb[i] ?? 0)) return (pa[i] ?? 0) - (pb[i] ?? 0);
  return 0;
}

export async function githubLatestRelease(repo) {
  const res = await getJson(`https://api.github.com/repos/${repo}/releases?per_page=30`, { headers: githubHeaders() });
  if (!res.ok) return { ok: false, error: res.error };
  // Highest version among stable releases: repos backport to older lines, so "most recent" ≠ "latest".
  const isPre = (r) => r.draft || r.prerelease || /-(rc|beta|alpha|pre|dev)/i.test(r.tag_name);
  const stable = res.data.filter((r) => !isPre(r)).sort((x, y) => compareVersions(y.tag_name, x.tag_name))[0];
  if (!stable) return { ok: false, error: "no stable release" };
  return { ok: true, value: { version: stable.tag_name, published: stable.published_at, url: stable.html_url } };
}

const SIMD_REPO = "solana-foundation/solana-improvement-documents";

/** Parse SIMD front matter. Pure; unit-tested. */
export function parseSimdFrontMatter(md) {
  const fm = md.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!fm) return null;
  const field = (k) => fm[1].match(new RegExp(`^${k}:\\s*(.+)$`, "mi"))?.[1].trim().replace(/^['"]|['"]$/g, "") ?? null;
  return { simd: field("simd")?.padStart(4, "0") ?? null, title: field("title"), status: field("status"), created: field("created"), type: field("type"), category: field("category") };
}

export async function fetchSimds(numbers) {
  if (!numbers.length) return { ok: true, value: {} , errors: {} };
  const list = await getJson(`https://api.github.com/repos/${SIMD_REPO}/contents/proposals`, { headers: githubHeaders() });
  if (!list.ok) return { ok: false, error: `SIMD listing: ${list.error}` };
  const byNumber = new Map(list.data.filter((f) => /^\d{4}-.*\.md$/.test(f.name)).map((f) => [f.name.slice(0, 4), f.name]));
  const value = {}, errors = {};
  for (const n of numbers) {
    const file = byNumber.get(n);
    if (!file) { errors[n] = "not found in proposals/ (may be an open PR)"; continue; }
    const raw = await getText(`https://raw.githubusercontent.com/${SIMD_REPO}/main/proposals/${file}`);
    if (!raw.ok) { errors[n] = raw.error; continue; }
    const fm = parseSimdFrontMatter(raw.data);
    value[n] = { ...fm, simd: n, url: `https://github.com/${SIMD_REPO}/blob/main/proposals/${file}` };
  }
  return { ok: true, value, errors };
}
