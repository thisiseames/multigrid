# MOVIES tab in full screen — plan (owner said go Nov 29; building)

Any agent can pick this up: do the steps in order, tick each box, commit + push after each step
(push loop: notes/history.md; rules: notes/owner-rules.md "Same feature, every place it makes sense", AGENTS.md).
Owner's devices: MacBook (Chrome) + iPhone.

## What it is
Parity with the SERIES tab (owner, Nov 29, assumed films already had it). When a film plays full screen (or as the
only tile on the laptop wall), the right edge gets a **MOVIES** tab: **Now playing** (poster, name, year, "34 min
in") and **More movies** (the Movies folder, A–Z, poster and progress); tapping one switches the full-screen tile
to that film in place, where you left it; the panel stays open.

## Running cost: $0 a month
- Nothing new: Movies favourites (with their stored TMDB posters), saved places (Continue watching), the existing
  side panel (seriesChannelOverlay / channelOverlayFor in app.js).

## My defaults (each: change it?)
1. **When it shows:** a film tile = an Atlantic movie link (atlantic.bz/watch/<tmdb>, no season/episode) or a
   favourite in a Movies/Films folder; full screen or one-tile laptop wall; the same Channel overlay switch.
2. **Now playing:** poster, name, year (from the favourite / scores), progress ("34 min in", "Not started",
   "Watched" when ≥ 90% through).
3. **More movies:** every other Movies favourite, A–Z (titles starting with "The" stay under T, owner's call),
   each with poster and the same progress line; tapping switches the tile in place (like More series).
4. **A film not saved in Movies** (played from search/X-Ray/Pick One) still gets the tab, with Now playing and More
   movies.
5. **Phone:** no panel, as for SERIES.

## Researched (Nov 29)
- channelOverlayFor(id) tries tvChannelOverlay, seriesChannelOverlay, youtubeChannelOverlay; seriesChannelOverlay
  returns { kind, tab, kicker, othersHeading, empty, name, poster, posterLookup, mark, type, live, meta, others }
  and is gated by isSeriesFolder or an episode link, so films get nothing.
- seriesProgress(input) reads embedPlace(input) (Atlantic film places are kept the same way); "More series" is A–Z
  since Nov 29.
- Movies favourites are saved to 'MOVIES' by addTitleFavorite (kind film) with a TMDB poster.

## How I'll verify
- Unit test for the films list (A–Z, progress text, the current film left out) if it moves into a module.
- Real Chrome at 1280 (and the 1-tile wall), locally then on multigrid.club: a Movies folder of 5 films; full-screen
  one → MOVIES tab → Now playing + More movies A–Z with progress; tap one → the tile switches in place, panel still
  open; a film not in Movies still shows the tab; Channel overlay off hides it; series/TV/YouTube panels unchanged.
- Not testable here: Atlantic playback (blocked on the test machine).

## Steps (tick + commit + push each)
- [x] 1. moviesChannelOverlay (+ film detection, progress line) wired into channelOverlayFor; switching in place.
- [ ] 2. Check at 1280 locally, push, verify live, notes (history, product-map), plan DONE.

## Gotchas found while building
- Code: app.js isMoviesFolder, filmProgress (embedPlace: "Not started" / "N min in" / "Watched" ≥ 90%),
  moviesChannelOverlay (kind 'movies', tab MOVIES, type FILM; posters from the favourite's TMDB poster, no TVmaze
  lookup), wired between series and YouTube in channelOverlayFor; grid-view.js tab label "Open other movies".
  Switching uses the existing onChannelSwitch (addStream replace).
- Year isn't shown: Movies favourites keep only the title (no year field); progress only.
- Test script: scratchpad movl.mjs.
