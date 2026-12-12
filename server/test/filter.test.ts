import { describe, expect, it } from "vitest";
import { filterRelevant, queryAnchors } from "../src/filter.js";
import type { Profile, RawResult } from "../src/types.js";

const profile: Profile = {
  address: "286 N 24th St, San Jose, CA",
  city: "San Jose",
  propertyType: "house",
  hoa: { present: false, dues: null, legalName: null },
  aliases: [],
  yearBuilt: null,
  builder: null,
  neighborhoods: ["Roosevelt Park"],
  crossStreets: [],
  landmarks: [],
  waterProvider: null,
  listingText: null,
};

const mk = (over: Partial<RawResult>): RawResult => ({
  moduleId: "M1",
  query: "q",
  title: "t",
  url: "https://x.test",
  content: "",
  score: 1,
  publishedDate: null,
  ...over,
});

describe("filterRelevant", () => {
  it("keeps anchor matches", () => {
    const r = mk({ content: "Work near Roosevelt Park begins" });
    expect(filterRelevant([r], profile)).toEqual({ kept: [r], dropped: [] });
  });
  it("drops other cities", () => {
    const r = mk({ content: "Oakland council vote" });
    expect(filterRelevant([r], profile)).toEqual({ kept: [], dropped: [r] });
  });
  it("city-only match kept for M4, dropped for M1 and M5", () => {
    const c = "San Jose utility rates rise";
    expect(filterRelevant([mk({ moduleId: "M4", content: c })], profile).kept).toHaveLength(1);
    expect(filterRelevant([mk({ moduleId: "M1", content: c })], profile).dropped).toHaveLength(1);
    expect(filterRelevant([mk({ moduleId: "M5", content: c })], profile).dropped).toHaveLength(1);
  });
  it("handles empty input", () => {
    expect(filterRelevant([], profile)).toEqual({ kept: [], dropped: [] });
  });
  it("normalizes diacritics", () => {
    const r = mk({ moduleId: "M4", content: "San José rates" });
    expect(filterRelevant([r], profile).kept).toEqual([r]);
  });
  it("uses street line anchor", () => {
    const r = mk({ content: "Permit at 286 N 24th St issued" });
    expect(filterRelevant([r], profile).kept).toEqual([r]);
  });
  it("keeps a result matching only a query-derived anchor", () => {
    const r = mk({
      query: "Five Wounds Urban Village rezoning",
      content: "The Five Wounds Urban Village plan was adopted",
    });
    expect(filterRelevant([r], profile).kept).toEqual([r]);
  });
});

describe("filterRelevant generic anchors", () => {
  it("does not keep a generic-plan result for M1", () => {
    const r = mk({ query: "General Plan update", content: "Oakland General Plan update" });
    expect(filterRelevant([r], profile).dropped).toEqual([r]);
  });
});

describe("queryAnchors", () => {
  it("extracts plan-like phrases", () => {
    expect(queryAnchors("Five Wounds Urban Village Roosevelt Park San Jose rezoning")).toContain(
      "Five Wounds Urban Village",
    );
  });
  it("rejects generic phrases", () => {
    expect(queryAnchors("Urban Village rezoning")).toEqual([]);
    expect(queryAnchors("General Plan update")).toEqual([]);
    expect(queryAnchors("Proposed Village Plan near the park")).toEqual([]);
    expect(queryAnchors("Transit Project news")).toEqual([]);
  });
  it("rejects the city name as the specific token", () => {
    expect(queryAnchors("San Jose General Plan", "San Jose")).toEqual([]);
  });
  it("returns empty when none", () => {
    expect(queryAnchors("rezoning near me")).toEqual([]);
  });
});
