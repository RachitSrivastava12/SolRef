// Build-time access to the verification engine's committed snapshot.
// Server-only: imported by .astro pages, never shipped to the browser.
import claimsSnap from "../../verification/snapshot/claims.json";
import gatesSnap from "../../verification/snapshot/feature-gates.json";
import pkgsSnap from "../../verification/snapshot/packages.json";
import simdsSnap from "../../verification/snapshot/simds.json";
import type { Snapshot } from "./radar-status";

export type Outcome = "verified" | "conflict" | "unavailable" | "manual";
export interface ClaimResult {
  id: string;
  statement: string;
  outcome: Outcome;
  observed: string;
  check: { type: string; feature?: string; cluster?: string; name?: string; registry?: string };
  simd: string | null;
  sources: { url: string; kind: string; label?: string }[];
  pages: string[];
  review: { status: "unreviewed" | "expert-reviewed"; reviewer: string | null; reviewedAt: string | null };
  evidence?: Record<string, unknown>;
  checkedAt?: string | null;
  file: string;
}

export const claims = (claimsSnap as { results: ClaimResult[] }).results;
export const claimsEvaluatedAt = (claimsSnap as { evaluatedAt: string }).evaluatedAt;
export const snapshot = { gates: gatesSnap, pkgs: pkgsSnap } as unknown as Snapshot;
export const gates = gatesSnap as unknown as Snapshot["gates"] & {
  source: { repo: string; commit: string; url: string; checkedAt: string };
  clusters: Record<string, { slot?: number; epoch?: number; checkedAt?: string; stale?: boolean }>;
};
export const simds = (simdsSnap as { simds: Record<string, { simd: string; title: string | null; status: string | null; url: string; created: string | null }> }).simds;

export const claimById = (id: string) => claims.find((c) => c.id === id);
export const claimsForPage = (path: string) => claims.filter((c) => c.pages.includes(path));

export const OUTCOME_META: Record<Outcome, { label: string; tone: "live" | "danger" | "neutral" | "queued" }> = {
  verified: { label: "Machine-verified", tone: "live" },
  conflict: { label: "Conflict", tone: "danger" },
  unavailable: { label: "Source unavailable", tone: "queued" },
  manual: { label: "Not machine-checkable", tone: "neutral" },
};

/** Latest successful collection time across the snapshot. */
export function lastCollected(): string {
  return gates.source?.checkedAt ?? claimsEvaluatedAt;
}

export const fmtDate = (iso: string | null | undefined, opts: Intl.DateTimeFormatOptions = { year: "numeric", month: "short", day: "numeric" }) =>
  iso ? new Date(iso).toLocaleDateString("en-US", { ...opts, timeZone: "UTC" }) : "—";
