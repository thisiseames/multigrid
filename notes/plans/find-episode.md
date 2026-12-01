# Find the episode — DONE (Dec 1; live)

Any agent can pick this up: do the steps in order, tick each box, commit + push after each step
(push loop: notes/history.md; rules: notes/owner-rules.md, AGENTS.md). Owner's devices: MacBook (Chrome) + iPhone (Chrome).

## What it is
Owner picked it (Dec 1): in a series' X-Ray, describe a scene ("the one where Ross says pivot", "Kendall's birthday
party") and get the episode; Play opens it on the series site, as X-Ray's Episodes list does.

## Running cost: $0 a month
- The show's Fandom wiki search (MediaWiki API, `origin=*`, free, no key): full episode write-ups, quotes, scenes.
- TVmaze episode summaries (already used by X-Ray Episodes) when a show has no wiki.

## Researched (Dec 1)
- TVmaze `singlesearch/shows?q=…&embed=episodes`: every episode's name, season/number, picture, 1–2 sentence
  summary. "couch" finds Friends' "The One With The Cop"; "pivot" doesn't (it's not in the summary).
- friends.fandom.com/api.php?action=query&list=search&srsearch=pivot&origin=* → "The One With The Cop" first.
  Works from a browser (CORS). Page titles on episode wikis are the episode names, so they match TVmaze's.
- X-Ray Episodes (src/episode-list.js, app.js) already lists every episode with Play to the series site.

## My defaults (each: change it?)
1. **Where:** a **Find a scene…** search box at the top of X-Ray's Episodes section (laptop column, phone sheet),
   for any series X-Ray shows episodes for.
2. **Searching:** the show's Fandom wiki first (found by its name, e.g. friends.fandom.com, succession.fandom.com;
   remembered per show), its results kept only when they're episode pages; then TVmaze summaries and titles. Up to 5
   results, best first. Typing pauses 0.4 s before asking.
3. **A result:** "S4 · E12 The One With The Embryos", the episode's picture, and the matching line ("…the quiz…").
   **Play** opens it as the Episodes list does (same series site, same season/episode).
4. **No wiki for a show:** search falls back to the summaries quietly, with a note "Searching episode summaries".
5. **Films:** not included (no per-scene source for films); tell me if you want the film's Fandom/plot search too.

## How I'll verify
- Unit tests: wiki results → episodes (title matching to TVmaze, non-episode pages dropped), summary search ranking.
- Real Chrome at 1280 and 390 locally and on multigrid.club: Friends "pivot" → The One With The Cop; Succession
  "birthday party" → the right episode; a show with no wiki falls back; Play opens the episode.
- The test machine's network blocks some *.fandom.com wikis; those checks run through the reader.

## Steps (tick + commit + push each)
- [x] 1. src/find-episode.js: wiki lookup + result matching, summary search + tests.
- [x] 2. X-Ray Episodes: Find a scene box and results with Play (laptop + phone).
- [x] 3. Check at 1280 + 390 locally, push, verify live, notes (history, product-map), plan DONE.

## Gotchas found while building
- src/find-episode.js wikiSlugs ("The Bear" → thebear, the-bear, bear), wikiSearchUrl (+ reader copy), wikiTitles,
  episodesFromWiki (page titles = TVmaze names; "(episode)"-style suffixes dropped; other pages ignored),
  episodesFromSummaries (word overlap, stop words out), findResults. Tests: tests/find-episode.test.mjs.
- app.js findSceneBox in episodesSection (now given the show's name); wikiEpisodes remembers the wiki per show (''
  = none) and rejects a wiki whose pages aren't this show's episodes. The Fandom search API returns empty snippets,
  so results show the episode summary, not the matching line (change from default 3). Test: scratchpad findep.mjs
  (Friends + Succession on Atlantic, 1280 + 390). The "Failed to fetch" page errors in that test come from the
  Atlantic iframe, not MULTIGRID.
