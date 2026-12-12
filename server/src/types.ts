import { z } from "zod";

export const MODULE_IDS = ["M1", "M2", "M3", "M4", "M5", "M6", "M7", "H1", "H2", "H3"] as const;
export const CARDS = [
  "Construction & Rezoning",
  "Hazards & Costs",
  "Address History",
  "HOA & Building",
  "Listing vs. Reality",
] as const;
export const SEVERITIES = ["Red", "Yellow", "Info", "Positive", "NotFound"] as const;
export const CONFIDENCES = ["strong", "moderate", "low"] as const;
export const SCOPES = ["Address", "Building", "Neighborhood", "City"] as const;

export const ModuleIdSchema = z.enum(MODULE_IDS);
export const CardSchema = z.enum(CARDS);
export const SeveritySchema = z.enum(SEVERITIES);
export const ConfidenceSchema = z.enum(CONFIDENCES);
export const ScopeSchema = z.enum(SCOPES);

export type ModuleId = z.infer<typeof ModuleIdSchema>;
export type Card = z.infer<typeof CardSchema>;
export type Severity = z.infer<typeof SeveritySchema>;
export type Confidence = z.infer<typeof ConfidenceSchema>;
export type Scope = z.infer<typeof ScopeSchema>;

export const ProfileSchema = z.object({
  address: z.string(),
  city: z.string(),
  propertyType: z.string(),
  hoa: z.object({
    present: z.boolean(),
    dues: z.string().nullable(),
    legalName: z.string().nullable(),
  }),
  aliases: z.array(z.string()),
  yearBuilt: z.number().nullable(),
  builder: z.string().nullable(),
  neighborhoods: z.array(z.string()),
  crossStreets: z.array(z.string()),
  landmarks: z.array(z.string()),
  waterProvider: z.string().nullable(),
  listingText: z.string().nullable(),
});
export type Profile = z.infer<typeof ProfileSchema>;

export const RouterPlanSchema = z.object({
  modules: z.array(z.object({ id: ModuleIdSchema, query: z.string(), why: z.string() })),
});
export type RouterPlan = z.infer<typeof RouterPlanSchema>;

export const FindingSchema = z.object({
  card: CardSchema,
  severity: SeveritySchema,
  confidence: ConfidenceSchema,
  scope: ScopeSchema,
  title: z.string(),
  whyItMatters: z.string(),
  eventDate: z.string().nullable(), // "YYYY-MM" or "YYYY-MM-DD"
  sourceDate: z.string().nullable(),
  url: z.string(),
  snippet: z.string(),
  expected: z.boolean(), // true = future event
});
export type Finding = z.infer<typeof FindingSchema>;

export const SynthesisSchema = z.object({
  findings: z.array(FindingSchema),
  takeaways: z.array(z.string()),
  checklist: z.array(z.object({ question: z.string(), card: CardSchema })),
});
export type Synthesis = z.infer<typeof SynthesisSchema>;

export type Report = Synthesis & {
  profile: Profile;
  plan: RouterPlan;
  rating: string;
  funnel: { retrieved: number; relevant: number; cited: number };
  replay: boolean;
  generatedAt: string;
};

export type RawResult = {
  moduleId: ModuleId;
  query: string;
  title: string;
  url: string;
  content: string;
  score: number;
  publishedDate: string | null;
};

export type TraceEvent =
  | { type: "profile"; profile: Profile }
  | { type: "route"; plan: RouterPlan }
  | { type: "search"; moduleId: ModuleId; query: string; count: number; error?: string }
  | { type: "filter"; retrieved: number; relevant: number }
  | { type: "report"; report: Report }
  | { type: "error"; message: string };
