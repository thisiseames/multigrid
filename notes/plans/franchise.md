# Franchises in X-Ray (Nov 29, 2026)

**What it is:** when the film or series in X-Ray belongs to a franchise, X-Ray gets a section
listing every entry in order. Dune, Bond, Mission: Impossible, Star Wars, the MCU, Breaking Bad →
Better Call Saul → El Camino. Each entry has its poster, year, score, your progress and a
**This one** mark. One tap plays the next entry in the same tile, or adds a missing one to the
wall. Release order is the default; a verified story order gets a switch.

## 1. Running cost
$0/month. No new key, account, job or paid service.
- **Film/series franchise:** one Wikidata query (free, direct browser) finds the media franchise
  and its parts. A film with no media franchise falls back to its **TMDB collection**: one TMDB
  movie-page read for the collection id, then one TMDB collection-page read. Both are through
  the existing r.jina.ai reader, cached seven days.
- **Series entries:** TVmaze lookups for the other shows in the franchise (free, direct), cached
  seven days. The current show already has its IMDb id.
- **Posters:** a tight TMDB collection gives every poster in the same collection read. A broad
  franchise (the MCU) has no single TMDB collection, so the current/next posters load first and
  the rest load lazily as they scroll into view; one TMDB movie page per visible card, cached
  seven days. Titles, years and scores show immediately.
- **Scores:** the existing IMDb score files. No new request.
- No YouTube quota, no new external service, no bulk prefetch.

## 2. My defaults (each: change it?)
1. **Both films and series, including mixed franchises** such as Breaking Bad → Better Call Saul
   → El Camino. A film page lists the films in its franchise; a series page lists the series and
   films together. The section hides when there are fewer than two playable entries or the
   current title isn't in the franchise.
2. **Where:** inside the existing X-Ray. Films: after Trivia, before More like this. Series: after
   Next episode, before More like this. The section never pushes the current title's own details
   above the fold. No new tab and no new Home row.
