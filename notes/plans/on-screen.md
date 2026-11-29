# MULTIGRID On Screen — plan (Nov 29, 2026)

Owner said **plan for it**. No code until go. This adds the films, series, documentaries and
concert films an artist appears in to that artist's page in Music.

## 1. Running cost
$0/month. No new service, key, account or job.
- TMDB's public person search and person page through the existing r.jina.ai reader. No API key.
- One search and one person page per artist the first time; cached for seven days. The 14
  artists in the current MUSIC folder are about 28 reads on first use, one at a time, within the
  reader's usual ~20/minute.
- Trailer lookup only when a card is clicked, one YouTube search through r.jina.ai, cached for
  the visit. No trailer searches while the artist page is just sitting open.
- TMDB poster images load only when the section is drawn.

## 2. My defaults (each: change it?)
1. **Where:** an **On Screen** section on the artist page in the Music menu, after Albums and
   Singles, and in the Add stream artist dialog. Not a new tab and not a Home row.
2. **What:** TMDB's curated **Known For** list for that person, up to 8 titles: films, series,
   documentaries and concert films, with poster, title and Film/Series. Year and role come from
   the person page's acting credits when they match by TMDB id.
3. **Match:** use a small stored map for the music pack's known solo artists (The Weeknd → Abel
   Tesfaye, Childish Gambino → Donald Glover, and so on). For any other artist, search TMDB and
   auto-use an exact-name match. If exact fails or there are several, show a one-time **Which
   person?** picker with face, department and Known For; remember the choice. A band with no
   single TMDB person hides the section; we do not substitute a member as the band.
4. **Action:** **Play** when the title already matches a Series/Movies favourite or Continue
   watching. Otherwise **Trailer**: the existing `extras.json` trailer if there is one, else one
   YouTube search; if no trailer is found, open the existing **Find a title** search with that
   name. Never a where-to-watch link and never a dead card.
5. **Look:** reuse the existing X-Ray title cards (poster, title, year/kind, play mark) inside a
   Music section heading. No new visual language, no periwinkle.
6. **Failure:** no credits, no match, or a failed TMDB read hides the section. Nothing is invented
   and no error banner is added. The next artist-page open retries.
7. **Caching:** person id kept 90 days, credits 7 days, in `multigrid.onscreen.v1`; failed reads
   are not cached. Trailer results are kept for the visit only.
8. **Phone:** same section in the Music sheet; cards three across; trailer plays in the existing
   tile/sheet path. Laptop cards four across.

## 3. Researched
- `musicArtistGroups()` in `src/music.js` already returns each artist's channel, albums and
  singles. `buildMusicMenu()` draws the artist page; `openMusicArtist()` draws the Add stream
  artist dialog. Both can share one section builder.
- `src/people-search.js` now reads TMDB's person-search HTML (`#person_results`) and is the
  working route after the Jamie Foxx/Tom Hardy fix.
- A TMDB person page has a `#known_for` scroller with the poster, title, `/movie/` or `/tv/`
  id and alt text. On Bad Bunny's page it contains Bullet Train, F9, Happy Gilmore 2, Toy Story 5,
  Caught Stealing and Cassandro. On Abel Tesfaye's page it contains Uncut Gems, The Idol, Hurry Up
  Tomorrow, the live at SoFi Stadium film and two more concert films.
- The same page's acting credits table (`table.card.credits[data-department="Acting"]`) has the
  year, title, movie/tv id and character for matching year/role onto Known For.
- TMDB returns `Abel Tesfaye` for The Weeknd and `Donald Glover` for Childish Gambino; that is why
  a small map or the one-time picker is needed. Drake, Bad Bunny, Michael Jackson, Lil Wayne,
  Akon, Tory Lanez, Yung Bleu, Vegedream, Morgan Wallen and Young Dolph return their own names
  at the top. Fall Out Boy and Nickelback return individual members, so they hide unless the
  owner picks a person.
- `extrasFor()` reads the existing trailer/extras data; `playExtra()` plays a clip in a tile or
  the phone sheet; `openSeriesSearch()` is the existing Find a title dialog; `savedTitleFavorite()`
  and `listPlaces()` decide whether Play is possible.
- No TMDB key: the public person page through r.jina.ai is the whole route.

## 4. What he sees
**Bad Bunny** (Music → artist): hero, Albums, Singles, then **On Screen** with cards for
*Bullet Train*, *F9*, *Happy Gilmore 2*, *Toy Story 5*, *Caught Stealing*, *Cassandro* and the
concert films. A saved title says Play; the others say Trailer (or Find when no trailer exists).

**The Weeknd:** the one-time picker (or map) chooses Abel Tesfaye; the section shows *Uncut Gems*,
*The Idol*, *Hurry Up Tomorrow*, *Live at SoFi Stadium*, *The Dawn FM Experience* and
*Live at São Paulo*.

**Childish Gambino:** *Atlanta*, *Solo: A Star Wars Story*, *The Lion King* and the rest of
Donald Glover's Known For.

**A band or an artist with no screen credits:** no On Screen section at all.

## 5. Exceptions
- TMDB has no person for the artist: hide; no member substitution for a band.
- Person has no Known For: hide (we do not fill it with every talk-show appearance).
- Poster fails: show a text card with the title; the row still works.
- No trailer: the click opens Find a title with the name; that is the fallback, not a dead end.
- Title already in Series/Movies or Continue: Play, not Trailer.
- TMDB search/page fails: hide, retry on the next open; no error banner.
- Phone: same section; no new bottom tab or bar.
- No change to the Music player, New releases, Charts, the MUSIC folder dialog or the rest of the
  artist page.

## 6. How I'll verify
- Saved TMDB fixtures: Bad Bunny's `#known_for` and acting table; Abel Tesfaye's page; a page
  with no Known For; a band/no exact match; a YouTube trailer page.
- Pure checks: Known For parsing, credits year/role merge, exact/ambiguous/no match, action
  choice (Play/Trailer/Find), 8-card cap, cache keys.
- Real Chrome 1440: Music → Bad Bunny, The Weeknd, Childish Gambino, Michael Jackson; Play a
  saved title; Trailer a title; Find when no trailer; a band hides; reopen is instant from cache.
- Phone 390: the same section in the Music sheet, three across, actions.
- `node --test tests/*.test.mjs`; no console errors; no periwinkle.

## 7. Build steps
1. `src/on-screen.js`: TMDB search/person addresses, `parseKnownFor`, `parseActingCredits`,
   merge, artist match/picker data, action decision and trailer search parser; fixtures and tests.
2. Cache/store (`multigrid.onscreen.v1`) and the lazy loader/queue in `app.js`; no load until an
   artist page opens.
3. `onScreenSection(group)` using the existing X-Ray title-card styles; add it to the Music menu
   artist page and the Add stream artist dialog.
4. One-time **Which person?** picker; remember the choice; skip hides.
5. Play/Trailer/Find actions with the existing tile/sheet players and Find a title dialog.
6. Local 1440 and 390 checks, full tests, notes/history; deploy and live-check the same artists.

## 8. Status
DONE, live Nov 29. Bad Bunny's artist page shows eight On Screen cards; 1440 and 390 checked live. The first card's trailer played in a tile and closed the Music menu. 596 tests.
