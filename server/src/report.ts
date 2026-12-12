import type { Finding, Profile, RawResult, Report, RouterPlan, Synthesis } from "./types.js";

export function overallRating(findings: Finding[]): string {
  let base = "No red flags found";
  if (findings.some((x) => x.severity === "Red")) base = "Red";
  else if (findings.some((x) => x.severity === "Yellow" && (x.confidence === "strong" || x.confidence === "moderate"))) base = "Yellow";
  return findings.some((x) => x.severity === "Positive") ? `${base}, with upside` : base;
}

export function ensureChecklist(s: Synthesis): Synthesis {
  const covered = new Set(s.checklist.map((c) => c.card));
  const added: Synthesis["checklist"] = [];
  for (const finding of s.findings) {
    if (finding.severity !== "NotFound" || covered.has(finding.card)) continue;
    covered.add(finding.card);
    added.push({
      question: `Ask the agent: ${finding.card} — nothing public found. Any known issues?`,
      card: finding.card,
    });
  }
  return { ...s, checklist: [...s.checklist, ...added] };
}

export function funnel(
  retrieved: number,
  kept: RawResult[],
  findings: Finding[],
): { retrieved: number; relevant: number; cited: number } {
  const urls = new Set(findings.map((x) => x.url.trim()).filter((u) => u !== ""));
  return { retrieved, relevant: kept.length, cited: urls.size };
}

export function finalizeReport(args: {
  synthesis: Synthesis;
  profile: Profile;
  plan: RouterPlan;
  retrieved: number;
  kept: RawResult[];
  replay: boolean;
}): Report {
  const { synthesis, profile, plan, retrieved, kept, replay } = args;
  const checked = ensureChecklist({ ...synthesis, takeaways: synthesis.takeaways.slice(0, 3) });
  return {
    ...checked,
    profile,
    plan,
    rating: overallRating(checked.findings),
    funnel: funnel(retrieved, kept, checked.findings),
    replay,
    generatedAt: new Date().toISOString(),
  };
}
