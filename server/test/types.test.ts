import { describe, it, expect } from "vitest";
import { FindingSchema } from "../src/types.js";

const valid = {
  card: "Hazards & Costs",
  severity: "Red",
  confidence: "strong",
  scope: "Address",
  title: "t",
  whyItMatters: "w",
  eventDate: "2025-03",
  sourceDate: null,
  url: "https://example.com",
  snippet: "s",
  expected: false,
};

describe("FindingSchema", () => {
  it("parses a valid finding", () => {
    expect(FindingSchema.parse(valid).severity).toBe("Red");
  });
  it("rejects an invalid severity", () => {
    expect(FindingSchema.safeParse({ ...valid, severity: "Purple" }).success).toBe(false);
  });
});
