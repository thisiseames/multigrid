# Film X-Ray parity: music, extras, More like this — plan — DONE, live Nov 28

Any agent can pick this up: do the steps in order, tick each box, commit + push after each step
(push loop: notes/history.md; rules: notes/owner-rules.md "Same feature, every place it makes sense").


## What it is
Film X-Ray gets what series X-Ray already has:
1. **Music in this film**: every song Tunefind lists for the film, with the scene line and Play.
2. **Extras**: behind the scenes, cast interviews and featurettes for any film (today: only the trailer).
3. **More like this**: similar films with scores and Play (today: none for films).

## Running cost: $0 a month
- Music: Tunefind via r.jina.ai (free reader, ~20 reads/min): 1–3 reads the first time a film's X-Ray
  opens (finding the film's page; see default 4), kept for the visit. Play: as for episodes (checked
  YouTube search via r.jina.ai, MusicBrainz fallback).
- Extras: one YouTube search read via r.jina.ai per film when its X-Ray opens, kept for the visit; films
  the extras job already covers (Top 10s, Today) use extras.json with no read.
- More like this: JustWatch's free GraphQL API (no key) answers servers but not browsers (no CORS header),
  so a weekly job (inside guide.yml, like similar.json for series) builds similar films for every film
  MULTIGRID shows (the Multigrid Ten catalogue, the Top 10s, the IMDb/RT lists, Today's movies). Films
  outside that set use Wikidata (free, already used by film X-Ray): "More from <director>" and
  "More with <lead actor>". GitHub Actions minutes are free on a public repo.
- At a limit: a section just doesn't show; the rest of X-Ray is unaffected.

## My defaults (each: change it?)
1. **Order in film X-Ray:** hero, Scores, The story, Extras (trailer first, then the new videos), Music in
   this film, Cast, More like this last, the same order as series.
2. **Music in this film:** up to 30 songs; Play like an X-Ray trailer; "Songs from Tunefind" credit.
3. **Extras:** up to 4 videos whose title names the film (as a phrase) and says behind the scenes /
   making of / featurette / interview / cast / press; no reviews, reactions, explained, theories,
   "ending"; nothing for a sequel or another film (e.g. Part Three under Part Two). Play like trailers.
4. **Finding the film on Tunefind:** its name + release year ("dune-part-two-2024"), then the year
   before (Tunefind files Challengers under its 2023 premiere), then "-us"; first page found wins, else no
   section.
5. **More like this (job films):** up to 5, like series: poster/backdrop, title, year, IMDb/RT scores;
   tap → Play in Atlantic (or open it if saved). **Other films:** "More from <director>" (up to 6) and
   "More with <first-billed actor>" (up to 6) from Wikidata, newest first, playable in Atlantic.
6. Job: the film part runs in build-similar.mjs (one combined similar.json, a films section), about weekly
   per film, at most 60 films a run.

## Researched (Nov 28)
- Tunefind film pages via r.jina.ai: /movie/dune-part-two-2024 = 25 songs; /movie/challengers-2023 = 37
  songs (Challengers-2024 is a 404); same layout as episode pages (songs between the "# … Soundtrack"
  title and "## Music Details"; a missing film is the "# 404!" page).
- YouTube search via r.jina.ai for "Dune Part Two behind the scenes interview": Vanity Fair cast test,
  IGN cast Q&A, cast interviews, Denis Villeneuve interviewed by Christopher Nolan, plus clutter
  ("Abu Dhabi", "Accessories") that the film-name rule removes, and a Part Three video default 3 drops.
- JustWatch GraphQL `similarTitles` for Dune: Part Two → Dune, Dune: Part Three, Sicario, Conclave,
  Wicked: For Good, Dune: Prophecy. Works from servers; browsers are refused (no Access-Control-Allow-Origin).
  JustWatch's own film web page lists unrelated "watch for free" titles: not usable.
- catalog.json has 70 films; Top 10s, lists.json and movies.json add more (the job set).
- Wikidata already gives film X-Ray the director and cast with TMDB numbers (Atlantic links).

## How I'll verify
- Unit tests with saved pages/answers: Tunefind film page songs and the year/"-us" fallback, the extras
  title rules (Part Three excluded, clutter excluded), the similar films parse, director/actor rows.
- Run the job locally on 5 films; spot-check their similar films by eye.
- Real Chrome at 1280 and 390, locally then on multigrid.club, throwaway profiles: Dune: Part Two
  (atlantic.bz/watch/693134) → X-Ray shows Extras with new videos, Music in this film with Play, More like
  this (Dune, Sicario, Conclave…); Challengers (937287) finds its 2023 Tunefind page; a film outside the
  job set shows "More from <director>"; Play works (stand-in for YouTube); no periwinkle.
- Not testable here: real YouTube / Atlantic playback.

## Steps (tick + commit + push each)
- [x] 1. Music in this film: Tunefind film pages (src/episode-music.js grows a film path) + section.
- [x] 2. Film extras: YouTube search via r.jina.ai with the rules above, merged with the trailer.
- [x] 3. More like this for films: job (build-similar.mjs films section, guide.yml) + Wikidata
       director/actor rows; section in film X-Ray.
- [x] 4. Check at 1280 + 390 locally, push, verify live, notes (history, product-map), plan DONE.

## Gotchas found while building
- Wikimedia (Wikidata and Wikipedia) answers this cloud test machine's browser with 429, so film X-Ray
  (which needs Wikidata) falls back to the bare site name here. Test scripts pass query.wikidata.org and
  en.wikipedia.org through Node (ctx.route + fetch with a User-Agent): scratchpad filmx.mjs pattern.
  Owner's own address is not rate-limited the same way. Not changed: film X-Ray still needs Wikidata.
- Tunefind artist link texts can carry a trailing comma ("Judy Loman,"); stripped.
- Film extras: a search page lists the same video under its chapter names too ("Abu Dhabi", "Intro"); a video counts if any of its labels names the film. Transcript snippets also appear as link text (long, lowercase start): skipped. A mix of 2 featurettes + 2 interviews. YouTube's results vary between reads (the Warner Bros featurettes were in one read and not the next).
- More like this: the job (build-similar.mjs) now writes similar.json { shows, films }; films = catalog + Top 10s + lists + movies.json (132 on Nov 28), year-checked (±1) against JustWatch's match. A local 5-film run: Arrival → Blade Runner 2049, Minority Report, Sicario, Dune, The Martian.
- Fallback rows: "More from <director>" (directorWorksQuery: other films by the same Wikidata director with a TMDB number) and "More with <lead>". Wikidata has no billing order, so the lead is the first cast member named in the film's Wikipedia summary (Dune: Part Two → Timothée Chalamet, not the more famous Charlotte Rampling).
- Wikimedia images (posters, cast photos) also 429 in this cloud browser, so screenshots here show blank posters; they load on the owner's devices.
- Challengers: challengers-2024 is a 404, challengers-2023 has 37 songs (the year-before fallback works).

## Verified live (multigrid.club, Nov 28, 1280 + 390)
- Arrival (atlantic.bz/watch/329865): Extras (trailer + behind the scenes), Music in this film (Max Richter,
  Jóhann Jóhannsson…), More like this from the job (Blade Runner 2049, Minority Report, Sicario, Dune…).
- Dune: Part Two (693134): Extras (trailer + interviews), Music in this film (Hans Zimmer with scene lines),
  More like this from the job (Dune, Sicario, Furiosa, Blade Runner 2049…). Before the job reached it, the
  fallback showed "More from Denis Villeneuve" and "More with Timothée Chalamet" (checked locally).
- First job run: 60 of 132 films, 56 with rows; the rest fill in over the next runs (60 a run).
- Not seen here: posters/photos (Wikimedia images 429 in this browser), real YouTube/Atlantic playback.
