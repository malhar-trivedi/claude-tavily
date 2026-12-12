import { describe, expect, it } from "vitest";
import { tavilyOptions, MODULES } from "../src/modules.js";
import { EXCLUDE_DOMAINS } from "../src/blocklist.js";
import { retryDelayMs } from "../src/tavily.js";
import { MODULE_IDS } from "../src/types.js";

const today = new Date("2026-12-12");

describe("tavilyOptions", () => {
  it("matches the module table", () => {
    expect(tavilyOptions("M1", today)).toMatchObject({ timeRange: "year", searchDepth: "advanced", chunksPerSource: 3, maxResults: 6 });
    expect(tavilyOptions("H1", today)).toMatchObject({ startDate: "2024-12-12" });
    expect(tavilyOptions("M3", today)).not.toHaveProperty("timeRange");
    expect(tavilyOptions("M6", today)).toMatchObject({ topic: "news" });
    expect(tavilyOptions("M6", today)).not.toHaveProperty("country");
    expect(tavilyOptions("H2", today)).toMatchObject({ includeDomainsMode: "restrict" });
    expect(tavilyOptions("H2", today).includeDomains).toContain("reddit.com");
    expect(tavilyOptions("M1", today)).toMatchObject({ includePublishedDate: true });
    expect(tavilyOptions("M1", today).excludeDomains).toEqual(EXCLUDE_DOMAINS);
  });
  it("table flags", () => {
    expect(MODULE_IDS.filter((i) => MODULES[i].cityScopeOk)).toEqual(["M4"]);
    expect(MODULE_IDS.filter((i) => MODULES[i].hoaOnly)).toEqual(["H1", "H2", "H3"]);
  });
});

describe("EXCLUDE_DOMAINS", () => {
  it("has expected entries", () => {
    expect(EXCLUDE_DOMAINS).toEqual(expect.arrayContaining(["facebook.com", "whitepages.com", "statisticalatlas.com"]));
    expect(EXCLUDE_DOMAINS.length).toBeLessThanOrEqual(150);
  });
});

describe("retryDelayMs", () => {
  it("handles 429s", () => {
    expect(retryDelayMs({ status: 429 })).toBe(2000);
    expect(retryDelayMs({ status: 429, retryAfter: 3 })).toBe(3000);
    expect(retryDelayMs({ status: 429, retryAfter: 60 })).toBe(5000);
    expect(retryDelayMs({ status: 429, retryAfter: null })).toBe(2000);
  });
  it("returns null otherwise", () => {
    expect(retryDelayMs({ status: 500 })).toBeNull();
    expect(retryDelayMs(new Error("x"))).toBeNull();
    expect(retryDelayMs(null)).toBeNull();
  });
});
