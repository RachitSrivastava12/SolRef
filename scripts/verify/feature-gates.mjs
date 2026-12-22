// Feature-gate collector: the protocol ground truth for "is X live?".
//
// 1. Read Agave's feature registry (feature-set/src/lib.rs) at a pinned commit
//    → every gate's module name, address and description (often "SIMD-NNNN: …").
// 2. Read each tracked gate's feature account on each cluster via
//    getMultipleAccounts. Layout (bincode Option<u64>):
//      owner Feature111…, byte 0 = 1 → activated, bytes 1..9 = activation slot (u64 LE)
//      owner Feature111…, byte 0 = 0 → activation requested, applied at an epoch boundary
//      anything else (no account, or a System-owned funded address) → inactive
//    Gate addresses are often pre-funded with lamports before activation; such an
//    account is owned by the System program and is NOT a pending activation.
// 3. Convert slots to epochs with the cluster's own epoch schedule.
import { getJson, getText, githubHeaders, rpc } from "./http.mjs";

export const CLUSTERS = {
  "mainnet-beta": process.env.SOLREF_RPC_MAINNET ?? "https://api.mainnet-beta.solana.com",
  devnet: process.env.SOLREF_RPC_DEVNET ?? "https://api.devnet.solana.com",
  testnet: process.env.SOLREF_RPC_TESTNET ?? "https://api.testnet.solana.com",
};

const AGAVE = { repo: "anza-xyz/agave", path: "feature-set/src/lib.rs", branch: "master" };

