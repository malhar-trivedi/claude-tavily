import { existsSync } from "node:fs";
import { serve } from "@hono/node-server";

const envPath = new URL("../.env", import.meta.url);
if (existsSync(envPath)) process.loadEnvFile(envPath);

const { app } = await import("./server.js");
serve({ fetch: app.fetch, port: 8787 });
console.log("listening on :8787");
