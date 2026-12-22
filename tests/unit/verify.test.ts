import { describe, expect, it } from "vitest";
import { readdirSync } from "node:fs";
import { parseFeatureSet, decodeFeatureAccount, epochForSlot, FEATURE_PROGRAM } from "../../scripts/verify/feature-gates.mjs";
import { parseSimdFrontMatter, compareVersions } from "../../scripts/verify/registries.mjs";
import { validateClaim, evaluateClaim } from "../../scripts/verify/evaluate.mjs";
import { loadClaims } from "../../scripts/verify/run.mjs";

const LIB_RS = `
pub mod alpenglow {
    solana_pubkey::declare_id!("A1pengvuM6JEcyNuTnMqepBKhwHE3N6PmUrdATGawhJS");
}

pub mod double_disinflation_rate {
    solana_pubkey::declare_id!("3jcLEDNBGKmoMcr92WadR7ZWKHqX52im2V7vRrrStz7v");
    /// Taper applied from activation onward.
    pub const TAPER: f64 = 0.3;
}

pub mod enable_sbpf_v3_deployment_and_execution {
    /// doc comment before the id
    solana_pubkey::declare_id!("5cC3foj77CWun58pC51ebHFUWavHWKarWyR5UUik7dnC");
}

pub static FEATURE_NAMES: LazyLock<AHashMap<Pubkey, &'static str>> = LazyLock::new(|| {
    [
        (alpenglow::id(), "SIMD-0326: Alpenglow: new consensus algorithm"),
        (
            double_disinflation_rate::id(),
            "SIMD-0550: Double disinflation rate",
        ),
        (
            enable_sbpf_v3_deployment_and_execution::id(),
            "SIMD-0178, SIMD-0189 and SIMD-0377: Enable deployment and execution of SBPFv3 \\
             programs",
        ),
    ]
});
`;

const featureAccount = (bytes: number[], owner = FEATURE_PROGRAM) => ({ owner, data: [Buffer.from(bytes).toString("base64"), "base64"] });

describe("Agave feature-set parser", () => {
  const features = parseFeatureSet(LIB_RS);
  it("finds modules with trailing items and leading doc comments", () => {
    expect(features.map((f: { name: string }) => f.name)).toEqual(["alpenglow", "double_disinflation_rate", "enable_sbpf_v3_deployment_and_execution"]);
  });
  it("joins Rust string continuations and extracts every SIMD", () => {
    const sbpf = features.find((f: { name: string }) => f.name === "enable_sbpf_v3_deployment_and_execution");
    expect(sbpf.description).toBe("SIMD-0178, SIMD-0189 and SIMD-0377: Enable deployment and execution of SBPFv3 programs");
    expect(sbpf.simds).toEqual(["0178", "0189", "0377"]);
    expect(features.find((f: { name: string }) => f.name === "alpenglow").simd).toBe("0326");
  });
});

describe("feature account decoding", () => {
  it("decodes an activated feature's slot (u64 LE after the Option tag)", () => {
    const slot = 459_648_000n;
    const b = Buffer.alloc(9); b[0] = 1; b.writeBigUInt64LE(slot, 1);
    expect(decodeFeatureAccount(featureAccount([...b]))).toEqual({ state: "active", activatedSlot: 459_648_000 });
  });
  it("treats a Feature-owned account with None as pending", () => {
    expect(decodeFeatureAccount(featureAccount([0, 0, 0, 0, 0, 0, 0, 0, 0]))).toEqual({ state: "pending" });
  });
  it("treats a pre-funded System-owned gate address as inactive, not pending", () => {
    expect(decodeFeatureAccount({ owner: "11111111111111111111111111111111", data: ["", "base64"] })).toEqual({ state: "inactive" });
    expect(decodeFeatureAccount(null)).toEqual({ state: "inactive" });
  });
});

describe("epoch math", () => {
  it("uses the normal schedule (mainnet has no warmup)", () => {
    const mainnet = { slotsPerEpoch: 432_000, firstNormalEpoch: 0, firstNormalSlot: 0 };
    expect(epochForSlot(459_648_000, mainnet)).toBe(1064);
    expect(epochForSlot(479_952_000, mainnet)).toBe(1111);
  });
  it("handles warmup epochs (32, 64, 128… slots)", () => {
    const warm = { slotsPerEpoch: 8192, firstNormalEpoch: 8, firstNormalSlot: 8160 };
    expect(epochForSlot(0, warm)).toBe(0);
    expect(epochForSlot(31, warm)).toBe(0);
    expect(epochForSlot(32, warm)).toBe(1);
    expect(epochForSlot(8160, warm)).toBe(8);
    expect(epochForSlot(8160 + 8192, warm)).toBe(9);
  });
});

