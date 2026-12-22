// Derives a Radar entry's status, date and timeline from the verification
// snapshot. Pure and unit-tested: nothing here is hand-authored status.
export type Cluster = "testnet" | "devnet" | "mainnet-beta";
export const CLUSTER_ORDER: Cluster[] = ["testnet", "devnet", "mainnet-beta"];
export const CLUSTER_LABEL: Record<Cluster, string> = { testnet: "Testnet", devnet: "Devnet", "mainnet-beta": "Mainnet" };

export type RadarStatus = "live" | "partial" | "rolling-out" | "implemented" | "proposed" | "released" | "unknown";

export const STATUS_META: Record<RadarStatus, { label: string; tone: "live" | "queued" | "proposed" | "research" | "neutral"; help: string }> = {
  live: { label: "Live on mainnet", tone: "live", help: "Every gate this entry depends on is active on mainnet-beta." },
  partial: { label: "Partly live", tone: "queued", help: "Some of this entry's gates are active on mainnet-beta; others are not." },
  "rolling-out": { label: "On test clusters", tone: "queued", help: "Active on testnet or devnet, not yet on mainnet-beta." },
  implemented: { label: "In Agave, not active", tone: "proposed", help: "The gate is declared in Agave's source but not active on any cluster." },
  proposed: { label: "Proposed", tone: "research", help: "A SIMD exists; no feature gate has been declared yet." },
  released: { label: "Released", tone: "live", help: "Published to its package registry." },
  unknown: { label: "Status unavailable", tone: "neutral", help: "The verification snapshot does not cover this entry yet." },
};

export interface GateClusterState { state?: "active" | "pending" | "inactive"; activatedSlot?: number; activatedEpoch?: number; activatedAt?: string; checkedAt?: string; stale?: boolean; unavailable?: boolean; lastError?: string }
export interface GateSnapshot { id: string; description: string | null; simd: string | null; clusters: Partial<Record<Cluster, GateClusterState>> }
export interface PackageSnapshot { version?: string; published?: string | null; releases?: Record<string, string | null>; url?: string; checkedAt?: string; stale?: boolean; unavailable?: boolean }
export interface Snapshot {
  gates: { features: Record<string, GateSnapshot>; source?: { commit: string; url: string; checkedAt: string } };
  pkgs: { npm: Record<string, PackageSnapshot>; crates: Record<string, PackageSnapshot>; releases: Record<string, PackageSnapshot> };
}

export interface EntryRefs {
  kind: "protocol" | "proposal" | "release";
  features: string[];
  packages: string[];
  since?: { registry: "npm" | "crates"; name: string; version: string };
}

export interface TimelineEvent { feature: string; description: string | null; cluster: Cluster; state: string; epoch: number | null; slot: number | null; at: string | null; stale: boolean }

export interface DerivedStatus {
  status: RadarStatus;
  /** ISO time of the event the entry is about (latest mainnet activation, or release date). */
  date: string | null;
  timeline: TimelineEvent[];
  /** e.g. latest package version for releases */
  version: string | null;
  stale: boolean;
  checkedAt: string | null;
  missing: string[];
}

export function lookupPackage(snapshot: Snapshot, ref: string): PackageSnapshot | undefined {
  const [registry, ...rest] = ref.split(":");
  const name = rest.join(":");
  return (snapshot.pkgs as Record<string, Record<string, PackageSnapshot>>)[registry]?.[name];
}

export function deriveStatus(entry: EntryRefs, snapshot: Snapshot): DerivedStatus {
  const missing: string[] = [];
  if (entry.kind === "release") {
    const reg = entry.since!.registry;
    const pkg = snapshot.pkgs[reg]?.[entry.since!.name];
    if (!pkg || pkg.unavailable) return { status: "unknown", date: null, timeline: [], version: null, stale: true, checkedAt: null, missing: [`${reg}:${entry.since!.name}`] };
    return { status: "released", date: pkg.releases?.[entry.since!.version] ?? null, timeline: [], version: pkg.version ?? null, stale: Boolean(pkg.stale), checkedAt: pkg.checkedAt ?? null, missing };
  }

  const gates = entry.features.map((name) => ({ name, g: snapshot.gates.features?.[name] }));
  for (const { name, g } of gates) if (!g) missing.push(name);
  const known = gates.filter((x): x is { name: string; g: GateSnapshot } => Boolean(x.g));

  if (!known.length) {
    // A proposal stays "proposed" until a gate for it appears in the snapshot.
    return { status: entry.kind === "proposal" ? "proposed" : "unknown", date: null, timeline: [], version: null, stale: false, checkedAt: snapshot.gates.source?.checkedAt ?? null, missing };
  }

  const timeline: TimelineEvent[] = [];
  for (const { name, g } of known) {
    for (const cluster of CLUSTER_ORDER) {
      const s = g.clusters[cluster];
      if (!s || s.unavailable) continue;
      timeline.push({ feature: name, description: g.description, cluster, state: s.state ?? "inactive", epoch: s.activatedEpoch ?? null, slot: s.activatedSlot ?? null, at: s.activatedAt ?? null, stale: Boolean(s.stale) });
    }
  }
  const mainnet = known.map(({ g }) => g.clusters["mainnet-beta"]);
  const activeMain = mainnet.filter((s) => s?.state === "active");
  const activeElsewhere = timeline.some((t) => t.cluster !== "mainnet-beta" && t.state === "active");
  let status: RadarStatus;
  if (activeMain.length && activeMain.length === known.length) status = "live";
  else if (activeMain.length) status = "partial";
  else if (activeElsewhere) status = "rolling-out";
  else status = "implemented";

  const times = activeMain.map((s) => s!.activatedAt).filter((x): x is string => Boolean(x)).sort();
  const stale = mainnet.some((s) => s?.stale);
  const checked = mainnet.map((s) => s?.checkedAt).filter((x): x is string => Boolean(x)).sort();
  return { status, date: times.at(-1) ?? null, timeline, version: null, stale, checkedAt: checked.at(-1) ?? null, missing };
}
