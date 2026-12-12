import { Hono } from "hono";
import { stream } from "hono/streaming";
import { runScan } from "./pipeline.js";
import type { TraceEvent } from "./types.js";

const app = new Hono();

app.get("/api/health", (c) => c.json({ ok: true }));

app.post("/api/scan", (c) => {
  c.header("content-type", "application/x-ndjson");
  return stream(c, async (s) => {
    const write = (e: TraceEvent) => s.write(JSON.stringify(e) + "\n");
    if (process.env.LIVE_ENABLED === "false") {
      await write({ type: "error", message: "Live scanning is paused — try the two demo homes" });
      return;
    }
    try {
      const input = await c.req.json().catch(() => ({}));
      const pending: Promise<unknown>[] = [];
      await runScan(input ?? {}, (e) => {
        pending.push(write(e));
      });
      await Promise.all(pending);
    } catch (err) {
      await write({ type: "error", message: err instanceof Error ? err.message : String(err) });
    }
  });
});

export default app;
export { app };
