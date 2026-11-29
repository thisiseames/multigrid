# Topic feeds in Reels — plan (owner said go Nov 29; building)

Any agent can pick this up: do the steps in order, tick each box, commit + push after each step
(push loop: notes/history.md; rules: notes/owner-rules.md, AGENTS.md). Owner's devices: MacBook (Chrome) + iPhone (Chrome).

## What it is
Owner said "plan it" (Nov 29): type a topic in the Reels menu ("Raptors highlights", "Man Utd goals", "Drake") and get
a vertical feed of YouTube Shorts about it, searched live each time it opens. Save a topic and it becomes a Reels row.

## Running cost: $0 a month
- YouTube's search page read through r.jina.ai, as Music videos already does. No key, no account.

## Researched (Nov 29)
- One search for "<topic> #shorts" through the reader returns ~25 Shorts (`shortsLockupViewModel`: video id, title,
  "12K views") plus ~20 normal videos with dates. **Shorts come without an upload date**, and the results mix this
  week's with old hits (a 2024 playoff Short showed up for "Raptors highlights"). So the order is YouTube's own
  (relevance), not strictly newest.
- youtube-channel.js readYouTubeSearch reads `videoRenderer` only → add the Shorts lockups.
- The SHORTS feed player (players.js shortsFeedPlayer) plays a list of Short ids in the vertical scroller; watched
  Shorts already go to the back (shorts.js, multigrid.shortsseen.v1).
- Reels menu rows (TikTok Following, SHORTS, Bluesky, saved Reels) with + beside; Vertical Room on the laptop.

## My defaults (each: change it?)
1. **Search box** at the top of the Reels menu: "Search Shorts…". Enter opens the feed straight away (laptop: the
   Vertical Room; phone: the vertical column as SHORTS does today).
2. **Save:** a ☆ in the feed's tile strip / phone sheet saves the topic as a Reels row (under Bluesky). Rows can be
   moved up/down and removed like other Reels, and have the + beside. Saved topics sync.
3. **What's in the feed:** the Shorts YouTube returns for the topic, in YouTube's order; watched ones go to the back;
   Shorts with view counts under 1,000 left out (mostly spam/reuploads). Each search is fresh; kept 10 minutes.
4. **Freshness:** the search asks YouTube for this week's results first ("this week" filter) and falls back to all
   results if that gives fewer than 10 Shorts. Not strictly newest-first (Shorts have no date on the page).
5. Shorts only — TikTok search needs a login.

## How I'll verify
- Unit tests: reading Shorts from a saved search page (ids, titles, views), the view filter, saved topics + sync.
- Real Chrome at 1280 and 390, locally and on multigrid.club: search "Raptors highlights" → feed opens with real
  Shorts; save it → Reels row → reopens; + beside; remove; phone opens in the column. YouTube can't play on the test
  machine (stand-in), so checked by the Short ids handed to the player.

## Steps (tick + commit + push each)
- [x] 1. Read Shorts from the search page + the topic feed's list (filter, this-week fallback) + tests.
- [x] 2. `shortsearch:<topic>` source → the existing Shorts scroller; search box in the Reels menu.
- [x] 3. Save as a Reels row (☆), rows up/down/remove/+, sync.
- [ ] 4. Check at 1280 + 390 locally, push, verify live, notes (history, product-map), plan DONE.

## Gotchas found while building
- Step 1: youtube-channel.js readYouTubeSearchShorts (shortsLockupViewModel → id, title, "12K views", "1d ago");
  src/topic-feeds.js topicSearchUrl (sp=EgIIAw%253D%253D — double-encoded through the reader; passed that way the
  Shorts also carry their age, single-encoded they don't), viewCount, topicShorts (≥1,000 views; newest first and
  ≤30 days when ages are known, unless fewer than 10 remain), saved topics (multigrid.topics.v1). The "this week"
  filter doesn't actually limit Shorts (a 6-month-old one still comes) — the 30-day cut does.
- Steps 2–3: sources.js `shortsearch:<topic>` → kind youtubeshorts, shorts: { topic } (so it goes to the Vertical Room
  on the laptop and the vertical column on the phone like SHORTS). players.js searchTopicShorts (one search, kept 10
  min) fills shortsFeedPlayer's single "topic" channel; watched Shorts still go to the back. Reels menu: reelsSearchBox
  (Enter opens; ☆ saves). Change from the plan: a saved topic is a favourite in REELS (input shortsearch:<topic>), not
  a separate list — so it syncs, moves, removes and gets the + like any Reel, and the separate topics store was
  dropped. reelFavorites includes topic favourites; the row says "Shorts search · live". Test: scratchpad topic.mjs.
