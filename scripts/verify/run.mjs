#!/usr/bin/env node
// SolRef verification engine — one run.
//
//   node scripts/verify/run.mjs            collect from primary sources, evaluate claims, write snapshot + report
//   node scripts/verify/run.mjs --offline  re-evaluate claims against the committed snapshot (no network; used in CI/build)
//   --strict                               exit 1 if any claim conflicts with observed state
//
// Machine verification only. It never edits content, never marks anything
// expert-reviewed, and never publishes: the scheduled workflow opens a PR with
// the snapshot diff and REPORT.md for a human to review.
import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parse as parseYaml } from "yaml";
import { fetchFeatureSet, readGates, sampleCommitmentGap, CLUSTERS } from "./feature-gates.mjs";
import { npmLatest, crateLatest, githubLatestRelease, fetchSimds } from "./registries.mjs";
import { evaluateClaim, validateClaim } from "./evaluate.mjs";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const VDIR = join(ROOT, "verification");
const SNAP = join(VDIR, "snapshot");
const args = new Set(process.argv.slice(2));
const OFFLINE = args.has("--offline");
const now = new Date().toISOString();

const readJson = (f, fallback) => (existsSync(f) ? JSON.parse(readFileSync(f, "utf8")) : fallback);
const writeJson = (f, v) => writeFileSync(f, `${JSON.stringify(v, null, 2)}\n`);

export function loadClaims() {
  const dir = join(VDIR, "claims");
  return readdirSync(dir).filter((f) => f.endsWith(".yaml")).sort().flatMap((f) => {
    const doc = parseYaml(readFileSync(join(dir, f), "utf8"));
    return (doc.claims ?? []).map((c) => ({ ...c, file: `verification/claims/${f}` }));
  });
}

function loadRadarRefs() {
  const dir = join(ROOT, "content", "radar");
  if (!existsSync(dir)) return { features: [], simds: [], since: [] };
  const features = new Set(), simds = new Set(), since = [];
  for (const f of readdirSync(dir).filter((x) => x.endsWith(".md"))) {
    const fm = readFileSync(join(dir, f), "utf8").match(/^---\r?\n([\s\S]*?)\r?\n---/);
    if (!fm) continue;
    const meta = parseYaml(fm[1]);
    (meta.features ?? []).forEach((x) => features.add(x));
    (meta.simds ?? []).forEach((x) => simds.add(String(x).padStart(4, "0")));
    if (meta.since) since.push(meta.since);
  }
  return { features: [...features], simds: [...simds], since };
}

/** Keep the previous good value when a source fails, marked stale. */
function merge(prev, key, result, map = (v) => v) {
  if (result.ok) return { ...map(result.value ?? result), checkedAt: now, stale: false };
  const old = prev?.[key];
  return old ? { ...old, stale: true, lastError: result.error, lastAttempt: now } : { unavailable: true, lastError: result.error, lastAttempt: now };
}

