# Singles in your artists + "New releases" name — plan — DONE, live Nov 29

Any agent can pick this up: do the steps in order, tick each box, commit + push after each step
(push loop: notes/history.md; rules: notes/owner-rules.md, AGENTS.md). Builds on notes/plans/new-releases.md.

## What it is
Owner, Nov 29: "I just played ACES by Fall Out Boy because it was new… I like it. What do I do now?" Today a
single in New from your artists has Play only and drops off after 120 days.
1. **Add to Music for singles:** the same button albums have; the single joins that artist's card.
2. **Singles in the artist sheet:** opening an artist shows **Albums** and **Singles**; a single plays in the
   Music player (Lyrics and About work as for any song).
3. **Rename** "New from your artists" → **New releases** (Music tab and Home row).
4. **Charts as a Home row like the others** (owner, Nov 29): Edit home can move it up/down or hide it; today
   it is stuck at the bottom.

## Running cost: $0 a month
- Add uses the same single YouTube search (via r.jina.ai, free) that Play already does, only when tapped.
- Saved singles are ordinary favorites in MUSIC: nothing new stored, they sync like everything else.

## My defaults (each: change it?)
1. **Button:** "Add to Music" on singles too (not a separate Like); shows **Added** once saved.
2. **How a single is saved:** name "ARTIST · TITLE" (the folder's convention), input = its official video
   (youtube.com/watch?v=…), poster = its cover. A video link means single; a playlist means album, so the
   app tells them apart with nothing new to store. A single that only exists as a YouTube Music single
   playlist (Doomsday Generation) is saved by its song's video, taken from the same search result.
3. **Where Singles show:** under Albums in the Music menu's artist view (laptop + phone), and in the MUSIC
   folder's artist dialog (Favorites / Add stream), same feature in both places. Newest added first.
   The artist line reads "11 albums · 2 singles".
4. **Playing a saved single:** tap → the Music player plays that one song (as Play in New releases does now).
5. **An artist needs at least one album** to have a card today; a channel with only singles will also get a
   card once it has one single.
6. **Rename:** Music tab "Artists | New releases · N"; Home row "New releases" (Edit home shows the new name).
7. **Charts:** a normal row in Edit home ("Charts"), staying last by default (after Trending on YouTube); a
   saved layout keeps it last until moved. Hidden = gone from Home. Daypart home keeps leaving it out, as now.
   It is not a banner option (it has no billboard picture).

## Researched (Nov 29)
- MUSIC cards come from musicArtistGroups (src/music.js): the channel favourite + favourites named
  "ARTIST · …" whose input is a YouTube *playlist*. A video favourite with that name today shows as a loose
  row in the MUSIC folder, outside the card, so the grouping must learn singles.
- The single's YouTube search result for a playlist-only single carries its first song's video:
  "[Doomsday Generation (Slacker For The Ages)](…watch?v=Cj6fYm8obic&list=OLAK5uy_n8i8…)".
- beginMusic already plays a single video with no playlist (built for New releases Play).
- Charts is drawn after the rows in drawHome (chartsSection), outside HOME_ROWS, so Edit home can't see it.
- The folder artist dialog is openMusicArtist (app.js); the Music menu artist view is buildMusicMenu.

## How I'll verify
- Unit tests: musicArtistGroups puts "ARTIST · TITLE" video favourites under singles (not albums, not loose),
  albums unchanged, a singles-only artist gets a card; pickRelease gives a video id for a playlist-only single.
- Real Chrome at 1280 and 390, locally then on multigrid.club, throwaway profile with Fall Out Boy from the
  Music pack: New releases → ACES → Add to Music → Added; Fall Out Boy shows Singles: ACES (Music menu and
  folder dialog); tap → plays in the Music player (stand-in YouTube); Doomsday Generation adds by its video;
  tab and Home row read "New releases"; no periwinkle.
- Not testable here: real YouTube playback.

## Steps (tick + commit + push each)
- [x] 1. musicArtistGroups learns singles (src/music.js) + tests; pickRelease returns the song video for a
       playlist-only single.
- [x] 2. Add to Music for singles (New releases); Singles in the Music menu artist view and the folder
       artist dialog; play a saved single.
- [x] 3. Rename to "New releases" (tab, Home row, Edit home).
- [x] 4. Charts as a movable/hideable Home row (src/homelayout.js + drawHome) + tests.
- [x] 5. Check at 1280 + 390 locally, push, verify live, notes (history, product-map), plan DONE.

## Gotchas found while building
- Code: src/music.js (musicArtistGroups → { channel, albums, singles }, musicCountText); app.js
  musicSinglesSection (Music menu artist view, under Albums), openMusicArtist (folder dialog: Singles section,
  plays in a tile like its albums), addNewRelease (singles saved as watch?v= video), nrAdded checks singles;
  folder lists hide saved singles from the loose rows (grouped sets include singles).
- pickRelease returns { list, video } when the page links the playlist's first song, so a playlist-only single
  saves by its song. Results vary: on one read Doomsday Generation matched an official video (j1NrsnWxE8E) first.
- Charts: HOME_ROWS 'charts' last; drawHome renders it via rowElements (null in Daypart preview).
- Test script: scratchpad sg4.mjs (Fall Out Boy from the Music pack; Add ACES + Doomsday; artist view; play;
  Edit home → Charts up). In Edit home, '.eh-row b' also matches the Banner list: scope to the Rows section.

## Verified live (multigrid.club, Nov 29, 1280 + 390)
- Fall Out Boy from the Music pack: tab "Artists | New releases · 6"; Add to Music on ACES and Doomsday Generation →
  Added, saved as "FALL OUT BOY · ACES" (watch?v=YNtgQdfvhag) etc.; card "8 albums · 2 singles"; artist view Albums
  then Singles; tap ACES → Music player plays it (stand-in YouTube); folder dialog: Channel, Albums, Singles.
- Edit home: Charts is a row; moving it up put it above Trending on YouTube on Home.
- Not seen here: real YouTube playback, real covers.
