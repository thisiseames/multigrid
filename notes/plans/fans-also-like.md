# Fans also like (Music) — plan — DONE, live Nov 29

Any agent can pick this up: do the steps in order, tick each box, commit + push after each step
(push loop: notes/history.md; rules: notes/owner-rules.md, AGENTS.md). Owner's devices: MacBook (Chrome) + iPhone.

## What it is
Music's own "More like this": artists similar to yours that you don't have yet.
1. **Fans also like** in each artist's page (Music menu): 6 artists not in your MUSIC folder (picture, name).
2. **An artist page for someone not in your folder:** picture, fans, **Top songs** (Play in the Music player, with
   Lyrics and About) and **Albums** (Play; **Add to Music** creates their artist card with that album).
3. **A third Music tab, "For you":** artists similar to several of yours, ranked by how many of your artists point
   to them (up to 20).

## Running cost: $0 a month
- Similar artists: ListenBrainz labs (MusicBrainz's free listening service, no key) by MusicBrainz artist id —
  New releases already finds and caches each of your artists' id (multigrid.newreleases.v1 `ids`).
- Pictures, fans, top songs: Deezer's free public API (no key): artist search by name, /artist/<id>/top.
- Albums: MusicBrainz release groups (as New releases), album playlist via the existing finder (pickRelease).
- Both new sources are read through r.jina.ai (the free reader MULTIGRID already uses) unless they turn out to
  allow browsers directly. About 2–3 reads per artist page, cached a week; For you is built from the cached rows.

## My defaults (each: change it?)
1. **Fans also like:** 6 artists, best match first, skipping artists already in MUSIC (matched by name and other
   names, e.g. Ye = Kanye West). Shown under Albums/Singles in the artist view (laptop and phone).
2. **The new artist's page:** picture, "4.0M fans on Deezer", **Top songs** (5) with Play, **Albums** (newest 6:
   albums/EPs as New releases filters them) with Play and **Add to Music**. A "Fans also like" row there too, so you
   can keep exploring.
3. **Play a top song:** the Music player plays that song (official video via the YouTube search Music already
   uses); the next top songs follow as its Up next.
4. **Add to Music:** saves the album ("ARTIST · ALBUM", cover) and the artist's YouTube channel (from the album's
   first song: its channel, an official one or the auto-generated "Topic" one), so the artist card appears in
   MUSIC and syncs like any favourite.
5. **For you tab:** "Artists | New releases · N | For you"; each row says why ("Like Drake, The Weeknd").
6. **Speed:** an artist's similar list and Deezer details are cached a week; For you fills in as your artists'
   rows arrive (one at a time, in the background, like New releases).

## Researched (Nov 29)
- ListenBrainz labs similar-artists for Drake (9fff2f8a…): Kendrick Lamar, Rihanna, Ye ("formerly Kanye West"),
  The Weeknd, … with scores; algorithm session_based_days_7500_session_300_contribution_5_threshold_10_limit_100_
  filter_True_skip_30. Deezer /artist/246791/related: Future (4.0M fans) with pictures. Both hosts are blocked
  on this cloud test machine; both answered through r.jina.ai (X-Return-Format: text).
- Music menu: buildMusicMenu (root tabs Artists | New releases, artist view with Albums and Singles), musicLibrary
  (artist groups), beginMusic (album or single), New releases' MusicBrainz cache and pickRelease.

## How I'll verify
- Unit tests with saved answers: similar-artist parse, skipping your artists (and Ye = Kanye West), For you ranking
  by how many of yours point to an artist, Deezer top songs parse.
- Real Chrome at 1280 and 390, locally then on multigrid.club, a MUSIC folder from the Music pack: Drake → Fans also
  like shows Kendrick Lamar, Rihanna, Future… (not Ye/The Weeknd if in the folder); tap Kendrick → top songs Play
  (stand-in YouTube) and an album's Add to Music creates a KENDRICK LAMAR card; For you lists artists with "Like …";
  no periwinkle.
- Not testable here: real YouTube playback; ListenBrainz/Deezer only through the reader on this machine.

## Steps (tick + commit + push each)
- [x] 1. src/fans-also-like.js: addresses, parses (ListenBrainz, Deezer), skip yours, For you ranking + tests.
- [x] 2. Fans also like row + the new artist's page (top songs, albums, Play).
- [x] 3. Add to Music (album + channel → artist card); For you tab.
- [x] 4. Check at 1280 + 390 locally, push, verify live, notes (history, product-map), plan DONE.

## Gotchas found while building
- src/fans-also-like.js (step 1): similarUrl / deezerSearchUrl / deezerTopUrl (through r.jina.ai, header
  X-Return-Format: text; readJson strips anything before the JSON), parseSimilar, isMine (same name, or a comment
  "formerly X" naming yours: Ye = Kanye West), fansAlsoLike (6), forYou (count of yours pointing, then closeness),
  pickDeezer (exact name, most fans), parseTop, fansText. Drake with Ye/The Weeknd/Lil Wayne in the folder →
  Kendrick Lamar, Rihanna, Travis Scott, Nicki Minaj, Future, JAŸ-Z. Fixtures tests/fixtures/fal-*.json.
- Page (steps 2–3): app.js fansSection (artist view, after On screen/On stage), discoverBody (musicMenuView mode
  'discover' with `from` for Back), falPlaySong (songLink → beginMusic single), falAddAlbum, checkForYou /
  forYouShelf (Music tabs: Artists | New releases (when any) | For you). Cache multigrid.fans.v1 (a week): sim:<mbid>,
  dz:<name>, top:<deezer id>. MusicBrainz ids from New releases' cache, else askMB.
- Change from default 3: a top song plays on its own (no Up next of the other top songs: each needs its own search).
- Add to Music: the album's first song's oEmbed author_url is /channel/UC… for a "Topic" channel (Kendrick Lamar -
  Topic) and /@handle for an official one; both handled (the first try only read @handles and failed).
- The first Play can be slow while For you is reading in the background (one reader at a time is not enforced;
  the reader answered 27–31 reads with 200 in a run).
- Deezer pictures (cdn-images.dzcdn.net) are blocked on the test machine: blank circles there.
- Test script: scratchpad fal.mjs / fal2.mjs (Music pack + Drake; MusicBrainz through Node; stand-in YouTube).

## Verified live (multigrid.club, Nov 29, 1280 + 390; Music pack + Drake)
- Drake → Fans also like: Kendrick Lamar, Rihanna, Travis Scott, Nicki Minaj, Future, JAŸ-Z (Ye, The Weeknd, Lil Wayne
  skipped as yours).
- Kendrick Lamar's page: 6.2M fans on Deezer; Top songs Not Like Us, luther, HUMBLE., All The Stars, tv off; Albums
  GNX, Mr. Morale…, DAMN., To Pimp a Butterfly…; Play Not Like Us → Music player (stand-in YouTube); Add to Music on
  GNX → "KENDRICK LAMAR · GNX" + KENDRICK LAMAR channel (Topic) → his card.
- For you (laptop, complete): Travis Scott (like Bad Bunny, Childish Gambino, Drake +7), Rihanna, Ariana Grande,
  Post Malone, Future… Phone: fills in artist by artist (was partial when read).
- Not seen here: real YouTube playback, Deezer pictures (blocked on the test machine).
