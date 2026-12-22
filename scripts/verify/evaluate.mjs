// Claim schema validation and evaluation. Pure functions; unit-tested.
//
// Outcomes:
//   verified    an automated check ran against a primary source and agreed
//   conflict    the check ran and disagreed: a human must update the claim or the page
//   unavailable the source could not be read (rate limit, outage); last known values are shown
//   manual      the claim cannot be machine-checked; only human review applies
//
// `review` is separate and is only ever set by a person in the claim file.
import { compareVersions } from "./registries.mjs";

const CHECK_TYPES = new Set(["feature-gate", "package", "commitment-gap", "manual"]);
const SOURCE_KINDS = new Set(["primary", "implementation", "specification", "secondary"]);
const REVIEW_STATUSES = new Set(["unreviewed", "expert-reviewed"]);
const CLUSTERS = new Set(["mainnet-beta", "devnet", "testnet"]);
const REGISTRIES = new Set(["npm", "crates", "releases"]);

export function validateClaim(c) {
  const e = [];
  if (!/^[a-z0-9][a-z0-9-]*$/.test(c.id ?? "")) e.push("id must be kebab-case");
  if (!c.statement || c.statement.length < 12) e.push("statement is required");
  if (!c.check || !CHECK_TYPES.has(c.check.type)) e.push(`check.type must be one of ${[...CHECK_TYPES].join(", ")}`);
  if (c.check?.type === "feature-gate") {
    if (!c.check.feature) e.push("feature-gate check needs check.feature (Agave feature module name)");
    if (!["active", "inactive"].includes(c.check.expect)) e.push("feature-gate check.expect must be active|inactive");
    if (c.check.cluster && !CLUSTERS.has(c.check.cluster)) e.push("unknown cluster");
    if (c.check.epoch != null && c.check.expect !== "active") e.push("check.epoch only applies to expect: active");
  }
  if (c.check?.type === "package") {
    if (!REGISTRIES.has(c.check.registry)) e.push("package check.registry must be npm|crates|releases");
    if (!c.check.name) e.push("package check needs check.name");
    const x = c.check.expect ?? {};
    if (x.major == null && !x.atLeast && !x.below) e.push("package check.expect needs major, atLeast or below");
  }
  if (c.check?.type === "commitment-gap" && !(Number.isInteger(c.check.maxSlots) && c.check.maxSlots >= 0)) e.push("commitment-gap check needs integer check.maxSlots");
  if (!Array.isArray(c.sources) || !c.sources.length) e.push("at least one source is required");
  for (const s of c.sources ?? []) {
    if (!/^https:\/\//.test(s.url ?? "")) e.push(`source url must be https: ${s.url}`);
    if (!SOURCE_KINDS.has(s.kind)) e.push(`source kind must be one of ${[...SOURCE_KINDS].join(", ")}`);
  }
  if (c.check?.type !== "manual" && !(c.sources ?? []).some((s) => s.kind !== "secondary")) e.push("a machine-checked claim needs a non-secondary source");
  for (const p of c.pages ?? []) if (!/^\/[a-z0-9/-]*$/.test(p)) e.push(`page path looks wrong: ${p}`);
  const r = c.review ?? {};
  if (!REVIEW_STATUSES.has(r.status)) e.push("review.status must be unreviewed|expert-reviewed");
  if (r.status === "expert-reviewed" && (!r.reviewer || !r.reviewedAt)) e.push("expert-reviewed requires review.reviewer and review.reviewedAt");
  if (r.status === "unreviewed" && r.reviewer) e.push("unreviewed claims must not name a reviewer");
  return e;
}

function base(c) {
  return { id: c.id, statement: c.statement, check: c.check, simd: c.simd ? String(c.simd).padStart(4, "0") : null, sources: c.sources, pages: c.pages ?? [], sdk: c.sdk ?? null, review: c.review, file: c.file };
}

export function evaluateClaim(c, snapshot) {
  const out = base(c);
  if (c.check.type === "manual") return { ...out, outcome: "manual", observed: "not machine-checkable" };

  if (c.check.type === "feature-gate") {
    const cluster = c.check.cluster ?? "mainnet-beta";
    const f = snapshot.gates.features?.[c.check.feature];
    if (!f) return { ...out, outcome: "unavailable", observed: `feature ${c.check.feature} not in snapshot` };
    const s = f.clusters?.[cluster];
    if (!s || s.unavailable) return { ...out, outcome: "unavailable", observed: `${cluster} not readable: ${s?.lastError ?? "no data"}` };
    const evidence = { featureId: f.id, cluster, state: s.state, activatedSlot: s.activatedSlot ?? null, activatedEpoch: s.activatedEpoch ?? null, activatedAt: s.activatedAt ?? null, observedAtSlot: s.observedAtSlot ?? null, checkedAt: s.checkedAt ?? null, stale: Boolean(s.stale), agaveCommit: snapshot.gates.source?.commit ?? null };
    const observed = s.state === "active" ? `active on ${cluster} since epoch ${s.activatedEpoch} (slot ${s.activatedSlot})` : `${s.state} on ${cluster}`;
    const stateOk = c.check.expect === "active" ? s.state === "active" : s.state !== "active";
    const epochOk = c.check.epoch == null || s.activatedEpoch === c.check.epoch;
    const outcome = stateOk && epochOk ? (s.stale ? "unavailable" : "verified") : "conflict";
    return { ...out, outcome, observed: s.stale ? `${observed} (stale: ${s.lastError})` : observed, evidence, checkedAt: s.checkedAt ?? null };
  }

  if (c.check.type === "commitment-gap") {
    const cluster = c.check.cluster ?? "mainnet-beta";
    const g = snapshot.gates.commitmentGap?.[cluster];
    if (!g || g.unavailable) return { ...out, outcome: "unavailable", observed: `commitment gap on ${cluster} not measured` };
    const evidence = { cluster, samples: g.samples, maxGap: g.maxGap, medianGap: g.medianGap, checkedAt: g.checkedAt ?? null, stale: Boolean(g.stale) };
    const observed = `finalized trailed confirmed by at most ${g.maxGap} slot(s) over ${g.samples} samples on ${cluster}`;
    const outcome = g.maxGap <= c.check.maxSlots ? (g.stale ? "unavailable" : "verified") : "conflict";
    return { ...out, outcome, observed, evidence, checkedAt: g.checkedAt ?? null };
  }

  // package
  const p = snapshot.pkgs[c.check.registry]?.[c.check.name];
  if (!p || p.unavailable) return { ...out, outcome: "unavailable", observed: `${c.check.registry} ${c.check.name} not readable` };
  const x = c.check.expect;
  const major = parseInt(String(p.version).replace(/^[^\d]*/, ""), 10);
  const ok = (x.major == null || major === x.major) && (!x.atLeast || compareVersions(p.version, x.atLeast) >= 0) && (!x.below || compareVersions(p.version, x.below) < 0);
  const evidence = { registry: c.check.registry, name: c.check.name, latest: p.version, published: p.published ?? null, url: p.url ?? null, checkedAt: p.checkedAt ?? null, stale: Boolean(p.stale) };
  const outcome = ok ? (p.stale ? "unavailable" : "verified") : "conflict";
  return { ...out, outcome, observed: `latest ${p.version}${p.stale ? " (stale)" : ""}`, evidence, checkedAt: p.checkedAt ?? null };
}
