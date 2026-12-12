import { tavily } from "@tavily/core";
import type { ModuleId, RawResult } from "./types.js";
import { tavilyOptions } from "./modules.js";

/**
 * Returns ms to wait before retrying a 429, or null if the error is not a 429.
 * @tavily/core throws TavilyRequestError { status, body }; only the keyless-limit
 * subclass exposes `retryAfter` (seconds). Response headers are not exposed.
 */
export function retryDelayMs(err: unknown): number | null {
  const e = err as { status?: unknown; retryAfter?: unknown } | null;
  if (!e || e.status !== 429) return null;
  const secs = typeof e.retryAfter === "number" && e.retryAfter >= 0 ? e.retryAfter : 2;
  return Math.min(secs * 1000, 5000);
}

export function getTavilyClient() {
  const apiKey = process.env.TAVILY_API_KEY;
  if (!apiKey) throw new Error("TAVILY_API_KEY is not set");
  return tavily({ apiKey });
}

export async function runSearch(id: ModuleId, query: string): Promise<RawResult[]> {
  const client = getTavilyClient();
  const opts = tavilyOptions(id, new Date());
  const search = () => client.search(query, opts);
  let res;
  try {
    res = await search();
  } catch (err) {
    const delay = retryDelayMs(err);
    if (delay === null) throw err;
    await new Promise((r) => setTimeout(r, delay));
    res = await search();
  }
  return res.results.map((r) => ({
    moduleId: id,
    query,
    title: r.title,
    url: r.url,
    content: r.content,
    score: r.score,
    publishedDate: r.publishedDate ?? null,
  }));
}
