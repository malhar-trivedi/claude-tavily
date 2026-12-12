import { buildProfile } from "./profile.js";
import { routeModules } from "./router.js";
import { runSearch } from "./tavily.js";
import type { ModuleId, Profile, RawResult, RouterPlan } from "./types.js";

export type RawFixture = {
  profile: Profile;
  plan: RouterPlan;
  results: RawResult[];
  errors: { moduleId: ModuleId; message: string }[];
  capturedAt: string;
  timingsMs: { profile: number; route: number; search: number; total: number };
};

export function parseInputFile(text: string): { address?: string; listingText?: string } {
  const t = text.trim();
  if (!t.includes("\n") && t.length <= 120) return { address: t };
  return { listingText: t };
}

export async function captureFixture(input: {
  address?: string;
  listingText?: string;
}): Promise<RawFixture> {
  const t0 = Date.now();
  const profile = await buildProfile(input);
  const t1 = Date.now();
  const plan = await routeModules(profile);
  const t2 = Date.now();
  const settled = await Promise.allSettled(plan.modules.map((m) => runSearch(m.id, m.query)));
  const t3 = Date.now();
  const results: RawResult[] = [];
  const errors: RawFixture["errors"] = [];
  settled.forEach((s, i) => {
    if (s.status === "fulfilled") results.push(...s.value);
    else errors.push({ moduleId: plan.modules[i].id, message: String(s.reason?.message ?? s.reason) });
  });
  return {
    profile,
    plan,
    results,
    errors,
    capturedAt: new Date().toISOString(),
    timingsMs: { profile: t1 - t0, route: t2 - t1, search: t3 - t2, total: t3 - t0 },
  };
}