async function collect(claims) {
  const prevGates = readJson(join(SNAP, "feature-gates.json"), { features: {} });
  const prevPkgs = readJson(join(SNAP, "packages.json"), { npm: {}, crates: {}, releases: {} });
  const prevSimds = readJson(join(SNAP, "simds.json"), { simds: {} });
  const sources = parseYaml(readFileSync(join(VDIR, "sources.yaml"), "utf8"));
  const radar = loadRadarRefs();
  const errors = [];

  // ── feature gates ─────────────────────────────────────────────
  const tracked = new Set([...radar.features, ...claims.filter((c) => c.check?.type === "feature-gate").map((c) => c.check.feature)]);
  const fs = await fetchFeatureSet();
  let gates = prevGates;
  if (!fs.ok) {
    errors.push(`feature set: ${fs.error}`);
    gates = { ...prevGates, stale: true, lastError: fs.error, lastAttempt: now };
  } else {
    const byName = new Map(fs.features.map((f) => [f.name, f]));
    for (const name of tracked) if (!byName.has(name)) errors.push(`tracked feature "${name}" is not in Agave's feature set at ${fs.sha.slice(0, 10)}`);
    const trackedFeatures = [...tracked].map((n) => byName.get(n)).filter(Boolean);
    const clusters = {};
    for (const cluster of Object.keys(CLUSTERS)) {
      const previous = Object.fromEntries(Object.values(prevGates.features ?? {}).map((f) => [f.id, f.clusters?.[cluster] ?? {}]));
      const r = await readGates(cluster, trackedFeatures.map((f) => f.id), previous);
      if (!r.ok) errors.push(`${cluster}: ${r.error}`);
      clusters[cluster] = r;
    }
    const features = {};
    for (const f of trackedFeatures.sort((a, b) => a.name.localeCompare(b.name))) {
      const prev = prevGates.features?.[f.name];
      const entry = { id: f.id, description: f.description, simd: f.simd, clusters: {} };
      for (const [cluster, r] of Object.entries(clusters)) {
        entry.clusters[cluster] = r.ok ? { ...r.states[f.id], checkedAt: now, observedAtSlot: r.slot } : { ...(prev?.clusters?.[cluster] ?? { unavailable: true }), stale: true, lastError: r.error };
      }
      features[f.name] = entry;
    }
    const known = new Set(prevGates.allFeatures ?? []);
    const newGates = known.size ? fs.features.filter((f) => !known.has(f.name)).map((f) => ({ name: f.name, id: f.id, description: f.description })) : [];
    gates = {
      source: { repo: "anza-xyz/agave", commit: fs.sha, url: fs.url, checkedAt: now },
      clusters: Object.fromEntries(Object.entries(clusters).map(([c, r]) => [c, r.ok ? { slot: r.slot, epoch: r.epoch, checkedAt: now } : { ...(prevGates.clusters?.[c] ?? {}), stale: true, lastError: r.error }])),
      features,
      newGatesSinceLastRun: newGates,
      allFeatures: fs.features.map((f) => f.name).sort(),
    };
  }

  // ── RPC behaviour (measured, not quoted) ──────────────────────
  const gapClusters = [...new Set(claims.filter((c) => c.check?.type === "commitment-gap").map((c) => c.check.cluster ?? "mainnet-beta"))];
  gates.commitmentGap = {};
  for (const cluster of gapClusters) {
    const r = await sampleCommitmentGap(cluster);
    if (!r.ok) errors.push(`commitment gap ${cluster}: ${r.error}`);
    gates.commitmentGap[cluster] = merge(prevGates.commitmentGap, cluster, r);
  }

  // ── packages and releases ─────────────────────────────────────
  const pkgs = { npm: {}, crates: {}, releases: {} };
  const wanted = (registry, name) => radar.since.filter((x) => x.registry === registry && x.name === name).map((x) => x.version);
  for (const n of sources.npm ?? []) { const r = await npmLatest(n, wanted("npm", n)); if (!r.ok) errors.push(`npm ${n}: ${r.error}`); pkgs.npm[n] = merge(prevPkgs.npm, n, r); }
  for (const n of sources.crates ?? []) { const r = await crateLatest(n, wanted("crates", n)); if (!r.ok) errors.push(`crate ${n}: ${r.error}`); pkgs.crates[n] = merge(prevPkgs.crates, n, r); }
  for (const n of sources.releases ?? []) { const r = await githubLatestRelease(n); if (!r.ok) errors.push(`release ${n}: ${r.error}`); pkgs.releases[n] = merge(prevPkgs.releases, n, r); }

  // ── SIMDs (recorded, never used as deployment status) ─────────
  const simdNumbers = [...new Set([...radar.simds, ...claims.map((c) => c.simd).filter(Boolean).map((s) => String(s).padStart(4, "0")), ...Object.values(gates.features ?? {}).map((f) => f.simd).filter(Boolean)])].sort();
  const sr = await fetchSimds(simdNumbers);
  const simds = { note: "SIMD front-matter status is recorded for reference only; it often lags deployment (e.g. live features still marked Review/Idea).", simds: {} };
  if (!sr.ok) errors.push(`SIMDs: ${sr.error}`);
  for (const n of simdNumbers) {
    if (sr.ok && sr.value[n]) simds.simds[n] = { ...sr.value[n], checkedAt: now, stale: false };
    else { const err = sr.ok ? sr.errors[n] : sr.error; if (sr.ok) errors.push(`SIMD-${n}: ${err}`); simds.simds[n] = prevSimds.simds?.[n] ? { ...prevSimds.simds[n], stale: true, lastError: err } : { simd: n, unavailable: true, lastError: err }; }
  }

  return { gates, pkgs, simds, errors };
}

/** Semantic diff between snapshots, ignoring timestamps. */
function semanticChanges(prev, next) {
  const changes = [];
  for (const [name, f] of Object.entries(next.gates.features ?? {})) {
    for (const [cluster, s] of Object.entries(f.clusters)) {
      const before = prev.gates.features?.[name]?.clusters?.[cluster];
      if (s.stale || s.unavailable) continue;
      if (!before) changes.push(`gate ${name} on ${cluster}: now tracked (${s.state}${s.activatedEpoch != null ? `, epoch ${s.activatedEpoch}` : ""})`);
      else if (before.state !== s.state) changes.push(`gate ${name} on ${cluster}: ${before.state} → ${s.state}${s.activatedEpoch != null ? ` (epoch ${s.activatedEpoch}, slot ${s.activatedSlot})` : ""}`);
    }
  }
  for (const g of next.gates.newGatesSinceLastRun ?? []) changes.push(`new gate in Agave source: ${g.name} (${g.description ?? "no description"})`);
  for (const kind of ["npm", "crates", "releases"]) {
    for (const [n, v] of Object.entries(next.pkgs[kind])) {
      const before = prev.pkgs[kind]?.[n];
      if (v.stale || v.unavailable) continue;
      if (!before || before.version !== v.version) changes.push(`${kind} ${n}: ${before?.version ?? "untracked"} → ${v.version}`);
    }
  }
  for (const [n, s] of Object.entries(next.simds.simds)) {
    const before = prev.simds.simds?.[n];
    if (s.stale || s.unavailable) continue;
    if (!before || before.status !== s.status) changes.push(`SIMD-${n} front-matter status: ${before?.status ?? "untracked"} → ${s.status}`);
  }
  return changes;
}

