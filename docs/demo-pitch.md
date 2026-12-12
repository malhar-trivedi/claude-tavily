# Blindspot Report: 2-Minute Demo Pitch

**Before you start:** open https://blindspot-ten-rho.vercel.app in two tabs. Click **SF condo** in tab 2 about 30 seconds before you begin, so its report is ready when you need it.

---

**Hook (10 s)**
"Listing portals show you the house. They don't show you what changed around it this year. Blindspot does, before you write an offer."

**Live run: San Jose house (40 s)**
Click **San Jose house**, then narrate the trace while it streams:

"It starts by profiling the home. This is a single-family house with no HOA, so the agent spends all its searches on the neighborhood. You can see it choose six searches and say why. It's looking for rezoning, BART construction, flood history, ownership costs, rules, and news about the address. Tavily runs all six in parallel. Then we drop anything that doesn't name this address or a local landmark. That's the 'retrieved → relevant' count."

**The report (30 s)**
Scroll to the report:

"Here's what the listing doesn't tell you.
- The whole neighborhood is being rezoned. The Five Wounds plan allows about 8,000 homes and buildings up to 270 feet, and the draft EIR came out in August.
- Demolition has started for a new BART station a few blocks away, so expect years of construction.
- Valley Water is building flood protection on Coyote Creek, which flooded in 2017.

Every one of these is from this year. Each one links its source and quotes it, so you can check it."

**Contrast: SF condo (25 s)**
Switch to tab 2:

"Same tool, different home. This condo has HOA dues, so the agent changed its plan. It added searches for HOA lawsuits and residents' reports about the building, using the association's legal name. Two addresses, two different plans. That's the agent deciding, not a fixed script."

**Close (15 s)**
Show the checklist:

"Everything it found becomes questions for your agent. Copy them with one click. Blindspot is an early-discovery tool, not a replacement for inspection or title review. It's built on Claude and Tavily, and it takes about 30 seconds per home."

---

**If something goes wrong**
- If a run hits the 90-second limit, the San Jose and SF buttons fall back to their saved reports, which are labeled "Replay". Say: "This is a run saved earlier today. Same pipeline."
- Ratings vary from run to run, so read out whatever the banner says rather than promising a color.
- Don't point at the M6 router line (news about the address). Its query can include the word "crime", which is a known fix still to make.
