import type { Card, ModuleId } from "./types.js";
import { EXCLUDE_DOMAINS } from "./blocklist.js";

export type Recency = "12m" | "24m" | "none";

export const MODULES: Record<
  ModuleId,
  { label: string; card: Card; recency: Recency; hoaOnly: boolean; cityScopeOk: boolean }
> = {
  M1: { label: "Development and rezoning", card: "Construction & Rezoning", recency: "12m", hoaOnly: false, cityScopeOk: false },
  M2: { label: "Infrastructure construction", card: "Construction & Rezoning", recency: "12m", hoaOnly: false, cityScopeOk: false },
  M3: { label: "Hazard events and works", card: "Hazards & Costs", recency: "none", hoaOnly: false, cityScopeOk: false },
  M4: { label: "Cost of ownership", card: "Hazards & Costs", recency: "12m", hoaOnly: false, cityScopeOk: true },
  M5: { label: "Rules", card: "Hazards & Costs", recency: "12m", hoaOnly: false, cityScopeOk: false },
  M6: { label: "Address in the news", card: "Address History", recency: "none", hoaOnly: false, cityScopeOk: false },
  M7: { label: "Builder record", card: "Address History", recency: "none", hoaOnly: false, cityScopeOk: false },
  H1: { label: "HOA legal name: lawsuit, assessment, insurance", card: "HOA & Building", recency: "24m", hoaOnly: true, cityScopeOk: false },
  H2: { label: "Building resident reports", card: "HOA & Building", recency: "none", hoaOnly: true, cityScopeOk: false },
  H3: { label: "Portal data conflicts", card: "Listing vs. Reality", recency: "none", hoaOnly: true, cityScopeOk: false },
};

const H2_DOMAINS = ["reddit.com", "socketsite.com", "yelp.com", "apartments.com"];

function isoDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

/** Pure function of (id, today). */
export function tavilyOptions(id: ModuleId, today: Date): Record<string, unknown> {
  const opts: Record<string, unknown> = {
    searchDepth: "advanced",
    chunksPerSource: 3,
    maxResults: 6,
    includePublishedDate: true,
    excludeDomains: EXCLUDE_DOMAINS,
  };
  if (id === "M6") opts.topic = "news";
  else opts.country = "united states";

  const { recency } = MODULES[id];
  if (recency === "12m") opts.timeRange = "year";
  else if (recency === "24m") {
    const start = new Date(today.getTime());
    start.setUTCFullYear(start.getUTCFullYear() - 2);
    opts.startDate = isoDate(start);
  }
  if (id === "H2") {
    opts.includeDomains = H2_DOMAINS;
    opts.includeDomainsMode = "restrict";
  }
  return opts;
}
