import type { RawResult, Report, TraceEvent } from "./types.js";
import { buildProfile } from "./profile.js";
import { routeModules } from "./router.js";
import { runSearch } from "./tavily.js";
import { filterRelevant } from "./filter.js";
import { synthesize } from "./synthesize.js";
import { finalizeReport } from "./report.js";

export async function runScan(
  input: { address?: string; url?: string; listingText?: string },
  emit: (e: TraceEvent) => void,
): Promise<Report> {
  const profile = await buildProfile(input);
  emit({ type: "profile", profile });
  const plan = await routeModules(profile);
  emit({ type: "route", plan });

  const results = await Promise.all(
    plan.modules.map(async (m): Promise<RawResult[]> => {
      try {
        const r = await runSearch(m.id, m.query);
        emit({ type: "search", moduleId: m.id, query: m.query, count: r.length });
        return r;
      } catch (err) {
        emit({
          type: "search",
          moduleId: m.id,
          query: m.query,
          count: 0,
          error: err instanceof Error ? err.message : String(err),
        });
        return [];
      }
    }),
  );
  const retrieved = results.flat();
  const { kept } = filterRelevant(retrieved, profile);
  emit({ type: "filter", retrieved: retrieved.length, relevant: kept.length });

  const synthesis = await synthesize(profile, plan, kept);
  const report = finalizeReport({ synthesis, profile, plan, retrieved: retrieved.length, kept, replay: false });
  emit({ type: "report", report });
  return report;
}