describe("registries", () => {
  it("compares versions by core number, ignoring prefixes and pre-release suffixes", () => {
    expect(compareVersions("v4.10.0", "v4.9.9")).toBeGreaterThan(0);
    expect(compareVersions("v1.2.2", "v0.32.3")).toBeGreaterThan(0);
    expect(compareVersions("v4.5.1", "4.5.1")).toBe(0);
  });
  it("parses SIMD front matter", () => {
    expect(parseSimdFrontMatter("---\nsimd: '0326'\ntitle: Alpenglow\nstatus: Review\ncreated: 2025-07-25\n---\n# body")).toMatchObject({ simd: "0326", title: "Alpenglow", status: "Review", created: "2025-07-25" });
  });
});

const claim = (over: Record<string, unknown> = {}) => ({
  id: "x-live", statement: "Feature X is active on mainnet-beta.",
  check: { type: "feature-gate", feature: "x", expect: "active", epoch: 10 },
  sources: [{ url: "https://github.com/anza-xyz/agave", kind: "implementation" }],
  pages: ["/docs/pda"], review: { status: "unreviewed", reviewer: null, reviewedAt: null }, ...over,
});
const snap = (state: Record<string, unknown>) => ({ gates: { features: { x: { id: "X1", clusters: { "mainnet-beta": state } } } }, pkgs: { npm: {}, crates: {}, releases: {} } });

describe("claim validation", () => {
  it("accepts a well-formed claim", () => expect(validateClaim(claim())).toEqual([]));
  it("refuses expert-reviewed without a named reviewer and date", () => {
    expect(validateClaim(claim({ review: { status: "expert-reviewed", reviewer: null } }))).toContain("expert-reviewed requires review.reviewer and review.reviewedAt");
  });
  it("refuses a machine-checked claim backed only by secondary sources", () => {
    expect(validateClaim(claim({ sources: [{ url: "https://example.com", kind: "secondary" }] }))).toContain("a machine-checked claim needs a non-secondary source");
  });
});

describe("claim evaluation", () => {
  it("verifies when the gate is active in the claimed epoch", () => {
    expect(evaluateClaim(claim(), snap({ state: "active", activatedSlot: 1, activatedEpoch: 10, checkedAt: "t" })).outcome).toBe("verified");
  });
  it("reports a conflict when the activation epoch differs", () => {
    const r = evaluateClaim(claim(), snap({ state: "active", activatedSlot: 1, activatedEpoch: 11, checkedAt: "t" }));
    expect(r.outcome).toBe("conflict");
    expect(r.observed).toContain("epoch 11");
  });
  it("reports a conflict when a claimed-inactive gate turns active", () => {
    const r = evaluateClaim(claim({ check: { type: "feature-gate", feature: "x", expect: "inactive" } }), snap({ state: "active", activatedEpoch: 3 }));
    expect(r.outcome).toBe("conflict");
  });
  it("never reports stale data as verified", () => {
    expect(evaluateClaim(claim(), snap({ state: "active", activatedEpoch: 10, stale: true, lastError: "HTTP 429" })).outcome).toBe("unavailable");
  });
  it("does not set or change review status", () => {
    const r = evaluateClaim(claim(), snap({ state: "active", activatedEpoch: 10 }));
    expect(r.review).toEqual({ status: "unreviewed", reviewer: null, reviewedAt: null });
  });
});

describe("committed claims", () => {
  const claims = loadClaims();
  const conceptIds = new Set(readdirSync("content/concepts").map((f) => `/docs/${f.replace(/\.md$/, "")}`));
  it("all validate", () => {
    for (const c of claims) expect(validateClaim(c), c.id).toEqual([]);
  });
  it("only reference pages that exist", () => {
    for (const c of claims) for (const p of c.pages) expect(conceptIds.has(p) || !p.startsWith("/docs/"), `${c.id} → ${p}`).toBe(true);
  });
  it("none is marked expert-reviewed without a reviewer", () => {
    for (const c of claims) if (c.review.status === "expert-reviewed") expect(c.review.reviewer).toBeTruthy();
  });
});
