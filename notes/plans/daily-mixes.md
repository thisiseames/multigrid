# Daily mixes — REMOVED (Dec 2, owner: "seems kind of pointless"; built Nov 30)

Any agent can pick this up: do the steps in order, tick each box, commit + push after each step
(push loop: notes/history.md; rules: notes/owner-rules.md, AGENTS.md). Owner's devices: MacBook (Chrome) + iPhone (Chrome).

## What it is
Owner picked it (Nov 30): every day, 3–6 **mixes** made from your own Music artists, grouped by how alike they are
(a hip-hop mix around Drake and Kendrick, an R&B mix around SZA and The Weeknd…). Each is ~50 songs: your artists'
top songs mixed with similar artists, played with the Song radio engine.

## Running cost: $0 a month (the Song radio / Fans also like sources: ListenBrainz + Deezer, YouTube search, via r.jina.ai)

## Researched (Nov 30)
- app.js For you: checkForYou builds fy.rows (your artist → ListenBrainz similar artists) once a day in the
  background; forYouShelf shows "Artists for you". That's the likeness data the grouping needs (no new reads).
- Song radio: radioSongsOf (an artist's own top 10, Deezer, cached a week), mixRadio / refillRadio / dropArtist /
  heard-this-week, radioPlay / radioSection (Up next), startStation (a radio started from a list).
- homelayout.js rows (ids, titles, dayparts, Edit home), e.g. 'newvideos'.

## My defaults (each: change it?)
1. **How they're grouped:** two of your artists are in the same mix when ListenBrainz lists one as similar to the
   other, or they share several similar artists. Groups of 2+ artists become mixes, biggest first; up to 6. An
   artist alike to no one joins the closest group. With fewer than 4 artists in Music, one mix of everything.
2. **Name:** **"Drake Mix"**, named after the group's most-played artist (from what the Music player played on this
   device; ties: the first in Music), with the other artists listed under it ("Kendrick Lamar, J. Cole, Future").
3. **What's in one:** ~50 songs: 60% your group's artists' top songs, 40% their similar artists you don't have; no
   artist twice in a row; songs heard in the last 7 days to the back. Plays like a station: after 50, carries on as
   radio. Quick skips as Song radio.
4. **Daily:** the mixes are made once a day (the first time Music or Home opens after 6 am), kept for the day; the
   order inside each changes every day.
5. **Where:** **Music → For you**: a **Your mixes** row of square cards at the top (cover = a 2×2 of the group's
   artists' photos from Deezer, the mix name, "Drake, SZA, Future"). **Home**: a **Your mixes** row (new; after
   Latest music videos; Edit home can move or hide it; in all dayparts). Tap = play in the Music player; Up next as
   Song radio with the heading "Drake Mix".
6. **Phone:** same For you row in the Music sheet; Home row where Home shows on the phone.

## How I'll verify
- Unit tests: grouping (linked / shared similar / loners / small libraries / max 6), naming, the 60/40 mix, the daily
  key and order change.
- Real Chrome at 1280 and 390, locally and on multigrid.club with the owner's 14-artist Music pack: For you shows
  the mixes with sensible groups and covers, Home row shows them, tap plays with the right video ids, Up next, a
  mix carries on after 50. YouTube can't play here (stand-in); Deezer pictures may not load on the test machine.

## Steps (tick + commit + push each)
- [x] 1. src/daily-mixes.js: grouping, naming, the mix, daily key + tests.
- [x] 2. Build the day's mixes (fy.rows + radioSongsOf), play one through the radio engine.
- [x] 3. Your mixes in Music → For you (laptop + phone) and the Home row (homelayout + Edit home).
- [ ] 4. Check at 1280 + 390 locally, push, verify live, notes (history, product-map), plan DONE.

## Gotchas found while building
- Step 1: src/daily-mixes.js groupArtists (affinity = listed as similar either way ×10, plus shared similar artists
  when ≥ 2; closest pairs merge up to ⌈n/3⌉; singles are mixes of their own while there's room — change from the
  plan's "joins the closest group", which put unrelated artists together), mixName (plays, then Deezer fans), buildMix
  (3:2, day shuffle, spread, heard last), mixDay (6 am), notePlay/readPlays. Tests: tests/daily-mixes.test.mjs.
- Step 2: app.js buildDailyMixes: likeness from Deezer related (fans-also-like.js deezerRelatedUrl; ListenBrainz alone
  had nothing for many of the owner's artists and named Kanye "Ye") + fy.rows when present (not awaited: MusicBrainz is
  slow); songs via radioSongsOf; reads six at a time (sixAtATime) and retried once — dozens at once dropped
  requests; Christmas songs left out (HOLIDAY_SONG). playMix = a radio with mix: true (radioTitle = the mix name;
  keep = the group's artists, never dropped on a quick skip). beginMusic notes each song's artist (notePlay).
- Step 3: mixesShelf (For you, with Up next above it while a mix plays), mixCards (Home row 'mixes' after
  'newvideos' in homelayout.js + every daypart + old saved layouts). Checked at 1280 and 390 with the Music pack +
  Drake (15 artists): 6 mixes in ~20 s — Drake (Kanye, The Weeknd, Tory Lanez, Yung Bleu), Lil Wayne (Akon, Young
  Dolph), Bad Bunny, Childish Gambino, Fall Out Boy, Michael Jackson; Morgan Wallen, Nickelback and Vegedream had no
  room (past six, like none of the groups). Test: scratchpad mixes.mjs.
- Follow-up (live check): some reads still fail on a cold start, so a mix can come out short (20–40 songs). Mixes are
  kept for the day, so a set with a mix under 40 songs is made again 10 minutes later (kept as `short`); a retry that
  comes out no better keeps the first set and stops retrying for the day. Test: scratchpad mixretry.mjs.
