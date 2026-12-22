import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { parse } from "yaml";
import { deriveStatus, type Snapshot } from "../../src/lib/radar-status";

const snapshot: Snapshot = {
  gates: { features: JSON.parse(readFileSync("verification/snapshot/feature-gates.json", "utf8")).features },
  pkgs: JSON.parse(readFileSync("verification/snapshot/packages.json", "utf8")),
};
const entry = (id: string) => {
  const fm = readFileSync(`content/radar/${id}.md`, "utf8").match(/^---\n([\s\S]*?)\n---/)![1];
  const d = parse(fm);
  return { kind: d.kind, features: d.features ?? [], packages: d.packages ?? [], since: d.since };
};

describe("radar status derivation (synthetic)", () => {
  const g = (clusters: Record<string, object>) => ({ id: "X", description: null, simd: null, clusters });
  const snap = (features: Record<string, ReturnType<typeof g>>): Snapshot => ({ gates: { features }, pkgs: { npm: {}, crates: {}, releases: {} } });
  it("live only when every gate is active on mainnet", () => {
    const s = snap({ a: g({ "mainnet-beta": { state: "active", activatedAt: "2026-01-02T00:00:00Z" } }), b: g({ "mainnet-beta": { state: "active", activatedAt: "2026-03-04T00:00:00Z" } }) });
    const r = deriveStatus({ kind: "protocol", features: ["a", "b"], packages: [] }, s);
    expect(r.status).toBe("live");
    expect(r.date).toBe("2026-03-04T00:00:00Z"); // latest activation
  });
  it("partial when only some gates are live", () => {
    const s = snap({ a: g({ "mainnet-beta": { state: "active" } }), b: g({ "mainnet-beta": { state: "inactive" } }) });
    expect(deriveStatus({ kind: "protocol", features: ["a", "b"], packages: [] }, s).status).toBe("partial");
  });
  it("rolling-out when active on a test cluster but not mainnet", () => {
    const s = snap({ a: g({ testnet: { state: "active" }, "mainnet-beta": { state: "inactive" } }) });
    expect(deriveStatus({ kind: "protocol", features: ["a"], packages: [] }, s).status).toBe("rolling-out");
  });
  it("a proposal becomes gate-driven as soon as its gate appears", () => {
    expect(deriveStatus({ kind: "proposal", features: ["a"], packages: [] }, snap({})).status).toBe("proposed");
    expect(deriveStatus({ kind: "proposal", features: ["a"], packages: [] }, snap({ a: g({ "mainnet-beta": { state: "inactive" } }) })).status).toBe("implemented");
  });
  it("marks stale mainnet data", () => {
    const s = snap({ a: g({ "mainnet-beta": { state: "active", stale: true } }) });
    expect(deriveStatus({ kind: "protocol", features: ["a"], packages: [] }, s).stale).toBe(true);
  });
});

describe("radar status derivation (committed snapshot)", () => {
  it.each([
    ["alpenglow", "live"],
    ["transaction-v1", "live"],
    ["sbpf-v3-only-deployment", "live"],
    ["slot-time-200ms", "live"],
    ["block-limits-200ms", "partial"],
    ["alpenglow-fast-leader-handover", "implemented"],
    ["tx-v1-account-limits", "implemented"],
    ["double-disinflation", "implemented"],
    ["remove-transaction-v0", "proposed"],
    ["web3js-v3", "released"],
    ["anchor-1", "released"],
  ])("%s → %s", (id, status) => {
    expect(deriveStatus(entry(id), snapshot).status).toBe(status);
  });
  it("dates Alpenglow from its on-chain activation block time", () => {
    expect(deriveStatus(entry("alpenglow"), snapshot).date?.slice(0, 10)).toBe("2026-10-21");
  });
  it("dates releases from the registry, not from authored text", () => {
    expect(deriveStatus(entry("web3js-v3"), snapshot).date?.slice(0, 10)).toBe("2026-10-01");
  });
  it("every protocol entry's gates are in the snapshot", () => {
    for (const f of readdirSync("content/radar")) {
      const e = entry(f.replace(/\.md$/, ""));
      if (e.kind === "protocol") expect(deriveStatus(e, snapshot).missing, f).toEqual([]);
    }
  });
});
