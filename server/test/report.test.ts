import { describe, expect, it, vi, afterEach } from "vitest";
import { ensureChecklist, finalizeReport, funnel, overallRating } from "../src/report.js";
import type { Card, Confidence, Finding, Profile, RawResult, RouterPlan, Severity, Synthesis } from "../src/types.js";

function f(severity: Severity, confidence: Confidence = "strong", url = "", card: Card = "Hazards & Costs"): Finding {
  return {
    card, severity, confidence, scope: "Address", title: "t", whyItMatters: "w",
    eventDate: null, sourceDate: null, url, snippet: "s", expected: false,
  };
}
const notFound = (card: Card) => f("NotFound", "low", "", card);
const raw = (i: number): RawResult => ({
  moduleId: "M1", query: "q", title: "t", url: `https://x.test/${i}`, content: "c", score: 1, publishedDate: null,
});
const profile = { address: "1 Main St" } as Profile;
const plan: RouterPlan = { modules: [] };

describe("overallRating", () => {
  it("Red wins", () => expect(overallRating([f("Red"), f("Yellow")])).toBe("Red"));
  it("Yellow with upside", () => expect(overallRating([f("Yellow"), f("Positive")])).toBe("Yellow, with upside"));
  it("Yellow ignores Info", () => expect(overallRating([f("Yellow"), f("Info")])).toBe("Yellow"));
  it("moderate Yellow counts", () => expect(overallRating([f("Yellow", "moderate")])).toBe("Yellow"));
  it("low Yellow does not count", () => expect(overallRating([f("Yellow", "low"), f("Info")])).toBe("No red flags found"));
  it("upside only", () => expect(overallRating([f("Info"), f("Positive")])).toBe("No red flags found, with upside"));
  it("empty", () => expect(overallRating([])).toBe("No red flags found"));
});

describe("ensureChecklist", () => {
  it("adds entry for NotFound card", () => {
    const out = ensureChecklist({ findings: [notFound("Address History")], checklist: [], takeaways: [] });
    expect(out.checklist[0].card).toBe("Address History");
    expect(out.checklist[0].question).toBe("Ask the agent: Address History — nothing public found. Any known issues?");
  });
  it("does not duplicate an existing entry, nor mutate input", () => {
    const input: Synthesis = {
      findings: [notFound("Address History"), notFound("Address History")],
      checklist: [{ question: "Q?", card: "Address History" }],
      takeaways: [],
    };
    const out = ensureChecklist(input);
    expect(out.checklist).toEqual([{ question: "Q?", card: "Address History" }]);
    const out2 = ensureChecklist({ findings: [notFound("HOA & Building"), notFound("HOA & Building")], checklist: [], takeaways: [] });
    expect(out2.checklist).toHaveLength(1);
    expect(input.checklist).toHaveLength(1);
  });
});

describe("funnel", () => {
  it("counts unique non-empty urls", () => {
    const kept = Array.from({ length: 12 }, (_, i) => raw(i));
    const findings = [
      ...Array.from({ length: 7 }, (_, i) => f("Info", "strong", `https://a.test/${i}`)),
      f("Info", "strong", "https://a.test/0"),
      f("NotFound", "low", ""),
    ];
    expect(funnel(38, kept, findings)).toEqual({ retrieved: 38, relevant: 12, cited: 7 });
  });
});

describe("finalizeReport", () => {
  afterEach(() => vi.useRealTimers());
  it("truncates takeaways, sets rating, funnel, timestamp", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-12T00:00:00Z"));
    const synthesis: Synthesis = {
      findings: [f("Red", "strong", "https://a.test/1"), notFound("Address History")],
      takeaways: ["1", "2", "3", "4", "5"],
      checklist: [],
    };
    const r = finalizeReport({ synthesis, profile, plan, retrieved: 10, kept: [raw(1), raw(2)], replay: true });
    expect(r.takeaways).toEqual(["1", "2", "3"]);
    expect(r.rating).toBe("Red");
    expect(r.funnel).toEqual({ retrieved: 10, relevant: 2, cited: 1 });
    expect(r.checklist[0].card).toBe("Address History");
    expect(r.replay).toBe(true);
    expect(r.profile).toBe(profile);
    expect(r.generatedAt).toBe("2026-12-12T00:00:00.000Z");
  });
});
