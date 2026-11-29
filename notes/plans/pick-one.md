# Pick One — plan — DONE, live Nov 29

Any agent can pick this up: do the steps in order, tick each box, commit + push after each step
(push loop: notes/history.md; rules: notes/owner-rules.md, AGENTS.md). Owner's devices: MacBook (Chrome) + iPhone.

## What it is
For when you don't know what to watch: two title cards side by side, "Which would you rather watch?", tap one,
about 10 rounds (~1 minute), then **3 picks for tonight** with Play. Each pick also teaches MULTIGRID your taste
(it syncs, and The Multigrid Ten uses it). Researched Nov 29: Flickchart (pairwise ranking since 2009), Elo-style
"pick between two" apps, Beli-style ranking apps; Netflix's onboarding "choose a few titles"; recommender research:
pairwise choices take less effort and are more reliable than star ratings for a new user.

## Running cost: $0 a month
- Titles: what MULTIGRID already has (catalog.json, lists.json, similar.json: 418 titles with pictures, genres and
  scores) **plus classics**: the weekly catalog job (GitHub Actions, free on a public repo) also asks JustWatch's
  free popularTitles for all-time popular films and series by decade, 1990s–2010s only (owner, Nov 29: "Cap it
  at 1990": nothing released before 1990), ~400–600 more titles.
- Play/Add: Atlantic, as The Multigrid Ten does. No new service, no key, no account.

## My defaults (each: change it?)
1. **Name:** Pick One (owner's choice).
2. **Ways in:** a "Not sure what to watch? Pick one" card on Home (laptop and phone), and a **Pick One** button in The
   Multigrid Ten row's heading.
3. **The sheet:** full screen; Films / Series / Both at the top (remembers the last); two big backdrop cards (title,
   year, genres, IMDb and RT); tap a card = pick; **Neither** = new pair; **Seen it** on a card = never suggest it.
   One white button rule: the cards are pictures, the controls outlined.
4. **The question:** "Which would you rather watch?" (works for titles you haven't seen).
5. **Rounds:** 10, then "Your picks": 3 titles not shown in the duels, each with Play (Atlantic) and Add (to Series /
   Movies), like the Ten's billboard; **Keep going** = 10 more rounds and new picks.
6. **Pairs:** the first 4 far apart (different genres and decades) to find your broad lean, then narrower (within
   your leading genres: newer vs older, lighter vs darker); each title scored Elo-style; a title appears at most
   once per session.
7. **Picks:** from the winners' "More like this" neighbours (similar.json) and genre leanings, weighted by scores;
   never something in your favourites, part-watched, finished or marked Seen it.
8. **Starting point:** your Series/Movies favourites, part-watched places and finished titles (the Ten's taste),
   so round 1 isn't blind; all of your favourites count (matched through the pool and their similar titles), not
   only the ones in the 308-title catalogue (today's Ten limitation), and the Ten gets that fuller taste too.
9. **Sync:** your Pick One choices and Seen it marks sync with your favourites; The Multigrid Ten's taste then
   agrees on the MacBook and the iPhone.
10. **Classics in the Ten:** the classics feed Pick One only; The Multigrid Ten keeps its current-popular pool
    (so the Ten stays "what's good now").

## Researched (Nov 29)
- Pool today: catalog.json 308 (70 films, 238 series; title, year, kind, genres, image, desc, imdb, imdbVotes, rt),
  lists.json 9 lists / 180 entries, similar.json 60 films + 48 series with neighbours → 418 unique titles with
  pictures; 263 from 2020+, 82 before 2010, 26 before 2000.
- tools/build-catalog.mjs asks JustWatch popularTitles (CA, first 100, a genre filter); a release-year filter per
  decade gives the classics (1990–2019; nothing before 1990). catalog.yml runs it daily.
- src/for-you.js tasteOf counts a favourite only if its title is in catalog.json (so most Atlantic series favourites
  don't shape the Ten); "the taste never leaves the browser" today.
- Sync (src/sync.js) carries favorites, layouts and Continue watching places as keyed items; Pick One adds keyed
  taste items the same way.

## How I'll verify
- Unit tests: pair choice (spread first, then narrowing), Elo updates, picks (excluding favourites/seen, from
  neighbours), taste merge with favourites, classics query/merge.
- Run the catalog job locally: count classics by decade, spot-check a few.
- Real Chrome at 1280 and 390, locally then on multigrid.club, throwaway profiles: Home card → 10 picks → 3 picks
  with Play; Neither/Seen it; Keep going; a second profile synced to the first gets the same taste; the Ten still
  shows; no periwinkle.

## Steps (tick + commit + push each)
- [x] 1. Classics in the catalog job (1990s, 2000s, 2010s; films and series; nothing before 1990) + tests; run it.
- [x] 2. src/pick-one.js: pool, pairs, Elo, picks, taste (with all favourites) + tests.
- [x] 3. The Pick One sheet (laptop + phone), Home card and the Ten's button; Play/Add.
- [x] 4. Sync the taste (Pick One choices, Seen it); the Ten uses the fuller, synced taste.
- [x] 5. Check at 1280 + 390 locally, push, verify live, notes (history, product-map), plan DONE.

## Gotchas found while building
- Classics (step 1): tools/catalog-rows.mjs CLASSIC_QUERIES (1990s/2000s/2010s × films/series: JustWatch filter
  releaseYear {min,max} + objectTypes) and CLASSICS_FROM = 1990; build-catalog.mjs writes them as catalog.json
  `classics` (titles already in `titles` left out), so The Multigrid Ten (reads `titles`) is unchanged. A local run:
  495 classics (285 films, 210 series), earliest 1990. "Popular" is popular in Canada now within each decade
  (Home Alone tops the 1990s in late November).
- "Cap it at 1990" applies to the whole Pick One pool: list/similar titles before 1990 are left out too (owner said
  go without answering; this follows his cap).
- catalog.json is job-owned: after a local run, `git checkout -- catalog.json`.
- src/pick-one.js (step 2): poolOf (catalog titles + classics, ≥1990, with picture and genres; lists/similar
  titles have no genres so they aren't in the pool; similar.json boosts picks next to your winners), genreWeights
  (winner +1, loser −0.5, on top of a base), eloOf, nextPair (4 spread rounds of well-known titles with no
  common genre and different decades, then narrowing to your lean with a decade/score contrast), picksFor (fit
  0.55, rating 0.3, More-like-this 0.25, fame 0.05; different lead genres), mergeTaste (sync).
  A simulated crime/thriller chooser: Forrest Gump vs Cabin in the Woods … The Departed vs Michael Clayton →
  Shutter Island, Memento, Fight Club. Fixture: tests/fixtures/pick-catalog.json (catalog with classics).
- Page (step 3): app.js openPickOne / drawPickOne / pickChoose / pickSeen / pickPlay (TMDB match via
  searchTmdbTitles + bestTmdbMatch → playTitle → Atlantic tile; no match → Find a title), withPickOne (the card
  above the Ten). Taste in localStorage multigrid.pickone.v1 { picks, seen } (+ .kind for Films/Series/Both);
  'multigrid:pickone' event on change. Keep going skips the spread rounds (session.more).
- Change from default 2: only the "Not sure what to watch?" card above The Multigrid Ten (laptop + phone); the
  extra Pick One button in the Ten's heading sat right under it, a duplicate, so it was dropped.
- Test script: scratchpad pk.mjs (Neither, Seen it, 10 rounds, picks, Play → atlantic.bz/watch/<tmdb>/1/1 tile).
  images.justwatch.com is blocked on the test machine (blank card pictures there).
- Sync (step 4): src/sync.js itemsOf carries `tp:<w>|<l>|<at>` (newest 200 choices) and `ts:<key>` (newest 300
  Seen it) items; listsOf returns `taste`; app syncStore reads pickTaste() and writes replacePickTaste (no event,
  no loop); the 'multigrid:pickone' event makes sync push. Two-browser test (scratchpad pksync.mjs): laptop →
  phone in 2 s, phone → laptop in 2 s.
- The Multigrid Ten's taste now = tasteOf over titles + classics (more favourites count) + Pick One's genreWeights
  + Seen it in `seen`; Home redraws when the Pick One sheet closes.

## Verified live (multigrid.club, Nov 29, 1280 + 390)
- Home: "Not sure what to watch?" card above The Multigrid Ten (laptop and phone).
- Laptop: The Boys vs Memento → Neither → Westworld vs Friends → Seen it → … Station Eleven vs Children of Men →
  picks Arrival, Dune, Coherence; Play → atlantic.bz/watch/329865 tile, sheet closed.
- Phone: La La Land vs Harry Potter … Magnolia vs Prisoners → picks Mad Men, Your Mother Your Mother Your Mother,
  Shutter Island.
- Sync: paired laptop and phone; choices and Seen it crossed both ways in about 2 s.
- Not seen here: JustWatch pictures (blocked on the test machine), Atlantic playback.
