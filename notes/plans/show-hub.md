# Show hub (The Walking Dead first) — DONE (Dec 1; live)

Any agent can pick this up: do the steps in order, tick each box, commit + push after each step
(push loop: notes/history.md; rules: notes/owner-rules.md, AGENTS.md). Owner's devices: MacBook (Chrome) + iPhone (Chrome).

## What it is
Owner (Dec 1): "Currently watching The Walking Dead. Come back with a plan on how to [make] a Walking Dead hub on MG."
A **hub** is one page for a show you're watching: where you are, everything around the episode you're on, the
whole universe in order — all **spoiler-safe** (nothing past the episode you're on). Built for any series in your
SERIES folder (parity rule); The Walking Dead is the first one it's checked on.

## Running cost: $0 a month (TVmaze, the show's Fandom wiki, YouTube search and Apple Podcasts search — all free,
no key; the Reader; existing X-Ray pieces)

## Researched (Dec 1)
- TVmaze: The Walking Dead (id 73) — 177 episodes, 11 seasons. Already used by X-Ray Episodes.
- Wikidata franchise (X-Ray "This saga", src/franchise.js): the TWD universe — Fear the Walking Dead, World Beyond,
  Tales, Dead City, Daryl Dixon, The Ones Who Live — with release / story order.
- walkingdead.fandom.com: full episode write-ups and character pages; its search answers (used by Find the episode).
  The MediaWiki API can read up to 50 pages in one ask (cast lists of the episodes you've watched).
- YouTube: AMC's **Inside The Walking Dead** (one behind-the-scenes video per episode) — found by a search per
  episode ("Inside The Walking Dead season 4 episode 7").
- Apple Podcasts: **The Ones Who Watch — a chronological rewatch** of the TWD universe (episode-by-episode).
- Already in MULTIGRID: Season recaps, Episodes + Find the episode, Music in this episode, Extras, This saga,
  Follow a story (Reader), Shorts topic feeds, Continue watching (your place per episode).

## My defaults (each: change it?)
1. **Opening it:** a **Hub** button at the top of the show's X-Ray, on its SERIES favourite's card, and a "The
   Walking Dead hub" card in Continue watching on Home. Laptop: a full page in Home's place (the wall keeps playing
   behind, like Home; **Watch** returns to it). Phone: a full-screen sheet.
2. **Spoiler line:** the hub knows the episode you're on (the tile / Continue watching). Nothing after it is shown:
   no later episode names or pictures, no characters you haven't met, no "dies"/"returns". A **Show everything**
   switch (off) lifts the line.
3. **Top:** big show art, "You're on S4 · E7 *Dead Weight*", **Continue** (opens it where you left off), and your
   progress through the whole show: "46 of 177 · 34% · about 99 hours left".
4. **Before you press play:** a 1-minute *Previously on* (the episode before's summary) and the season recap video
   if you're starting a season.
5. **After you watch:** for the episode you just finished: **Inside The Walking Dead** (AMC's behind-the-scenes for
   that episode), the **rewatch podcast's episode** on it (The Ones Who Watch, plays in the podcast dock), **Music
   in this episode**, and **Find a scene**.
6. **Characters you've met:** photos and names of the characters who've appeared up to your episode (from the
   wiki's episode cast lists), most appearances first. Tap one → their actor and the episodes you've watched them
   in. No bios and no alive/dead (a wiki bio covers the whole show, so it would spoil).
7. **The universe:** every TWD show and film in **story order** (with the release-order switch from This saga),
   where they branch off ("Fear the Walking Dead starts during TWD S1"), your progress on each, Play.
8. **Episodes:** every season you've reached, with your watched ticks (later seasons show as "Season 5 · 16
   episodes", no names).
9. **News and clips (spoilers likely):** Reader articles on the show (Follow a story's matching on "Walking Dead")
   and a Shorts feed of it — both behind the spoiler switch, off by default, because they're mostly about the
   newest spin-offs.
10. **Any show:** every SERIES favourite gets the same hub; sections a show has no source for simply don't show
    (no rewatch podcast, no Inside-the-episode videos, no wiki → no characters).

## How I'll verify
- Unit tests: the spoiler line (what's after your episode is hidden in every section), progress maths, the
  universe's story order with your place, characters from wiki cast lists up to an episode, matching an
  Inside-the-episode video and a podcast episode to S/E.
- Real Chrome at 1280 and 390, locally and on multigrid.club: The Walking Dead at S4 E7 — no S4 E8+ names or
  characters anywhere, Continue opens S4 E7 at your place, Inside The Walking Dead and the podcast episode for S4 E6
  play, the universe shows Fear TWD branching from S1, Show everything reveals the rest. A second show (Succession)
  for the parity check. YouTube can't play on the test machine (stand-in): checked by video ids.

## Steps (tick + commit + push each)
- [x] 1. src/show-hub.js: spoiler line, progress, characters from cast lists, video/podcast matching + tests.
- [x] 2. The hub page (laptop full page, phone sheet): top, before/after, episodes, universe.
- [x] 3. Characters you've met (wiki cast lists, 50 pages per ask, cached a week).
- [x] 4. Inside-the-episode videos and the rewatch podcast episode; News and clips behind the spoiler switch.
- [x] 5. Ways in (X-Ray Hub button, SERIES card, Home's Continue watching card).
- [x] 6. Check at 1280 + 390 locally, push, verify live, notes (history, product-map), plan DONE.

## Gotchas found while building
- src/show-hub.js: hubPlace, visibleSeasons/isAfter (the spoiler line), timeLeft, parseEpisodePage (Fandom {{Episode}}
  infobox season/number + "[[Actor]] as [[Page|Name]]" in cast / Starring sections; co-stars and uncredited out),
  charactersUpTo, episodeCodes (S4E7, S04E07, 4x07, 4.07, Season 4 Episode 7, S:4…E:7, 407), pickInside, pickPodcasts.
  Tests: tests/show-hub.test.mjs.
- Changes from the plan: (5) the podcast is any show's coverage from Apple's episode search, not The Ones Who Watch
  (only 6 episodes); (7) release order only and no "branches off" points (no free source for those; a story order
  needs a hand-checked list) and after-shows left out; the hero poster is the season you're on (TVmaze's show
  picture is the newest season's and shows later characters). Characters show only where the wiki has cast lists
  (TWD yes; Succession no — the section hides). franchise.js now also reads P8345 ("part of the media franchise"),
  which is how TWD is linked.
- app.js findSceneBox takes an onPlay (the hub plays through hubPlay). The hub reuses exactShow / tvmaze / episodeLink
  / switchEpisode / songsSection / franchiseSection / recapsFor / searchEpisodes / readYouTubeSearch.
- Test: scratchpad hubtest.mjs (TWD at S4 E7 and Succession at S3 E8, 1280 + 390; Wikidata routed through Node — the
  test browser can't reach it). On the test machine requests to *.fandom.com hang before the reader fallback, so
  podcasts/characters can take ~30–60 s there; on the owner's network the direct asks answer.
- Follow-up (owner, Dec 1: The Oath / Red Machete had no posters or IMDb ratings): app.js franchiseTvmaze (exact-title
  TVmaze match) → poster for shows without an IMDb number, and a TVmaze-labelled rating only when IMDb has none;
  imdbScore retried without the year when the entry's IMDb number matches (Wikidata's TWD year is 2003);
  franchiseTmdbChecked before Add to Series (The Oath isn't on TMDB → a message instead of a dead link). Same list in
  X-Ray's This saga.
