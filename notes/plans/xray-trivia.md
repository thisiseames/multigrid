# Trivia in X-Ray (films and series) — plan — DONE, live Nov 29

Any agent can pick this up: do the steps in order, tick each box, commit + push after each step
(push loop: notes/history.md; rules: notes/owner-rules.md "Same feature, every place it makes sense", AGENTS.md).

## What it is
A **Trivia** section in film and series X-Ray: 5–8 short behind-the-scenes facts, each tagged by where it comes
from (Casting, Filming, Music, Effects, Writing, Development). E.g. Arrival: "The municipality of Saint-Fabien,
Quebec, doubled for the state of Montana."; Black Doves: "Barton derived the series name from the Black Dove, his
local pub in Brighton."

## Running cost: $0 a month
- Wikipedia (free, no key; X-Ray already uses it): one request for the page's section list and one for the
  production sections' text, only when X-Ray opens, kept for the visit (and in the films cache for a day).
- Series need their Wikipedia page: TVmaze (already used) gives the show's IMDb id; Wikidata (already used) maps
  it to the English Wikipedia page. One extra Wikidata request per series, cached.

## My defaults (each: change it?)
1. **Where:** right after Cast (owner, Nov 29: "it shouldn't go above cast"; was after The story), in film X-Ray and series X-Ray (laptop column and phone sheet). Also for
   trailers on YouTube tiles, since those open the same X-Ray.
2. **Sections read:** Production and its parts: Development, Writing, Casting, Filming / Principal photography,
   Design, Visual effects, Music, Post-production (not Plot, Release, Reception, Box office).
3. **Which sentences:** ones that carry a fact (a place, a number or date, a named person or company, or phrases
   like "doubled for", "named after", "derived", "originally", "improvised", "insisted", "replaced", "real",
   "first time"); not sentences about announcements, schedules or "was cast as" lists. Up to 8, spread across
   sections (at most 2 per section), in the page's order; each trimmed to one sentence, references removed.
4. **Look:** a list of short facts with a small grey tag (FILMING, CASTING…), no expand/collapse; "From
   Wikipedia" credit at the end, like the other sources.
5. **No section** when the page has no production text or fewer than 2 facts pass.

## Researched (Nov 29)
- Wikipedia action=parse with prop=sections lists them (Dune: Part Two → Production, Development, Writing,
  Casting, Filming, Visual effects, Music; Arrival → Development and pre-production, Filming, Visual effects,
  Music and soundtrack; Black Doves → Production). prop=text&section=N gives the HTML: strip <style> and <sup>
  reference marks first (Dune's Casting section starts with an image-layout stylesheet). CORS: origin=*.
- Film X-Ray already has the page: film.wiki (from Wikidata) → filmSummary(film.wiki). Series X-Ray uses
  TVmaze's summary and has no Wikipedia page yet.
- Wikimedia answers this cloud test browser with 429: test scripts route en.wikipedia.org and query.wikidata.org
  through Node (scratchpad fxshot.mjs/yx.mjs pattern).

## How I'll verify
- Unit tests with saved Wikipedia answers (Arrival, Black Doves, Dune: Part Two): section choice, sentence
  picking (the Saint-Fabien and Black Dove pub facts in; reference marks, stylesheet text and cast-list
  sentences out), at most 2 per section, at most 8.
- Real Chrome at 1280 and 390, locally then on multigrid.club: Arrival (atlantic.bz/watch/329865) and Dune: Part
  Two (693134) show Trivia after The story; a Black Doves tile (series) shows it; a YouTube trailer tile's X-Ray
  shows it; a title without production text shows no section; no periwinkle.

## Steps (tick + commit + push each)
- [x] 1. src/trivia.js: section list/text URLs, production-section pick, fact sentences; tests with saved pages.
- [x] 2. Film X-Ray: Trivia after The story (film.wiki).
- [x] 3. Series X-Ray: Wikipedia page via TVmaze IMDb id → Wikidata; Trivia after The story.
- [x] 4. Check at 1280 + 390 locally, push, verify live, notes (history, product-map), plan DONE.

## Gotchas found while building
- Source changed from the plan's two parse requests to ONE plain-text extract (prop=extracts&explaintext=1&
  exsectionformat=wiki): headings come as "== Production ==" lines and reference marks/stylesheets are already
  gone. src/trivia.js: wikiTextUrl, productionSections, triviaFacts (≤2 per tag; 5 when the page has one kind of
  section, as many series do), extractOf. Sentences of 6–45 words.
- Saint-Fabien isn't in the extract as its own sentence (only "…with Saint-Fabien serving as Montana", inside a
  longer one): Arrival's facts are the 56-day shoot, the real house used as Banks's home, the novella, etc.
- Fixtures: tests/fixtures/trivia-{arrival,black-doves,dune-2}.json. Wikipedia rate-limits this machine: the dump
  script (scratchpad trdump.mjs) waits and retries.
- Code: app.js triviaSection(wiki, imdb) (next to playReplay): hidden until ≥2 facts; film X-Ray passes film.wiki,
  series X-Ray passes show.imdb (parseShow in src/xray.js now keeps TVmaze's externals.imdb) → articleQuery
  (Wikidata) → page. Cached in filmsCached (article:<imdb>, trivia:<page>). Trailer tiles get it through xrayShow.
- Sentences opening with a pronoun or "The site/scene…" are dropped (they lean on the sentence before).
- Test script: scratchpad trx.mjs (films via Atlantic links; Wikimedia through Node with 429 retries) + yx.mjs
  trailer case for a series. "Failed to fetch" page errors there come from hosts blocked on the test machine
  (Matchora, Atlantic's player), not Trivia.

## Verified live (multigrid.club, Nov 29, 1280 + 390)
- Arrival (atlantic.bz/watch/329865): Scores, The story, Trivia (novella, spec script, 56-day shoot, the real house used
  as Banks's home, the alien script, Jóhannsson's score…), Extras, Music in this film, Cast, More like this; phone too.
- Dune: Part Two (693134): Trivia after The story (Budapest start, Hungexpo sets, 22 months of effects, UAE, costumes).
- Black Doves (series, via its trailer on a YouTube tile): Trivia (the Black Dove pub, filming in London) — laptop and
  phone.
- No-production pages: unit test (no section). Wikimedia goes through Node in these checks (429 on the test browser).
