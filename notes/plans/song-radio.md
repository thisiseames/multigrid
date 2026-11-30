# Song radio — DONE (Nov 30; live)

Any agent can pick this up: do the steps in order, tick each box, commit + push after each step
(push loop: notes/history.md; rules: notes/owner-rules.md, AGENTS.md). Owner's devices: MacBook (Chrome) + iPhone (Chrome).

## What it is
Owner picked it (Nov 30): **Radio** on a song or an artist starts a queue that never ends: that artist's top songs
mixed with songs from similar artists, played in the existing Music player.

## Running cost: $0 a month
- ListenBrainz similar artists + Deezer top songs, both free with no key, read through r.jina.ai (as Fans also like).
- Each song's YouTube video from the existing songLink (YouTube search through the reader, MusicBrainz fallback).

## Researched (Nov 30)
- fans-also-like.js: similarUrl (ListenBrainz by MusicBrainz id), deezerSearchUrl, deezerTopUrl, parseSimilar, parseTop.
- app.js songLink({ title, artist }) → YouTube id (cached); pickAddArtist / artistOwnSongs (the artist's own songs only).
- app.js beginMusic(group, album, tracks, index): a queue of { id, title, cover } with no playlist steps through
  musicState.tracks (musicStep); the iPhone keeps the ready-made player (loadNow) so the next song keeps its sound.

## My defaults (each: change it?)
1. **Where Radio is:** a **Radio** button on each artist's page in the Music menu, and **Radio from this song** in the
   Music player (laptop dock and the phone's Music sheet).
2. **The mix:** the song you started from first, then the artist's top songs mixed with the top songs of their 10 most
   similar artists — about 1 of theirs to every 2 from others, never the same artist twice in a row. Similar artists
   include ones already in your Music and new ones.
3. **Never ends:** when 5 songs are left, the next similar artists' songs are added (artists of songs you liked
   lead: a song played to the end counts).
4. **Skips teach it:** skip a song in its first 30 seconds and that artist's other songs leave this radio. Songs you
   heard in the last 7 days go to the back (kept on this device).
5. **Up next:** the Music menu shows "Radio · Drake" with the next 10 songs; tap one to jump to it, × to remove it.
6. **Finding videos:** each song's YouTube video is found just before it's needed (the next 2 ready ahead); a song
   with no video is skipped quietly.
7. **Add from the radio:** a song from an artist you don't have shows **+ Artist** (the same add as Find new artists).

## How I'll verify
- Unit tests: the mix (ratio, no artist twice in a row, seed first), refill at 5 left, skip removes the artist,
  heard-this-week to the back.
- Real Chrome at 1280 and 390, locally and on multigrid.club: Radio from Drake → queue of real songs from Drake and
  similar artists, Next moves through it, a quick skip removes that artist, Up next list and jump/remove, refill.
  YouTube can't play on the test machine (stand-in), so checked by the video ids handed to the player.
- Can't check here: the iPhone's real sound between songs. The owner checks that on the iPhone.

## Steps (tick + commit + push each)
- [x] 1. src/song-radio.js: the mix, refill, skips, heard-this-week + tests.
- [x] 2. Radio in the Music player: start from an artist or song, find videos ahead, Next/auto-next, refill.
- [x] 3. Up next in the Music menu (jump, remove), + Artist, Radio buttons (artist page, player, phone sheet).
- [x] 4. Check at 1280 + 390 locally, push, verify live, notes (history, product-map), plan DONE.

## Gotchas found while building
- Step 1: src/song-radio.js mixRadio (seed first; 1 own : 2 others round-robin; spread so no artist twice in a row;
  heard to the back), refillRadio, radioNeedsMore (5 left), dropArtist, removeFromRadio, nextSeedArtist,
  readHeard/markHeard (multigrid.radioheard.v1, 7 days), pickRadioVideo. Tests: tests/song-radio.test.mjs.
- Steps 2–3 (app.js): startRadio plays the artist's own songs at once and mixes the 10 similar artists into the
  unplayed part when they arrive (waiting for them first made the start 20–70 s). radioVideo = the artist's cached
  official video (Music videos) or one HTML YouTube search read with readYouTubeSearch + pickRadioVideo (own channel
  first — the text search picked a fan "lyrics" upload); no MusicBrainz fallback (12 s+). radioPlay looks up the
  next two at the same time; a song slower than 3 s moves behind the next one if that's ready. musicState.radio:
  musicStep → radioStep; the player's onEnded → radioEnded (beginMusic clears onEnded for everything else). From
  the song playing: musicState switches to the radio in place (the song keeps playing). Quick skip never drops the
  starting artist. Up next only on the Music menu's first page (Artists tab). The menu's own now-bar hides "Open
  music" (it opened the menu you're in) to make room for the Radio button. Radio isn't restored after a reload
  (restoreMusic needs a playlist). Deezer covers can't load on the test machine. Test: scratchpad radio.mjs.
