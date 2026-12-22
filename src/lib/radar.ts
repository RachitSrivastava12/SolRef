// Radar entries joined with their derived (never authored) status.
import { getCollection, type CollectionEntry } from "astro:content";
import { deriveStatus, STATUS_META, type DerivedStatus } from "./radar-status";
import { snapshot, claimById, type ClaimResult } from "./verification";

export type RadarEntry = CollectionEntry<"radar"> & { derived: DerivedStatus; claimResults: ClaimResult[] };

const CHANGED = new Set(["live", "partial", "released"]);

export async function radarEntries(): Promise<RadarEntry[]> {
  const raw = await getCollection("radar");
  const entries = raw.map((e) => {
    const derived = deriveStatus({ kind: e.data.kind, features: e.data.features, packages: e.data.packages, since: e.data.since }, snapshot);
    const claimResults = e.data.claims.map((id) => {
      const c = claimById(id);
      if (!c) throw new Error(`Radar entry ${e.data.id} references unknown claim ${id}`);
      return c;
    });
    return Object.assign(e, { derived, claimResults });
  });
  return entries.sort((a, b) => {
    const ca = CHANGED.has(a.derived.status) ? 0 : 1, cb = CHANGED.has(b.derived.status) ? 0 : 1;
    if (ca !== cb) return ca - cb;
    return (b.derived.date ?? "").localeCompare(a.derived.date ?? "") || a.data.title.localeCompare(b.data.title);
  });
}

export const isChanged = (e: RadarEntry) => CHANGED.has(e.derived.status);
export const statusMeta = (e: RadarEntry) => STATUS_META[e.derived.status];

export async function radarForPage(path: string) {
  return (await radarEntries()).filter((e) => e.data.pages.includes(path));
}

export const CATEGORY_LABEL: Record<string, string> = {
  consensus: "Consensus", transactions: "Transactions", programs: "Programs", sdk: "SDKs & tooling",
  validators: "Validators", economics: "Economics", cryptography: "Cryptography", networking: "Networking",
};
export const AUDIENCE_LABEL: Record<string, string> = {
  apps: "App developers", wallets: "Wallets", programs: "Program developers", infra: "RPC & indexers", validators: "Validator operators", stakers: "Stakers",
};