function report({ results, changes, errors, gates }) {
  const by = (o) => results.filter((r) => r.outcome === o);
  const lines = [
    "# Verification report", "",
    `Run: ${now}${OFFLINE ? " (offline re-evaluation of the committed snapshot)" : ""}`,
    gates.source ? `Agave feature set: [\`${gates.source.commit.slice(0, 10)}\`](${gates.source.url})` : "",
    ...Object.entries(gates.clusters ?? {}).map(([c, v]) => `- ${c}: slot ${v.slot?.toLocaleString("en-US") ?? "?"}, epoch ${v.epoch ?? "?"}${v.stale ? " **(stale: " + v.lastError + ")**" : ""}`),
    "",
    "> Machine verification only. Passing checks mean an observed source agreed with the claim at",
    "> the time shown. They are **not** expert review, and nothing here edits or publishes content.",
    "",
    `## Summary`, "",
    `| Outcome | Claims |`, `|---|---|`,
    `| Machine-verified | ${by("verified").length} |`, `| Conflict | ${by("conflict").length} |`,
    `| Source unavailable | ${by("unavailable").length} |`, `| Not machine-checkable | ${by("manual").length} |`, "",
  ];
  if (by("conflict").length) {
    lines.push("## Conflicts (need a human)", "");
    for (const r of by("conflict")) lines.push(`- **${r.id}**: ${r.statement}  `, `  Observed: ${r.observed}  `, `  Pages: ${(r.pages ?? []).join(", ") || "—"} · ${r.file}`);
    lines.push("");
  }
  lines.push("## Changes since the last committed snapshot", "", ...(changes.length ? changes.map((c) => `- ${c}`) : ["- None."]), "");
  if (errors.length) lines.push("## Source errors (previous values kept, marked stale)", "", ...errors.map((e) => `- ${e}`), "");
  return lines.filter((l, i, a) => !(l === "" && a[i - 1] === "")).join("\n");
}

async function main() {
  mkdirSync(SNAP, { recursive: true });
  const claims = loadClaims();
  const invalid = claims.flatMap((c) => validateClaim(c).map((e) => `${c.file} ${c.id ?? "?"}: ${e}`));
  const ids = claims.map((c) => c.id);
  ids.filter((id, i) => ids.indexOf(id) !== i).forEach((id) => invalid.push(`duplicate claim id ${id}`));
  if (invalid.length) { console.error(invalid.join("\n")); process.exit(1); }

  const prev = {
    gates: readJson(join(SNAP, "feature-gates.json"), { features: {} }),
    pkgs: readJson(join(SNAP, "packages.json"), { npm: {}, crates: {}, releases: {} }),
    simds: readJson(join(SNAP, "simds.json"), { simds: {} }),
  };
  const next = OFFLINE ? { ...prev, errors: [] } : await collect(claims);
  const results = claims.map((c) => evaluateClaim(c, next));
  const changes = OFFLINE ? [] : semanticChanges(prev, next);

  if (!OFFLINE) {
    writeJson(join(SNAP, "feature-gates.json"), next.gates);
    writeJson(join(SNAP, "packages.json"), next.pkgs);
    writeJson(join(SNAP, "simds.json"), next.simds);
  }
  writeJson(join(SNAP, "claims.json"), { evaluatedAt: OFFLINE ? (readJson(join(SNAP, "claims.json"), {}).evaluatedAt ?? now) : now, results });
  const md = report({ results, changes, errors: next.errors ?? [], gates: next.gates });
  if (!OFFLINE) writeFileSync(join(VDIR, "REPORT.md"), `${md}\n`);
  writeFileSync(join(VDIR, ".changes.txt"), changes.join("\n"));

  const conflicts = results.filter((r) => r.outcome === "conflict");
  console.log(`claims: ${results.length} · verified ${results.filter((r) => r.outcome === "verified").length} · conflict ${conflicts.length} · unavailable ${results.filter((r) => r.outcome === "unavailable").length} · manual ${results.filter((r) => r.outcome === "manual").length}`);
  console.log(`changes: ${changes.length}${changes.length ? "\n  " + changes.join("\n  ") : ""}`);
  if (next.errors?.length) console.log(`source errors: ${next.errors.length}\n  ${next.errors.join("\n  ")}`);
  if (args.has("--strict") && conflicts.length) process.exit(1);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) main();
