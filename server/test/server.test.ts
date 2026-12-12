import { describe, expect, it } from "vitest";
import { app } from "../src/server.js";

describe("server", () => {
  it("pauses live scan when disabled", async () => {
    process.env.LIVE_ENABLED = "false";
    const res = await app.request("/api/scan", {
      method: "POST",
      body: "{}",
      headers: { "content-type": "application/json" },
    });
    expect(await res.text()).toContain("paused");
  });
  it("health ok", async () => {
    const res = await app.request("/api/health");
    expect(await res.json()).toEqual({ ok: true });
  });
});
