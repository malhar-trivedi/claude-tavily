import { MODULES } from "./modules.js";
import type { Profile, RawResult } from "./types.js";

const norm = (s: string): string =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

const KEYWORDS = new Set(["Plan", "Village", "Station", "Project", "Railyards"]);

/** Capitalized multi-word phrases in a query that contain a plan/station keyword. */
export function queryAnchors(query: string): string[] {
  const words = query.split(/\s+/).filter(Boolean);
  const out: string[] = [];
  let run: string[] = [];
  const flush = () => {
    if (run.length >= 2 && run.some((w) => KEYWORDS.has(w))) {
      // trim the run to end at the last keyword
      let end = run.length;
      while (end > 0 && !KEYWORDS.has(run[end - 1]!)) end--;
      out.push(run.slice(0, end).join(" "));
    }
    run = [];
  };
  for (const w of words) {
    if (/^[A-Z][\p{L}'’-]*$/u.test(w)) run.push(w);
    else flush();
  }
  flush();
  return out;
}

function profileAnchors(p: Profile): string[] {
  const street = p.address.split(",")[0]!.trim();
  return [
    street,
    ...p.aliases,
    p.hoa.legalName ?? "",
    ...p.neighborhoods,
    ...p.crossStreets,
    ...p.landmarks,
    p.waterProvider ?? "",
  ]
    .map((a) => norm(a.trim()))
    .filter((a) => a.length > 0);
}

export function filterRelevant(
  results: RawResult[],
  profile: Profile,
): { kept: RawResult[]; dropped: RawResult[] } {
  const base = profileAnchors(profile);
  const city = norm(profile.city.trim());
  const kept: RawResult[] = [];
  const dropped: RawResult[] = [];
  for (const r of results) {
    const text = norm(`${r.title} ${r.content}`);
    const anchors = [...base, ...queryAnchors(r.query).map(norm)];
    const anchorHit = anchors.some((a) => text.includes(a));
    const cityHit = city.length > 0 && text.includes(city) && MODULES[r.moduleId].cityScopeOk;
    (anchorHit || cityHit ? kept : dropped).push(r);
  }
  return { kept, dropped };
}
