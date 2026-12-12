import { describe, it, expect } from "vitest";
import { parseInputFile } from "../src/capture.js";

describe("parseInputFile", () => {
  it("treats a single short line as an address", () => {
    expect(parseInputFile("  286 N 24th St, San Jose, CA 95116\n")).toEqual({
      address: "286 N 24th St, San Jose, CA 95116",
    });
  });
  it("treats multi-line content as listing text, trimmed", () => {
    const r = parseInputFile("\n170 King St\n$1.2M · 2 bd\n  ");
    expect(r).toEqual({ listingText: "170 King St\n$1.2M · 2 bd" });
  });
  it("treats a single long line as listing text", () => {
    const long = "x".repeat(200);
    expect(parseInputFile(long)).toEqual({ listingText: long });
  });
});
