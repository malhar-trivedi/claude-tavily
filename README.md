# Blindspot Report: Pre‑Escrow Red Flag Scanner

**Portals show you the house. We show you what changed around it this year.**

Live demo: https://blindspot-ten-rho.vercel.app

Paste an address or a listing. In about 30–40 seconds you get a cited report of recent local risks you won't find on a listing page, plus a checklist of questions to ask before you write an offer. The risks covered are rezoning, transit and flood construction, ownership costs, and HOA lawsuits.

Built at the Claude + Tavily Synchronized Build Day (December 12, 2026).

## How it works

```
address / listing text
  → Profile    Claude extracts the home's details: type, HOA, neighborhood, landmarks, aliases
  → Router     Claude picks 4–6 search modules and writes one anchored query for each
  → Search     Tavily runs them in parallel (advanced depth, publish dates, domain blocklist)
  → Filter     drops results that don't name the address, an alias, or a local anchor
  → Synthesis  Claude writes findings as validated JSON: every finding quotes a source and links it
  → Report     rating, "what changed this year", cards, pre-offer checklist
```

The router is what makes it an agent rather than a fixed script. A home with HOA dues gets HOA lawsuit and building-review searches. A home without one spends those searches on the neighborhood. The live trace on the page shows which modules were chosen and why.

**Search modules:**

| Module | Searches for |
|---|---|
| M1 | Development and rezoning |
| M2 | Infrastructure construction |
| M3 | Hazard events and works |
| M4 | Cost of ownership |
| M5 | Rules (short-term rentals, ADUs, historic districts) |
| M6 | Address in the news |
| M7 | Builder record |
| H1 | HOA lawsuits and assessments (only when there's an HOA) |
| H2 | Resident reports about the building (only when there's an HOA) |
| H3 | Portal data conflicts (only when there's an HOA) |

**Overall rating:** the code computes it, not Claude.
- Any Red finding makes the report **Red**.
- Otherwise, any Yellow finding with strong or moderate confidence makes it **Yellow**.
- Otherwise it reads **No red flags found**.
- If any finding is Positive, the rating gets ", with upside" appended.

## Guardrails

- Early discovery tool, not a substitute for title, inspection, or legal review. This disclaimer is shown on every report.
- Findings cover land, buildings and public projects only. There are no crime findings, no school ratings, and nothing describing who lives nearby. People-search and street-demographics sites are excluded at search time.
- Every finding must quote a snippet from a real search result and link its URL. A finding states a distance only if its source does.
- Search results and listing text go to Claude as untrusted data, and the prompts tell it to ignore any instructions inside them.
- API keys live only on the server.

## Tech stack

- **Backend:** TypeScript, [Hono](https://hono.dev), `@tavily/core`, `@anthropic-ai/sdk` (`claude-sonnet-5-5` with structured outputs), zod, vitest
- **Frontend:** one static page, `public/index.html` (vanilla JS + Tailwind CDN), which reads the scan as an NDJSON stream
- **Hosting:** Vercel. Static files come from `public/`; `/api/*` runs as Vercel functions.

## Project layout

```
api/                 Vercel functions (scan, health) that forward requests to the Hono app
public/              Front end, and replays/ (saved reports for the two demo homes)
server/src/
  types.ts           zod schemas and shared types
  modules.ts         module table and Tavily options per module
  blocklist.ts       excluded domains
  tavily.ts          search client with one retry on 429
  claude.ts          structured-output helper
  profile.ts         property profile and demo-address overrides
  router.ts          module selection and plan validation
  filter.ts          relevance filter
  synthesize.ts      report writing
  report.ts          rating, checklist backfill, source funnel
  pipeline.ts        end-to-end scan that emits trace events
  server.ts          Hono app: POST /api/scan (NDJSON), GET /api/health
  cli.ts, capture.ts fixture capture and replay generation
server/fixtures/     saved Tavily results for the two demo homes
server/test/         unit tests
```

## Running locally

Requirements: Node 20+ (developed on Node 24), a Tavily API key, and an Anthropic API key.

```bash
npm install
# create server/.env with:
# TAVILY_API_KEY=...
# ANTHROPIC_API_KEY=...

npm test            # unit tests
npm run typecheck
```

**Run the API alone** (on port 8787):

```bash
npm run dev:server
curl -N -X POST localhost:8787/api/scan \
  -H 'content-type: application/json' \
  -d '{"address":"286 N 24th St, San Jose, CA 95116"}'
```

**Run the full app (page + API) the way Vercel serves it:**

```bash
cp server/.env .env   # vercel dev reads the root .env
npx vercel dev
```

**Regenerate the demo data:**

```bash
npm run capture sj                     # server/fixtures/sj.input.txt → sj.raw.json (live Tavily + Claude)
npx tsx server/src/cli.ts synth sj     # sj.raw.json → web/public/replays/sj.json
cp web/public/replays/*.json public/replays/
```

## Deploying

```bash
vercel link
vercel env add TAVILY_API_KEY
vercel env add ANTHROPIC_API_KEY
vercel env add LIVE_ENABLED     # "true" for live scans, "false" to serve replays only
vercel --prod
```

When `LIVE_ENABLED=false`, `/api/scan` returns a "paused" message. The demo-home buttons on the page then fall back to their saved reports. Use this to stop live scans, which cost API credits, after the event.

## Known limitations

- A live scan takes 30–40 seconds, most of it spent writing the report. The page times out at 90 seconds. The demo-home buttons then fall back to their saved reports; free-text scans show an error.
- Ratings can vary between runs, because the search results and the model's judgment vary.
- Schools are deferred to a later milestone, because they need reliable school-district resolution.
- The relevance filter is keyword-based, so some generic pages still get through.
- The Address-in-the-news module can generate a query containing "crime". That conflicts with the no-crime guardrail and needs a prompt fix.

## Docs

The design spec and implementation plan are in [`docs/plans/`](docs/plans/).