3. **Franchise source:** a Wikidata media franchise first (this is the only way the MCU lists all
   its films; TMDB's Iron Man page only knows the three Iron Man films). A film with no media
   franchise falls back to its TMDB collection. No invented grouping.
4. **Order:** release order by default. A **Release order / Story order** switch appears only for
   verified lists: **Star Wars (Skywalker saga), MCU, Fast & Furious, Breaking Bad**. Every other
   franchise stays release order. No guessed story order. New future entries append in release
   order; if a released entry is missing from a verified list, the switch hides until the list is
   corrected.
5. **Each entry:** poster, title, year, IMDb score, and state — **This one**, **Watched**,
   **40 min in**, **Not started**, or **Coming Dec 18**. Progress comes from Continue watching and
   watched titles; series progress shows the saved episode and minutes.
6. **One tap:**
   - Saved in Movies/Series or already on the wall → **Play here**: switches the current tile to
     that entry, in the same tile, at your saved place. X-Ray closes.
   - Missing → **Add to Movies/Series**: saves it and adds it to the wall; the current tile stays.
   - Future → **Coming <date>**, no action.
   - No next entry → no next button; the strip still shows the collection.
7. **Strip cards:** a saved entry plays here in the same tile; a missing entry adds to the wall;
   the current entry does nothing; a future entry does nothing. This is the same one-tap rule as
   the Next button.
8. **Current entry** is marked **This one** and centered when the section opens, so the next card
   is immediately to its right. Earlier entries are one swipe left.
9. **Movies tab:** the full-screen/one-tile MOVIES tab gets a **This saga** group above More
   movies for the film you're watching, using the saved films in that saga in release/story order,
   with progress and the same order switch. Tapping switches the tile in place; the panel stays
   open. The other saved films remain A–Z and the saga films are removed from that list.
   **Default:** only the current film's saga is grouped. Grouping every saved film in the folder
   on open would mean one or two reader reads per film; I am not doing that silently. If you want
   the whole folder grouped, it needs a background resolver and a different build.
10. **Phone:** the X-Ray section works in the phone X-Ray sheet; the strip swipes sideways and
    the next action is a normal button. The MOVIES tab group appears wherever that tab already
    exists; no new phone tab.
11. **Cache:** all franchise, collection, poster and TVmaze answers are kept seven days. A failed
    read hides the section; no error banner and no empty gap.

## 3. Researched
- TMDB's public **movie page HTML** carries the collection id (Dune: Part Two → 726871). Its
  **collection page Markdown** lists Dune, Dune: Part Two and Dune: Part Three with dates and
  posters. TMDB needs no key for either page.
- TMDB's Iron Man page points to the **Iron Man Collection** (three films), not the MCU. The MCU
  is a Wikidata media franchise (Q642878) whose parts are the phases; the phases' parts are the
  films. So the broad franchise must come from Wikidata when it exists, with TMDB as the tight
  film-series fallback.
- Wikidata's media franchise for **Breaking Bad** (Q113461786) lists Breaking Bad, Better Call
  Saul, El Camino and Slippin' Jimmy. Filtering to playable films and series gives the three the
  owner named.
- Wikidata **follows/followed by** already describe Star Wars story order, but it is not complete
  for every franchise. The plan uses a small verified story-order list for the four named
  franchises rather than inventing an order from partial data.
- Existing pieces to reuse: `film.tmdb` and `show.imdb` in X-Ray; `filmProgress` and
  `seriesProgress`; `playTitle` and `addTitleFavorite` for Atlantic playback and folder saves;
  `moviesChannelOverlay` for the MOVIES tab; `filmsCached` for the seven-day cache; the existing
  poster/score cards.
- No new external service is needed. The reader, Wikidata, TVmaze and the score files are already
  in use.

## 4. What he sees — first frame, sequence, landing
**A film or series X-Ray**
- First frame: the existing X-Ray, unchanged, while the franchise row is still finding itself.
  After Trivia (film) or Next episode (series), a small line says **Finding the franchise…**.
- The row arrives with the franchise name and count, e.g. **The Dune Collection · 3 films** and a
  **Release order / Story order** switch when one is verified. Under it: **Next: Dune: Part
  Three · Coming Dec 18** (or Play here / Add to Movies), then the poster strip. The current
  entry is centered and marked **This one**; the next entry is to its right.
- Scrolling the strip updates nothing except which cards are visible; the next line stays on the
  current entry's next.
- If there is no franchise, no row and no empty gap: More like this stays where it is.
- Tapping **Play here** switches the tile to that entry; X-Ray closes. Tapping **Add to Movies/
  Series** saves it, adds a tile and leaves the current X-Ray open. Tapping a future entry does
  nothing.
- Phone: the same row in the X-Ray sheet; the strip swipes sideways; the next action is a normal
  44 pt button.

**The MOVIES tab**
- First frame: the existing Now playing + More movies A–Z.
- When the current film's saga data is ready, a **This saga** group appears above More movies with
  the saved saga films in order, the current marked and each film's progress. The same
  Release/Story switch appears if the saga has a verified order. More movies below excludes those
  films and stays A–Z.
- Tapping a saga film switches the current tile in place and keeps the panel open. The current
  tile stays the film you opened; the Movies folder is unchanged.
- If only one film from the saga is saved, no group: Now playing + More movies as today.
- Landing: closing the panel returns to the wall with the film you switched to; the Movies
  folder, favourites and playback positions are unchanged.

## 5. Actions and progress (detail)
- **Saved** means a film/show favourite or a Continue watching place with the same TMDB id, or the
  entry is already the current tile. A saved film opens at its saved Atlantic place; a saved
  series opens at its saved episode. Missing entries use Atlantic's standard film link or S1 E1.
- **Play here** calls the existing replace path on the current tile, so the layout, crop, mute and
  place stay with that tile. It closes X-Ray, like the existing series source switch.
- **Add to Movies/Series** uses the existing `addTitleFavorite` flow: it saves the Atlantic link,
  the poster, the folder and adds a tile. The current tile stays. The card updates to Play here
  after the add. Storage-full and duplicate-tile messages are the existing ones.
- **Watched / 40 min in / Not started:** films use `filmProgress(atlanticMovieUrl(tmdb))` and
  `watchedTitles()`; series use `seriesProgress(atlanticUrl(tmdb,1,1))`. The current entry always
  says **This one** instead of a progress line.
- **Score:** the existing IMDb score; a missing score leaves the line out, not a zero.
- **Poster:** TMDB/TVmaze art where available; otherwise the title on the existing dark card,
  never a broken image.
- **Future:** a release date after today shows **Coming <date>** and no action. A series part with
  no TMDB/TVmaze playback is skipped; if that leaves fewer than two entries, the section hides.

## 6. Order and the story switch
- **Release order:** sort by release/first-air date, oldest first. This is the default every time.
- **Story order:** only for a verified list in `src/franchise.js`:
  - **Star Wars** — the Skywalker saga plus Rogue One and Solo in story order.
  - **MCU** — the MCU films in story order, using the existing films and appending future films
    in release order until the list is updated.
  - **Fast & Furious** — the film chronology, not release order.
  - **Breaking Bad** — Slippin' Jimmy → Better Call Saul → Breaking Bad → El Camino. (Release
    order is Breaking Bad → Better Call Saul → El Camino → Slippin' Jimmy; both are available.)
  - No other franchise gets a switch in this build. A checked list can be added later; no guessed
    order.
- Switching reorders the strip and the **Next** line, and recenters the current entry. The choice
  is per open, not saved; a new X-Ray starts on release order. The MOVIES tab's This saga group
  follows the same choice while it is open.

## 7. Assets
- No new image or asset file. Posters come from TMDB/TVmaze; the strip reuses the existing poster
  card, score chip, play mark and film/show icons.
- Existing assets used on other screens must not change.

## 8. Exceptions
- No TMDB id, no media franchise and no collection: no section.
- Fewer than two playable entries: no section.
- The current film/show isn't in the fetched franchise: no section, so **This one** is never
  wrong.
- TMDB, Wikidata or TVmaze fails or is rate-limited: the section hides quietly; the rest of X-Ray
  is unchanged.
- A broad franchise's poster read fails: that card keeps its title/year/score and the existing
  fallback; no error banner.
- A future film has no Atlantic page yet: **Coming <date>**, no action.
- A series part has no TVmaze/TMDB playback: skipped; if fewer than two remain, hide.
- Add fails or storage is full: the existing toast; no fake success.
- Standalone films/shows and every other X-Ray (games, YouTube, music) have no franchise row.
- The Movies tab with no saga, or only one saved saga film: unchanged More movies A–Z.
- Phone: the X-Ray sheet scrolls normally; the horizontal strip does not trap vertical scrolling.
- Full-folder saga grouping is not in this build; only the current film's saga.

## 9. What stays unchanged
- More like this, More from the director/lead, the story, extras, music, cast, trivia, episodes,
  next episode, scores and the player.
- The Movies folder, its A–Z list outside the This saga group, and tapping a saved film to switch
  the tile.
- The Series overlay, the YouTube channel room, The Multigrid Ten, Pick One and the home screen.
- No new top-level tab, key, paid service or CSP source. A new local module changes the index file
  list and its security hash; no external domain is added.

## 10. How I'll verify
- Pure tests:
  - Dune collection fixture → 3 entries, dates, posters, future flag, order.
  - Iron Man movie HTML → collection id; TMDB page with no collection → none.
  - Wikidata media-franchise fixtures for MCU and Breaking Bad: nested parts, filter to playable
    films/series, dedupe, current match, mixed order.
  - Story-order lists: cover every released entry, reorder, current/next; incomplete list hides
    the switch.
  - State helper: This one, Watched, 40 min in, Not started, Coming.
- Real Chrome 1440:
  - Dune: film X-Ray shows Dune, Part Two, Part Three in order; current Part Two; Part Three
    Coming; no story switch.
  - Iron Man: the MCU broad list, not just the three Iron Man films; current centered; posters
    fill; MCU story switch exists and reorders.
  - Breaking Bad series X-Ray: Better Call Saul, Breaking Bad, El Camino; current mark; story
    switch; Play here switches the tile; Add missing adds to Series in a clean test context.
  - Saved next entry plays in the same tile; missing next adds to the wall; future does nothing.
  - Standalone film/show hides; reader failure hides; More like this is still below.
  - MOVIES tab: Dune or John Wick saved saga group above A–Z, progress, switch, tap switches in
    place; other films stay A–Z; no duplicates.
- Phone 390: Dune film X-Ray and Breaking Bad series X-Ray; strip swipes; next action; section
  above the sheet bottom; no trapped vertical scroll.
- Re-open a game, YouTube and music X-Ray to confirm they are unchanged.
- `node --test tests/*.test.mjs`; add the new module to the index list and update the CSP hash;
  no console/CSP errors; no periwinkle.

## 11. Build steps
1. `src/franchise.js`: pure parsers for the TMDB movie page collection id and collection page, the
   Wikidata media-franchise shape, release/story ordering, playable-entry filter, current/next and
   state helpers. Tests. Add the module to `index.html` and the CSP hash.
2. Data loaders in the page, using `filmsCached` for seven days: Wikidata media franchise
   (recursive P527) for films and series; TMDB movie-page + collection-page fallback for films;
   TVmaze lookups for series parts; lazy poster loader. All failures return null.
3. X-Ray UI: the section in `xrayFilm` and `xrayShow` after Trivia/Next episode and before More
   like this; header, count, Release/Story switch, Next line, horizontal poster strip, current
   mark, progress/score, poster fallback. CSS for the strip and switch at 1440 and 390.
4. Actions: Play here (same tile, saved place, close X-Ray), Add to Movies/Series (existing flow,
   current stays), Coming; card clicks follow the same rule; after add update the card.
5. MOVIES tab: This saga group for the current film's saved saga above More movies; the same
   order switch; exclude its films from the A–Z list; tap switches in place; keep the panel open.
6. Local 1440/390 checks, full tests, notes/history; deploy and live-check Dune, the MCU and
   Breaking Bad with real data.

## 12. Status
BUILT Nov 29, 2026. `src/franchise.js`, the X-Ray section for films and series, the story switch
and the MOVIES tab This saga group are in the working tree. 642 tests pass; local 1440 and 390
checks passed. Live check follows deploy.