/** Parse lib.rs into [{ name, id, description, simd }]. Pure; unit-tested. */
export function parseFeatureSet(source) {
  const features = new Map();
  for (const m of source.matchAll(/pub mod ([a-z0-9_]+) \{\s*(?:\/\/\/[^\n]*\n\s*)*solana_pubkey::declare_id!\("([1-9A-HJ-NP-Za-km-z]{32,44})"\);/g)) {
    features.set(m[1], { name: m[1], id: m[2], description: null, simd: null, simds: [] });
  }
  for (const m of source.matchAll(/\(\s*([a-z0-9_]+)::id\(\),\s*"((?:[^"\\]|\\[\s\S])*)",?\s*\)/g)) {
    const f = features.get(m[1]);
    if (!f) continue;
    // Rust string continuation: a backslash before a newline joins lines, dropping leading whitespace.
    f.description = m[2].replace(/\\\r?\n\s*/g, "").replace(/\\"/g, '"');
    f.simds = [...f.description.matchAll(/SIMD[- ]?(\d{3,4})/gi)].map((x) => x[1].padStart(4, "0"));
    f.simd = f.simds[0] ?? null;
  }
  return [...features.values()];
}

/** Decode a feature account (base64 data) into its activation state. Pure; unit-tested. */
export const FEATURE_PROGRAM = "Feature111111111111111111111111111111111111";

export function decodeFeatureAccount(account) {
  if (!account || account.owner !== FEATURE_PROGRAM) return { state: "inactive" };
  const data = Buffer.from(account.data[0], "base64");
  if (data.length >= 9 && data[0] === 1) return { state: "active", activatedSlot: Number(data.readBigUInt64LE(1)) };
  return { state: "pending" };
}

/** Epoch for a slot under a cluster's epoch schedule (handles warmup). Pure; unit-tested. */
export function epochForSlot(slot, s) {
  if (slot >= s.firstNormalSlot) return s.firstNormalEpoch + Math.floor((slot - s.firstNormalSlot) / s.slotsPerEpoch);
  // warmup: epoch e has 2^(e + log2(MINIMUM_SLOTS_PER_EPOCH=32)) slots
  let epoch = 0, start = 0, len = 32;
  while (start + len <= slot) { start += len; len *= 2; epoch++; }
  return epoch;
}

export async function fetchFeatureSet() {
  const commit = await getJson(`https://api.github.com/repos/${AGAVE.repo}/commits?path=${encodeURIComponent(AGAVE.path)}&sha=${AGAVE.branch}&per_page=1`, { headers: githubHeaders() });
  if (!commit.ok || !commit.data?.[0]?.sha) return { ok: false, error: `agave commit lookup: ${commit.error ?? "no commits"}` };
  const sha = commit.data[0].sha;
  const src = await getText(`https://raw.githubusercontent.com/${AGAVE.repo}/${sha}/${AGAVE.path}`);
  if (!src.ok) return { ok: false, error: `agave lib.rs: ${src.error}` };
  const features = parseFeatureSet(src.data);
  if (features.length < 100) return { ok: false, error: `parsed only ${features.length} features; lib.rs format may have changed` };
  return { ok: true, sha, url: `https://github.com/${AGAVE.repo}/blob/${sha}/${AGAVE.path}`, features };
}

/** Wall-clock time of a slot; tries the next few slots if the slot itself was skipped. */
export async function blockTimeNear(endpoint, slot) {
  for (let s = slot; s < slot + 8; s++) {
    const r = await rpc(endpoint, "getBlockTime", [s]);
    if (r.ok && typeof r.data === "number") return { slot: s, time: new Date(r.data * 1000).toISOString() };
  }
  return null;
}

export async function readGates(cluster, ids, previous = {}) {
  const endpoint = CLUSTERS[cluster];
  const [schedule, info] = await Promise.all([rpc(endpoint, "getEpochSchedule"), rpc(endpoint, "getEpochInfo", [{ commitment: "finalized" }])]);
  if (!schedule.ok) return { ok: false, error: `getEpochSchedule: ${schedule.error}` };
  if (!info.ok) return { ok: false, error: `getEpochInfo: ${info.error}` };
  const states = {};
  for (let i = 0; i < ids.length; i += 100) {
    const chunk = ids.slice(i, i + 100);
    const res = await rpc(endpoint, "getMultipleAccounts", [chunk, { encoding: "base64", commitment: "finalized" }]);
    if (!res.ok) return { ok: false, error: `getMultipleAccounts: ${res.error}` };
    res.data.value.forEach((account, j) => {
      const decoded = decodeFeatureAccount(account);
      if (decoded.state === "active") decoded.activatedEpoch = epochForSlot(decoded.activatedSlot, schedule.data);
      states[chunk[j]] = decoded;
    });
  }
  // Activation wall-clock time (cached: an activation slot never changes).
  for (const [id, st] of Object.entries(states)) {
    if (st.state !== "active") continue;
    const prev = previous[id];
    if (prev?.activatedSlot === st.activatedSlot && prev.activatedAt) { st.activatedAt = prev.activatedAt; continue; }
    const bt = await blockTimeNear(endpoint, st.activatedSlot);
    if (bt) st.activatedAt = bt.time;
  }
  return { ok: true, slot: info.data.absoluteSlot, epoch: info.data.epoch, states };
}

/** Sample how far `finalized` trails `confirmed` (in slots). Under Tower this was ~32 slots. */
export async function sampleCommitmentGap(cluster, samples = 6) {
  const endpoint = CLUSTERS[cluster];
  const gaps = [];
  for (let i = 0; i < samples; i++) {
    const [c, f] = await Promise.all([rpc(endpoint, "getSlot", [{ commitment: "confirmed" }]), rpc(endpoint, "getSlot", [{ commitment: "finalized" }])]);
    if (c.ok && f.ok) gaps.push(Math.max(0, c.data - f.data));
    await new Promise((r) => setTimeout(r, 600));
  }
  if (gaps.length < Math.ceil(samples / 2)) return { ok: false, error: "too few successful samples" };
  const sorted = [...gaps].sort((a, b) => a - b);
  return { ok: true, value: { samples: gaps.length, maxGap: sorted.at(-1), medianGap: sorted[Math.floor(sorted.length / 2)] } };
}
