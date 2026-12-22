import { describe, expect, it } from "vitest";
import { rankEntries, tokens, normalize } from "../../src/lib/search/score";
import { buildSearchIndex, searchSite } from "../../src/lib/searchIndex";

describe("search scoring", () => {
  it("normalizes camelCase, accents and punctuation", () => {
    expect(normalize("setComputeUnitPrice()")).toBe("set compute unit price");
    expect(tokens("Tower-BFT lockouts")).toEqual(["tower", "bft", "lockouts"]);
  });

  it("returns the first entries for an empty or stop-word query", () => {
    const index = buildSearchIndex();
    expect(rankEntries(index, "", 3)).toHaveLength(3);
    expect(rankEntries(index, "how does the", 3)).toHaveLength(3);
  });

  it.each([
    ["frontrunning", /mev|sandwich/],
    ["gas", /priority-fees|compute-units|fee/],
    ["program derived address", /^pda$/],
    ["lookup table", /lookup-tables/],
    ["votor", /alpenglow/],
    ["soulbound", /token-extensions/],
    ["poh", /proof-of-history/],
  ])("ranks %s → %s first", (query, expected) => {
    expect(searchSite(query, 1)[0]?.id).toMatch(expected);
  });

  it("tolerates small typos", () => {
    expect(searchSite("alpenglw", 3).map((r) => r.id)).toContain("alpenglow");
  });

  it("the serialized index ranks like the in-memory index", () => {
    const index = buildSearchIndex();
    for (const q of ["turbine shreds", "rent exempt", "quic stake weighted", "banking stage scheduler"]) {
      expect(rankEntries(index, q, 5).map((r) => r.id)).toEqual(searchSite(q, 5).map((r) => r.id));
    }
  });

  it("every entry has a site-relative route", () => {
    for (const entry of buildSearchIndex()) expect(entry.route).toMatch(/^\/[a-z0-9/#?=-]*$/i);
  });
});
