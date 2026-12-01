# Show hub redesign — DONE (Dec 1; live)

Any agent can pick this up: do the steps in order, tick each box, commit + push after each step
(push loop: notes/history.md; rules: notes/owner-rules.md, AGENTS.md). Owner's devices: MacBook (Chrome) + iPhone (Chrome).

## What it is
Owner (Dec 1): "The hub right now is a bit haphazard design wise — a lot of the elements just look added with no
relation to each other." Redesign the Show hub (notes/plans/show-hub.md, hub-extras.md) as one designed page, the way
Apple TV / Netflix / HBO Max show pages are: one width, one card style, one heading style, tabs instead of one long
stack. Nothing new is added; everything already there moves into place.

## Running cost: $0 a month (layout only)

## What's wrong now (screenshots, Dec 1, TWD at S4 E7)
- Four widths on one page (full, 560, 760, 870 px); cards, rows and lists each styled differently.
- After you watch is one long column: Talking Dead card, a trivia box, 3 podcast rows, ~40 music rows, then Find a
  scene at the very bottom — 2½ screens before Characters.
- **Spoiler bug:** Music in this episode for TWD lists ~40 tracks, mostly Bear McCreary's score from the whole show,
  incl. a track titled "Negan" (S6+). Tunefind's TWD page mixes the season's score into the episode list.
- Characters: the same person twice (Philip Blake ×2: two wiki pages), no photos on some.
- Episodes: a row of two buttons under every episode; 11 season chips overflow the width.
- The universe: four stacked labels ("The universe / The Walking Dead / Release order / Next …") before the posters.

## My defaults (each: change it?)
1. **Hero (full width):** the season's key art as a wide, darkened backdrop (not a small poster beside text): show
   title, "S4 · E7 Dead Weight", the progress bar with "41 of 177 · 23% · 142 h left", then **Continue** (the one
   white button) and a quiet **Find a scene** button (opens the search). Spoiler switch top right, as now.
2. **Tabs under the hero:** **Overview · Episodes · Characters · Universe** (News when Show everything is on). Opens
   on Overview; the tab is remembered per show.
3. **Overview:**
   - **Up next** and **Previously** side by side, same size: the S4 E7 still, name, summary · and the recap as you
     have it now (S4 E6's summary; the season recap video at a season's start). The recap itself doesn't change
     (owner: "leave the recap section as originally designed") — it just sits in the new card style.
   - **After S4 · E6 Live Bait** — one horizontal row of equal 16:9 cards: Behind the scenes · Talking Dead · the
     podcasts (each card: picture, kind label "BEHIND THE SCENES / AFTER-SHOW / PODCAST", title, one line).
   - **Did you know?** — a row of up to 5 fact cards (same height, swipe on the phone).
   - **Music in Live Bait** — a row of the episode's songs only (no score), up to 12, as square cards.
4. **Episodes:** season picker as one dropdown ("Season 4 ▾", later seasons "Season 5 · 16 episodes"), then the list;
   each watched episode has a single **•••** with Behind the scenes / Talking Dead / Play (no button rows).
5. **Characters:** one grid, one card per character (duplicates by name merged), photo or a neutral silhouette,
   name, "39 episodes"; tap → actor and episodes, as now.
6. **Universe:** one heading, the poster row, "Next: The Oath" as a line above it; release order note dropped.
7. **One system:** content 1080 px wide everywhere, 12 px radius cards, the same 16:9 thumbnail size in every row,
   section headings in one style, 40 px between sections; phone: rows swipe sideways, tabs scroll, hero stacks.
8. **Spoiler fix:** Music shows only songs Tunefind ties to this episode's scenes (not the season's score), capped at
   12; a song whose title names a character you haven't met is dropped.

## How I'll verify
- Real Chrome at 1280 and 390, locally and on multigrid.club, TWD at S4 E7 and Succession at S3 E8: screenshots of
  each tab top to bottom; one width; no button rows; no "Negan"/later names anywhere; every action still works
  (Continue, Recap, Find a scene, Behind the scenes, Talking Dead, podcasts, songs, episode play, universe).
- Unit tests: the music filter (episode songs only, unmet names out), character de-duplication.

## Steps (tick + commit + push each)
- [x] 1. Music spoiler fix + character de-duplication + tests.
- [x] 2. Hero, tabs, Overview (Up next, After-you-watch row, Did you know? row, Music row), Recap + Find a scene buttons.
- [x] 3. Episodes (dropdown, ••• per episode), Characters grid, Universe.
- [x] 4. Check at 1280 + 390 locally, push, verify live, notes (history, product-map), plan DONE.

## Gotchas found while building
- Step 1: episode-music.js episodeOnly (songs with a scene line; else no artist listed 4+ times; max 12) used by
  songsForEpisode (hub and X-Ray); show-hub.js charactersUpTo merges by actor, named as in the latest episode seen.
- Steps 2–3: app.js drawShowHub (hero, tabs remembered per show in multigrid.hubtab.v1), hubOverview (Up next +
  Previously pair — the recap unchanged in the new card; After row with slots 0 video / 1 after-show / 2 podcasts;
  Did you know? fact cards; Music row), hubEpisodes (Find a scene, season <select>, ••• menu per watched episode),
  hubCharacters (grid, silhouette until a photo loads), hubUniverse (release ≤ your episode's air date unless Show
  everything; your season's poster on the show's own card; other shows' first-season posters; the show's year from
  its first episode). hubMediaCard + hubRow are the one card / one row. pickInside also reads the later "Behind the
  Scenes Ep 810" titles (insideQueries tries both) and falls back to the episode's official "Talked About Scene".
- Changes from the plan: the recap stayed as built (owner) — Up next and Previously side by side, no Recap button;
  the universe also gained the release-date spoiler line and first-season posters. Test: scratchpad hubtabs.mjs
  (TWD at S8 E10, 1280 + 390, every tab; later names Alpha/Beta/Lydia/Magna/Yumiko/Commonwealth/Whisperer absent).
