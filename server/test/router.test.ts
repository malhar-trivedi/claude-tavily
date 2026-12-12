import { describe, expect, it } from "vitest";
import { validatePlan } from "../src/router.js";
import { applyOverrides } from "../src/profile.js";
import type { Profile, RouterPlan } from "../src/types.js";

const base: Profile = {
  address: "1 Main St",
  city: "Testville",
  propertyType: "condo",
  hoa: { present: false, dues: null, legalName: null },
  aliases: [],
  yearBuilt: null,
  builder: null,
  neighborhoods: [],
  crossStreets: [],
  landmarks: [],
  waterProvider: null,
  listingText: null,
};
const hoaProfile: Profile = { ...base, hoa: { present: true, dues: null, legalName: "X HOA" } };
const e = (id: string) => ({ id, query: "q", why: "w" }) as RouterPlan["modules"][number];

describe("validatePlan", () => {
  it("drops hoaOnly modules when no HOA", () => {
    const out = validatePlan({ modules: [e("H1"), e("M1")] }, base);
    expect(out.modules.map((m) => m.id)).toEqual(["M1"]);
  });
  it("keeps hoaOnly modules when HOA present", () => {
    expect(validatePlan({ modules: [e("H1")] }, hoaProfile).modules.length).toBe(1);
  });
  it("drops unknown ids", () => {
    expect(validatePlan({ modules: [e("ZZ"), e("M2")] }, base).modules.map((m) => m.id)).toEqual(["M2"]);
  });
  it("caps at 6", () => {
    const ids = ["M1", "M2", "M3", "M4", "M5", "M6", "M7", "H1"];
    expect(validatePlan({ modules: ids.map(e) }, hoaProfile).modules.length).toBe(6);
  });
  it("dedupes ids", () => {
    expect(validatePlan({ modules: [e("M1"), e("M1")] }, base).modules.length).toBe(1);
  });
});

describe("applyOverrides", () => {
  const sj: Profile = { ...base, address: "286 N 24th St, San Jose, CA", neighborhoods: ["roosevelt park"] };
  it("SJ unions neighborhoods without duplicates", () => {
    const out = applyOverrides(sj);
    expect(out.neighborhoods).toEqual(["roosevelt park", "Five Wounds", "Little Portugal"]);
    expect(out.hoa.present).toBe(false);
    expect(out.landmarks).toContain("Coyote Creek");
    expect(out.waterProvider).toBeNull();
  });
  it("matches street line without city", () => {
    expect(applyOverrides({ ...sj, address: "286 N 24th St" }).landmarks).toContain("Coyote Creek");
  });
  it("SF sets hoa legalName and keeps non-null city", () => {
    const out = applyOverrides({ ...base, address: "170 King St #502, San Francisco, CA", city: "SF Bay" });
    expect(out.hoa.legalName).toBe("170 Off Third Owners Association");
    expect(out.hoa.present).toBe(true);
    expect(out.city).toBe("SF Bay");
    expect(out.aliases).toContain("177 Townsend St");
  });
  it("unknown address unchanged", () => {
    expect(applyOverrides(base)).toEqual(base);
  });
});
