# Pre‑Escrow Red Flag Scanner: Hackathon Plan v4

Revised after two dry runs: a condo with an HOA (December 11) and a single family home with no HOA (December 12). Both branches produced usable reports.

**What changed in v4:**
* Schools moved to Milestone 2. They need reliable district and assignment resolution, which doesn't fit the build window.
* Raw Tavily results get cached in the first 30 minutes, so the UI is built on fixtures and replays are ready from the start.
* One severity scale, confidence as its own field, and a written rule for the overall rating.
* Recency set per module. Relevance anchors and scopes widened to cover citywide and district findings.
* A fixed module → card mapping and a wireframe for the report.
* Demo: one live run plus one labeled replay, with a timeout fallback.

# 0. Before Kickoff

* [ ] Save the listing text for both homes to `sj.input.txt` and `sf.input.txt`. If the San Jose house is off market, pick a currently listed home on the same few blocks, so "before you offer" holds.
* [ ] Check the Five Wounds council adoption status on the city's hearings page.
* [ ] Check the Tavily credit balance and set an Anthropic workspace spend limit.
* [ ] Confirm the model ID against the docs (`claude-sonnet-5-5` is the current Sonnet in Anthropic's model table; all Claude calls use it).
* [ ] At kickoff, ask what gets submitted at 12:00 and how, and whether starter code is allowed.

# 1. Project Overview

* Event: Claude + Tavily Synchronized Build Day (December 12, 2026)
* Build window: 2.5 hours (9:30 AM kickoff to 12:00 PM submission)
* Concept: a real time "Blindspot Report" that surfaces recent, unstructured, local risks for any home before a buyer writes an offer.
* The app **routes**: it profiles the property first, always scans the area, and adds an HOA scan only when an HOA exists.
* One line pitch: "Portals show you the house. We show you what changed around it this year."

# 2. The Router

1. **Profile the property** from pasted listing text (primary for the demo), a listing URL, or an address:
   * property type, HOA dues, HOA or building name
   * year built, builder or subdivision
   * city, neighborhood names, cross streets, nearest landmarks
   * **water or utility provider** (see lesson 1 in section 5)
2. **Always run the Area Scan** (section 3).
3. **If HOA dues are present:** add the HOA and Building Scan using the association's legal name and all building aliases.
4. **If no HOA:** spend those queries on more area modules.
5. **Claude picks four to six queries** from the module menu based on the profile, and says why in one line per module. Show that reasoning in the trace.

Branch on HOA presence, not property type. Many single family homes sit in planned communities with an HOA.

For the two demo addresses, profile fields that are hard to resolve (such as the water provider) may be hard-coded. Say so if asked.

# 3. Module Menu

Every query is anchored to a neighborhood name, cross street, landmark, plan name, station name, or provider name from the profile.

| # | Module | Recency | Card |
|---|---|---|---|
| 1 | Development and rezoning: proposals, planning items, area plans, height limits | 12 months | Construction & Rezoning |
| 2 | Infrastructure construction: transit, roads, flood works, utility projects, with duration | 12 months | Construction & Rezoning |
| 3 | Hazard events and works: past floods or fires, new hazard maps, protection projects | **none** | Hazards & Costs |
| 4 | Cost of ownership: utility rates, parcel taxes, bond measures, insurer exits | 12 months | Hazards & Costs |
| 5 | Rules: short term rental limits, historic district, permit changes | 12 months | Hazards & Costs |
| 6 | Address in the news: fire, flood, or structural incidents at the exact address (no crime). News search won't find permits or code enforcement, so expect NotFound most of the time. | **none** | Address History |
| 7 | Builder record: defect lawsuits, newer subdivisions only | **none** | Address History |
| H1 | HOA legal name with lawsuit, assessment, insurance | 24 months | HOA & Building |
| H2 | Building name with resident reports (forums and review sites only) | **none**, low confidence | HOA & Building |
| H3 | Portal data conflicts for the building | n/a | Listing vs. Reality |

**Milestone 2 (deferred):** Schools: closures, mergers, and boundary changes in the resolved district. These need reliable district and school assignment resolution, which the San Jose dry run showed is easy to get wrong.

# 4. Dry Run Results

## 4.1 Condo with HOA: 170 King St #502, San Francisco

* Profile: 2 bed, 2 bath, 1,094 sq ft, $1,250,000, HOA about $1,057 per month, built 2007. Aliases: 170 Off Third, 177 Townsend St, 170 Off Third Owners Association.
* **Construction (Yellow, strong):** Caltrain Railyards plan two blocks west, 7 to 8 million sq ft, about 2,500 homes, tower up to 850 feet ([SF YIMBY](https://sfyimby.com/2026/03/deep-dive-into-caltrains-san-francisco-railyards-redevelopment.html)). Environmental review began September 30, 2026, no construction date ([Amsi](https://www.amsires.com/san-francisco-development-projects)).
* **Listing vs. Reality (Info):** soft marketing claims, nothing to debunk. Portals disagree on unit count (107, 150, 198, 202).
* **Resident signals (Info, low):** event day crowds and noise near the ballpark ([Rises](https://rises.co/blog/high-rise-living-on-the-waterfront-in-south-beach)); a 2007 buyer thread on narrow hallways ([SocketSite](https://socketsite.com/archives/2007/03/odeon_and_170_off_third_a_plugged_in_buyers_perspective.html)).
* **HOA and Legal (NotFound):** association is an active nonprofit; no public lawsuits or assessments surfaced. Becomes checklist questions.
* Overall: **Yellow**

## 4.2 Single family, no HOA: 286 N 24th St, San Jose

* Profile: 4 bed, 3 bath, 1,932 sq ft, two story, no HOA. Roosevelt Park area, about four blocks from the future 28th Street/Little Portugal BART station, close to Coyote Creek. Redfin pages disagree on status (one shows $1,098,000, another shows off market). Use pasted listing text for the demo.
* **Rezoning of the home's own neighborhood (Yellow, strong):** the Five Wounds Urban Village Plan update covers the area from King Road to Coyote Creek. Housing capacity would rise from about 2,022 to 8,022 units, with buildings up to 270 feet near the station. The city released the Draft EIR on August 19, 2026, with public comment through October 3 ([City of San José notice](https://www.sanjoseca.gov/Home/Components/News/News/7493/4699), [SF YIMBY](https://sfyimby.com/2026/09/draft-eir-published-for-five-wounds-urban-village-plan-san-jose.html)). Council adoption was expected around the end of 2026; status unconfirmed as of December 12 (verified with Tavily, December 12) ([City of San José](https://www.sanjoseca.gov/your-government/departments-offices/planning-building-code-enforcement/planning-division/citywide-planning/urban-villages/five-wounds-urban-village-plan-update/workshops-hearings)).
* **Transit construction (Yellow, strong):** demolition at the BART station block underway since late June 2026, with tunneling and station work still ahead ([VTA update](https://vtabart.org/wp-content/uploads/2026/08/BSVII-September-Construction-Update-FINAL.pdf), [VTA construction page](https://vtabart.org/construction/)). Years of disruption, then a likely value boost.
* **Flood works (Positive, strong):** Valley Water awarded the Coyote Creek Phase 2 contract on July 24, 2026. Construction runs August 2026 through October 2028 and targets the level of the February 2017 flood ([Valley Water](https://www.valleywater.org/news-events/news-releases/ValleyWaterawardsconstructioncontractfortheCoyoteCreekFloodProtectionProject)). The Roosevelt neighborhood is named in the project area. Flood history is the question to ask.
* **Cost of ownership (Info, scope City):** garbage fees rose 7% for single family homes on July 1, 2026, alongside water and sewer increases ([San José Spotlight](https://sanjosespotlight.com/water-and-garbage-rates-increase-for-san-jose-residents/)).
* **Address history (NotFound).**
* *Schools (deferred to M2):* San Jose Unified voted in March 2026 to close five elementary schools ([NBC Bay Area](https://www.nbcbayarea.com/news/local/san-jose-unified-closes-schools/4058930/)). Not shown in the M1 report.
* Overall: **Yellow, with upside.** Four dated 2026 events, none of them visible on a listing page.

Checklist the app should produce for this home:

1. Did this property flood in February 2017, and is flood insurance required by the lender?
2. What zoning will apply to this block and the adjacent lots under the Five Wounds plan?
3. What are the BART construction hours, truck routes, and street closures for the next few years?
4. Are there open permits or unpermitted work at this address? (from the Address History NotFound)

# 5. Lessons From the Dry Runs

1. **Resolve the jurisdiction before searching.** San Jose has more than one water provider, with different rate changes. The same trap applies to school districts (an Alum Rock query was wrong for this San Jose Unified address), which is why schools moved to M2. Profile first, search second.
2. **Generic queries return junk.** Anchoring to the HOA legal name, the plan name, or the station name returned clean results.
3. **Official sources carry the single family branch.** Transit agency updates, city planning pages, water district releases, and state environmental filings were best. Reddit and review sites added little.
4. **Watch for people search sites.** One result listed residents and an ethnicity breakdown by street. M1 excludes them at search time with `exclude_domains` (up to 150 domains), and the synthesis prompt drops any that slip through. Findings describe land, buildings, and public projects only.
5. **Newest source wins, and dates are shown.** Older articles disagreed with newer ones on timing in both runs.
6. **Listing status goes stale.** Portal pages disagreed on price, size, and whether a home was even for sale.
7. **Wrong place results are common.** Keep the relevance filter (section 6, step 5).
8. **Distances in these dry runs were measured on a map, not found by search** ("two blocks west", "about four blocks"). The app states a distance only when a snippet contains one; say map distances out loud in the demo instead.

# 6. Pipeline

1. **Input:** pasted listing text (primary for the demo), listing URL, or address.
2. **Profile and entity resolution:** one or two Tavily searches plus Claude.
3. **Router:** Claude selects modules and writes anchored queries via tool use / structured output.
4. **Parallel search** with `Promise.allSettled` over `@tavily/core` calls, so one failed query doesn't kill the run. On a 429, wait for `Retry-After` and retry once. Parameter names below are the API's; the JS SDK uses camelCase.

   Defaults for every query:
   ```python
   search_depth="advanced"      # reranked chunks (docs say up to ~800 chars each) = our snippets; 2 credits per query
   chunks_per_source=3
   max_results=6
   country="united states"
   ```
   Per module:
   | Module recency | Setting |
   |---|---|
   | 12 months | `time_range="year"` |
   | 24 months (H1) | `start_date="2024-12-12"` |
   | none (Hazards, Address History, Builder, H2) | omit date filters |
   | Address History | add `topic="news"` and **omit `country`** (country only works with the general topic) |
   | H2 resident reports | `include_domains=[forum and review sites]`, `include_domains_mode="restrict"` |

   Also on every query: `include_published_date=True` (beta: may return null, so the snippet date is the fallback) and `exclude_domains` = social video sites (undated reposts in the Tavily test) plus people search and street demographics sites (list in `server/src/blocklist.ts`).

   **Budget:** one live run ≈ 6 advanced queries × 2 credits + profiling ≈ 14 Tavily credits, and about 6 × 6 × 3 chunks × 800 chars ≈ 25k input tokens for synthesis. Develop and rehearse on fixtures; check your Tavily balance before kickoff.

   Listing URL input: `client.extract(urls=[url], extract_depth="advanced")`; if blocked, fall back to pasted text.

   Not used: `include_answer` (Claude synthesizes), `include_raw_content` (too many tokens), `auto_parameters` (unpredictable cost).

   `source_date` comes from `published_date` when present. Claude takes `event_date` from the snippet text (for example "review period between August 19, 2026 and October 3, 2026"). Findings without an event date go in the cards but not on the timeline.
5. **Relevance filter:** keep a result only if its snippet names the address, an alias, or a profile anchor (neighborhood, landmark, plan name, station name, provider name; the city name alone counts only for the Cost of ownership module). Drop the rest and count them.
6. **Synthesis to validated JSON** (schema below). On a validation failure, retry once, then fall back to the replay.
7. Every `NotFound` card becomes at least one checklist question.

Finding schema:

```
severity:   Red | Yellow | Info | Positive | NotFound
confidence: strong | moderate | low
scope:      Address | Building | Neighborhood | City
card:       Construction & Rezoning | Hazards & Costs | Address History | HOA & Building | Listing vs. Reality
title, event_date, source_date, url, snippet, why_it_matters
```

**Overall rating rule:** any Red → Red. Otherwise, any Yellow with strong or moderate confidence → Yellow. Otherwise "No red flags found". Append ", with upside" if there is any Positive. (Two-Yellow rule dropped: the SF condo has exactly one Yellow and must still rate Yellow.)

# 7. Report Layout

Principle: **lead with the "this year" story, group the evidence by what a buyer acts on, and keep the agent's work visible but secondary.**

```
┌──────────────────────────────────────────────────────────────┐
│ ● YELLOW, with upside    286 N 24th St, San Jose             │
│ 1. Neighborhood rezoning to 270 ft towers near the station   │
│ 2. BART station demolition 4 blocks away, years of work      │
│ 3. Flood protection under construction on Coyote Creek       │
│ Sources: 38 retrieved → 12 relevant → 7 cited                │
├──────────────────────────────────────────────────────────────┤
│ WHAT CHANGED THIS YEAR                                       │
│ ──●──────────●────●─────────●──────────────●──▶ 2026         │
│   Jun        Jul  Jul       Aug            (pending)         │
│   BART demo  Flood Rates    Draft EIR      Council adoption  │
├──────────────────────────────────────────────────────────────┤
│ ┌ Construction & Rezoning ┐ ┌ Hazards & Costs ───────────┐   │
│ │ ▲ Yellow · Neighborhood │ │ ✓ Positive · Neighborhood  │   │
│ │ Five Wounds rezoning    │ │ Coyote Creek flood works   │   │
│ │ Aug 2026 · strong       │ │ Jul 2026 · strong          │   │
│ │ "…King Road to Coyote…" │ │ i Info · City              │   │
│ │ [sfyimby] [sanjoseca]   │ │ Garbage +7%  [spotlight]   │   │
│ └─────────────────────────┘ └────────────────────────────┘   │
│ ┌ Address History ┄┄┄┄┄┄┄┐                                   │
│ ┆ Nothing found in N      ┆                                  │
│ ┆ sources → Checklist #4  ┆                                  │
│ └┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┘                                   │
├──────────────────────────────────────────────────────────────┤
│ PRE‑OFFER CHECKLIST                        [Copy for agent]  │
│ ☐ 1. Did this property flood in Feb 2017? …                  │
├──────────────────────────────────────────────────────────────┤
│ ▸ Agent trace (router picked 5 modules: why…)                │
└──────────────────────────────────────────────────────────────┘
```

1. **Banner:** overall rating, three takeaways (one line each), and the source funnel `retrieved → relevant → cited`. The funnel makes the filtering visible.
2. **What changed this year:** a horizontal timeline of dated events. Clicking a dot scrolls to its finding. Pending or expected events (council adoption) are shown hollow. This answers "isn't this on Redfin already".
3. **Cards**, in a fixed order, findings sorted by severity:
   * Always: Construction & Rezoning, Hazards & Costs, Address History
   * With HOA: HOA & Building
   * With listing text: Listing vs. Reality
   * Each finding row shows a severity pill, scope tag, event date, confidence, one-line title, the snippet (expandable), and citation chips.
   * A `NotFound` card is shown with a dashed border, "Nothing found in N sources", and a link to its checklist question. Never hide it.
4. **Pre‑offer checklist** with a "Copy for agent" button.
5. **Agent trace:**
   * **While running:** the trace is the main view, streaming profile → router decision (modules plus a one-line why each) → queries → result counts. Cards fill in as synthesis completes.
   * **When done:** the trace collapses to a bar at the bottom and the report takes over.
   * Optional: a small "Router picked" chip row under the banner (for example `Rezoning · Transit · Hazards · Costs · Address`). Seeing two addresses side by side with different chips is the visual proof of routing.

Severity colors: Red, Yellow (amber), Info (gray), Positive (green), NotFound (dashed outline, no fill).

# 8. Demo Script (about 2 minutes)

1. Hook: "Portals show you the house. Watch what they leave out."
2. **Live:** run the San Jose house. Narrate the trace: "No HOA, so it's spending its searches on the neighborhood." If it passes about 45 seconds, switch to the replay.
3. Land on the timeline: demolition in June, flood contract in July, draft rezoning EIR in August, council adoption still pending. "Every one of these is from this year. None is on the listing."
4. **Replay (labeled):** the San Francisco condo. "Now it sees HOA dues, so the plan changes." Point to the different router chips, the 850 foot tower, and the portal disagreement on unit count.
5. Show the empty HOA card: "We found nothing, we say so, and it becomes your first question for the agent."
6. Close on the checklist and the "Copy for agent" button. Only if you're ahead of schedule: take an address from a judge.

Two addresses with visibly different traces is the proof that this is an agent and not a fixed script.

# 9. Build Order for 2.5 Hours

1. **0:00 to 0:30:** Tavily client with parameters verified. Profile and router in a script. **Run both addresses and save the raw results to `fixtures/*.json`.**
2. **0:30 to 1:00:** relevance filter and synthesis to validated JSON, developed against the fixtures. Save both synthesized reports as replays.
3. **1:00 to 1:40:** single page UI (banner, cards, citation chips, NotFound state), rendered from the replay JSON.
4. **1:40 to 2:00:** streaming trace and timeline strip.
5. **2:00 to 2:15:** checklist, router chips, wire live mode with a 45 second timeout that falls back to the replay.
6. **2:15 to 2:25:** rehearse twice, no new features.
7. **2:25 to 2:30:** submit (URL, repo, whatever the host asks for at kickoff).

**Stack:** TypeScript backend (Hono + `@tavily/core` + `@anthropic-ai/sdk` + zod), Vite + React + Tailwind frontend. Full task breakdown is in `docs/plans/implementation-plan.md`.

**Gates: don't start the next block until its checklist passes.**

* **After 0:30:**
  * Both fixtures are saved.
  * The SJ and SF routes differ.
  * Every query contains an anchor.
  * The key stories are present (Five Wounds, BART, Coyote Creek, Railyards).
  * **Date check:** at least 4 SJ results carry a readable month and year. If not, the timeline becomes a dated list.
  * A full run takes ≤ 30 s.
* **After 1:00:**
  * Both replays validate.
  * 3 random citations per replay are checked on the real page.
  * The ratings come out Yellow, with upside (SJ) and Yellow (SF).
  * The empty HOA card has a checklist entry.
  * There are no school or crime findings, and no findings about people (resident reports about the building are fine).
* **After 1:40:**
  * Both replays render cleanly.
  * The timeline order is correct.
  * The citation chips open the right pages.
  * The Replay badge is visible.
* **1:40 to 1:50: deploy pass 1** (replays only) to Vercel. This is the guaranteed URL that can be checked later. Never cut it.
* **After 2:15:**
  * The live SJ run finishes in under 45 s three times.
  * A forced timeout and a bad API key both fall back to the replay.
  * The router chips differ between the two addresses.
  * Deploy pass 2 (live) is done, and the production URL works in a private window.

If time runs short, cut in this order: router chips, timeline styling (keep it as a dated list), Rules module, Cost of ownership module.
Stretch only: a Deep Dive button using Tavily research on one finding.

# 10. Guardrails

* Early discovery tool, not a replacement for title, inspection, or legal review. **Shown as a footer on every report.**
* No crime statistics, no incidents involving people, nothing describing who lives nearby.
* Every finding needs a snippet naming the place or a profile anchor, or it is dropped.
* Label cached runs as replays.
* The dry runs used general web search, not Tavily. The 0:00 to 0:30 fixture run is where any differences show up.
* The challenge is hidden until kickoff. **If it doesn't fit, keep:** profile → router → parallel Tavily search → relevance filter → cited JSON report → streaming trace UI, the replay fixtures pattern, and the deploy. **Swap:** the module menu, the card names, and the prompts.
* Search results are untrusted data. Every prompt that includes web or listing text tells Claude to ignore instructions inside it.
* API keys live only on the server (Vercel env vars). Nothing with a `VITE_` prefix, and no key in client code.
* Confirm with the host whether starter code is allowed. Notes, prompts, and query templates are safe either way.

# 11. Milestone 2 (after the hackathon)

* Schools module: resolve the district and the assigned school (district locator pages), then report closures, mergers, and boundary changes. Report changes only, never quality ratings.
* Dynamic water and utility provider resolution, with no hard-coding.
* Permit history from city permit portals where they are public.

# 12. Out of Scope

* County recorder or gated title searches
* Auth, profiles, databases
* Side by side property comparison
