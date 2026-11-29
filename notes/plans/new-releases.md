# New from your artists (Music) — plan — DONE, live Nov 29

Any agent can pick this up: do the steps in order, tick each box, commit + push after each step
(push loop: notes/history.md; rules: notes/owner-rules.md, AGENTS.md). 

## What it is
New albums, EPs and singles from the artists in the MUSIC folder, newest first, each with cover, date,
**Play** (the Music player, with Lyrics and About) and **Add to Music** (joins that artist's card). Shown
at the top of the Music menu and as a Home row. Catches albums missing from the folder too (e.g. Drake's
three May 15, 2026 albums: ICEMAN, HABIBTI, MAID OF HONOUR; the card stops at $ome $exy $ongs 4 U).

## Running cost: $0 a month
- MusicBrainz (free, no key, ~1 request a second per address): per artist, one search for its MusicBrainz
  id (kept a month) and one list of its releases (kept a day). Asked in the background once a day when
  Music or Home opens, one at a time 1.1 s apart: ~16 artists ≈ 20–35 s the first time, then only the
  daily release lists. 503 answers wait and retry (as Music X-Ray does).
- Cover pictures: Cover Art Archive (coverartarchive.org, free, no key) by release-group id.
- Play / Add: one YouTube search via r.jina.ai (free reader, ~20 reads/min) to find the album's official
  YouTube Music playlist (or a single's official video), only when you tap.
- Nothing stored but a small daily cache in the browser (multigrid.newreleases.v1); no job, no server.

## My defaults (each: change it?)
1. **What counts as new:** released in the last 120 days, or any album/EP not already in that artist's
   card (matched by name), so missing albums show even if older; at most 12 items, newest first.
2. **Kinds:** albums, EPs and singles; no live albums, compilations, remixes, mixtapes or DJ mixes; a single
   that's also on a new album shown once (the album wins).
3. **Where:** a "New from your artists" shelf at the top of the Music menu's Artists view, and a Home row
   of the same name after Continue watching (only when there is something). Phone: the same shelf in the
   Music sheet; the Home row on the phone home too.
4. **Each item:** cover, title, artist, "Album · May 15" / "Single · Oct 31", NEW badge for the last 14
   days, **Play** and **Add to Music** (shown as **Added** when already in the folder).
5. **Add to Music** saves the album playlist as "ARTIST · ALBUM" in MUSIC with its cover (the folder's own
   convention), so it appears in the artist card and syncs like any favorite. Singles: Play only.
6. **Play** opens the album in the Music player (pauses whatever the player had). If no official
   playlist/video is found: "Not found to play" (no guess).
7. **Artists:** the MUSIC folder's artist cards on this device (so added artists count automatically).

## Researched (Nov 28)
- MusicBrainz release groups: Drake → ICEMAN, HABIBTI, MAID OF HONOUR (albums, 2026-05-15), then $ome $exy
  $ongs 4 U (2025-02-14); The Weeknd → Hong Kong (single, 2026-10-31); Bad Bunny's newest is DeBÍ TiRAR MáS
  FOToS (2025-01-05). secondary-types marks live/compilation/remix.
- YouTube search via r.jina.ai for "Drake ICEMAN album" → "ICEMAN · Album • Drake" =
  youtube.com/playlist?list=OLAK5uy_kqSi8_5xftV9vMPCPCGn5WyKaoBKn8YEo (an official album playlist, the
  kind MUSIC albums use). The Weeknd "Hong Kong" has an official music video on YouTube.
- MUSIC albums are favorites named "ARTIST · ALBUM" with music.youtube.com/playlist?list=OLAK… and a poster
  (music-pack.json); musicArtistGroups() builds the cards.
- MusicBrainz rate-limits this cloud test machine at times (503): tests use saved answers and the retry path.

## How I'll verify
- Unit tests with saved MusicBrainz answers: release filtering (live/compilation/remix out), "new" and
  "missing from the card" rules, single-on-album de-duplication; picking the album playlist from a saved
  search page (album card label "Album • Artist").
- Real Chrome at 1280 and 390, locally then on multigrid.club, throwaway profiles with a MUSIC folder of
  Drake (albums up to $ome $exy $ongs 4 U) and The Weeknd: the shelf lists ICEMAN, HABIBTI, MAID OF HONOUR
  and Hong Kong; Play opens ICEMAN in the Music player (stand-in YouTube); Add to Music adds "DRAKE ·
  ICEMAN" to the Drake card and the item turns "Added"; Home row shows; no periwinkle.
- Not testable here: real YouTube playback.

## Steps (tick + commit + push each)
- [x] 1. src/new-releases.js: MusicBrainz addresses + release filtering + new/missing rules; album playlist
       pick from a search page. Tests + fixtures.
- [x] 2. Background daily check (queue, cache) and the Music menu shelf (laptop + phone).
- [x] 3. Play and Add to Music; the Home row.
- [x] 4. Check at 1280 + 390 locally, push, verify live, notes, plan DONE.

## Gotchas found while building
- **Added to default 2 (tell the owner):** soundtracks and film scores are left out too (The Weeknd's
  "Hurry Up Tomorrow (Original Motion Picture Score)" and a Japanese-titled soundtrack showed as new).
- MusicBrainz returns 100 releases a page in no date order (Drake has 259): read up to 3 pages per artist.
- "Missing from the card" includes EPs (Drake: 100 GIGS, Scary Hours 2, So Far Gone), as default 1 says.
- "$" is matched as "s" ("$ome $exy $ongs 4 U" vs MusicBrainz's spelling).
- The YouTube search shows an album either as a card "ICEMAN · Album • Drake" or as a heading
  "### [ICEMAN](…&list=OLAK…)" with the artist's channel link on the next line; both handled. Results vary
  between reads (HABIBTI wasn't on the ICEMAN page): a release whose playlist isn't found says "Not found to
  play".
- Code (app.js, "New from your artists" block next to askMB): checkNewReleases (daily, cache
  multigrid.newreleases.v1 = { ids: {name: {id, at}}, releases: {mbid: {day, list}} }), newReleasesShelf
  (Music menu root, above Artists), newReleaseCards (Home row 'newmusic', right after 'continue' in
  HOME_ROWS, saved layouts and every edition), playNewRelease / addNewRelease (nrFind = one YouTube search).
- If MusicBrainz doesn't answer for an artist, the day isn't marked done (asked again next open); a
  release list cut short is shown but asked again. The shelf fills in artist by artist.
- Singles play as one video: beginMusic now accepts a single track with no playlist.
- Future-dated releases (announced, not out) are left out.
- Once added, an older album (not from the last 120 days) leaves the list on the next check (it's in the card).
- coverartarchive.org is blocked on this cloud test machine (proxy 403): local checks used a stand-in image.
  The site's CSP allows it (img-src https:).
- Test script: scratchpad nr.mjs pattern (MUSIC folder of Drake + The Weeknd with /channel/UC… inputs —
  @handles don't count as artist channels; MusicBrainz through Node with retries; stand-in YT API).
- A single playing in the dock isn't brought back after a reload (restoreMusic needs an album playlist); albums are.

## Verified live (multigrid.club, Nov 29, 1280 + 390)
- Throwaway MUSIC folder of Drake (albums to $ome $exy $ongs 4 U) + The Weeknd: shelf = Ya Hit (single, Nov 6),
  Hong Kong, HABIBTI (FOMO) (EP), ICEMAN, HABIBTI, MAID OF HONOUR, 100 GIGS, Scary Hours 3/2, So Far Gone.
- Play ICEMAN → Music player on list OLAK5uy_kqSi8_5xftV9vMPCPCGn5WyKaoBKn8YEo (stand-in YouTube); Play Hong Kong →
  its official video hX9S94XsySk. Add to Music → "DRAKE · ICEMAN" in MUSIC, item shows Added. Home row shows.
- Not seen here: real YouTube playback; real covers (coverartarchive.org blocked on this test machine).

## Fix, Nov 29 (owner: "playing the singles doesn't work", only Hong Kong played; said go)
- Singles: "official" also as "officiel"/"oficial" (Vegedream "Clip officiel"); digits squashed ("123" = "1 2 3",
  Akon); the whole title must match, not the start of a longer one (DOOMSDAY ≠ DOOMSDAY GENERATION); no official
  video → a second search "<artist> <title> single" for its official YouTube Music single playlist (Fall Out Boy
  "Doomsday Generation"). Still "not found" when YouTube has neither (DOOMSDAY on Nov 29).
- Artists filed under another name: the MusicBrainz search is a plain phrase (aliases count): Kanye West = "Ye",
  Yung Bleu = "BLEU". An artist not found is asked again after a day (older empty answers re-asked once).
- Change from default 1 (tell the owner): older albums missing from a card are capped at the newest 3 per
  artist (Kanye otherwise filled half the list with YE LIVE IN MEXICO, WAR, YE-VANGELION, Donda 2…).
- Test script: scratchpad nr2.mjs (Music pack entries for Kanye, Fall Out Boy, Akon, Vegedream, Yung Bleu; plays
  each single). Watch out: a playing song keeps re-saving multigrid.music.v1, so check the album name exactly.
- Nov 29 (owner): the shelf became its own tab (Artists | New from your artists · N) so it doesn't push the artists down; artists sorted A–Z in musicArtistGroups (all MUSIC views).
