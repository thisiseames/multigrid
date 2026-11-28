# Lyrics in the Music player — plan — DONE, live Nov 28

Any agent can pick this up: do the steps in order, tick each box, commit + push after each step
(push loop: notes/history.md; rules: notes/owner-rules.md, AGENTS.md). 

## What it is
A **Lyrics** view for the song playing in the Music player, like Apple Music and Spotify: the words
scroll with the song, the current line is bright white and the others dim, and tapping a line jumps
the song there. Songs with only plain lyrics show the words without timing. Laptop and phone.

## Running cost: $0 a month
- LRCLIB (lrclib.net): free public lyrics library, no key, no account. CORS-open, so the browser asks
  it directly; no job, no server, GitHub Pages stays free.
- Metered by requests per address: ~45 a minute anonymous, ~90 a minute when the request names the
  app (`Lrclib-Client: MULTIGRID (https://multigrid.club)`). MULTIGRID asks once per song (one
  request, a second only if the first finds nothing), so a whole album is ~15–30 requests over 45+
  minutes. At the limit LRCLIB answers 429 with Retry-After: MULTIGRID waits that long (plus a little)
  and the Lyrics view says "Lyrics in a moment" meanwhile; nothing else is affected.
- Registering an app with LRCLIB would raise the limit but needs an account: not done (no sign-ups
  without the owner's yes, and it isn't needed).

## My defaults (each: change it?)
1. **Where (laptop):** a right-hand column, the same slot X-Ray and Game mode use, never over a
   stream (Twitch rule). Opening Lyrics closes X-Ray/Game mode there, and the other way round.
2. **Where (phone):** a sheet, like X-Ray's, with the mini player still showing.
3. **How you open it:** a Lyrics button (quote-mark icon) in the music dock beside Open music, and a
   Lyrics tab in the Music menu's now-playing view. Hidden for songs LRCLIB has no lyrics for.
4. **Line by line**, not word by word (LRCLIB has word timing for only some songs). The current line
   is white #f5f5f7, larger; past and coming lines dim. The view keeps the current line about a third
   from the top. Instant: no animation, it just moves (owner's "instant, always" rule).
5. **Tap a line** → the song jumps to it. Scrolling by hand pauses the auto-follow for 5 seconds.
6. **Timing safety:** official music videos can be longer than the song (intros, skits). If the
   playing video's length differs from LRCLIB's song length by more than 3 seconds, the lyrics show
   without timing (plain), so they're never shown out of step.
7. **Matching the song:** artist = the MUSIC artist card's name; title = the album page's song name,
   or the YouTube title cleaned of "Artist - ", "(Official Video)", "[Audio]", "ft. …" and the like.
   Ask `/api/get` with title, artist, album and length; if not found, `/api/search` by title + artist
   and take the closest length. Instrumentals say "Instrumental".
8. **Remembered** only for the visit (in memory). Nothing new is stored on the device or synced.
9. A small "Lyrics from LRCLIB" line at the bottom of the view (credit, as for TVmaze/Wikipedia).

## Researched
- LRCLIB docs (lrclib.net/docs, read Nov 28): free, no key; CORS `*`; limits above; must honour
  Retry-After; ask one request at a time with a short gap. Fields: syncedLyrics (LRC with
  [mm:ss.xx] line times), plainLyrics, duration, instrumental. `/api/get` matches only within ±2 s
  of the given length, so the length must be the real one.
- LRCLIB has Eminem "Lose Yourself" (duration 320 s) with lyrics (checked Nov 28 via r.jina.ai).
- The Music player already knows the playing song's title (`musicCurrentTrack().title` or
  `musicState.trackTitle`), the artist (`musicState.artist`), the album (`musicState.albumName`) and
  the position/length (`musicPlayer.info()` → `{ at, length }`), and can seek (YouTube player).
- lrclib.net is blocked on this cloud test machine; building/testing needs it added to the test
  environment (an approval prompt for the owner). The owner's own browser is unaffected.
- YouTube won't play on the cloud test machine, so sync is tested with the stand-in YouTube player
  used for X-Ray trailers (it reports a moving position), plus real LRCLIB answers.

## How I'll verify
- Unit tests: LRC parsing (times, blank lines, [offset]), title cleaning (real YouTube titles from
  the MUSIC folder), which line is current for a given time, the 3-second length rule.
- Real Chrome at 1280 and 390, locally then on multigrid.club, with throwaway profiles (nothing
  touches the owner's data): Music → an Eminem album from the MUSIC pack → a song → Lyrics opens
  with LRCLIB's words; with the stand-in player moving, the white line follows; tapping a line seeks
  there; a song LRCLIB lacks shows no Lyrics button; phone sheet opens and closes; X-Ray and Lyrics
  swap in the right column; no periwinkle; nothing over a Twitch tile.
- Not testable here: real YouTube playback timing. Owner check: one song on the laptop.

## Steps (tick + commit + push each)
- [x] 1. src/lyrics.js: clean titles, parse LRC, current line for a time, length rule, LRCLIB
       request addresses + answer parsing (incl. 429/Retry-After). Tests with saved LRCLIB answers.
- [x] 2. Lyrics view: laptop right column + phone sheet; follows the player's position; tap to seek;
       hand-scroll pause; credit line.
- [x] 3. Lyrics button in the music dock and the Music menu; hidden when no lyrics.
- [x] 4. Check at 1280 + 390 locally, push, verify live, notes (history, product-map), plan DONE.

## Gotchas found while building
- lrclib.net allowed in the cloud test environment (Nov 28). LRCLIB's CORS allows the `Lrclib-Client` header (checked: access-control-allow-headers lists it).
- The phone sheet covers the screen, so it carries the player's own controls (prev / play / next / volume) under its header.
- Test stand-in: the YouTube API fake must honour playVideoAt / getPlaylistIndex, or the player jumps to track 1 (a skit) and the length rule correctly shows plain words.
- LRCLIB records carry a big `lyricsfile` YAML field; test fixtures have it stripped to stay small.

## Verified live (multigrid.club, Nov 28, 1280 + 390)
- Music → KANYE WEST → LATE REGISTRATION → Heard 'Em Say: one LRCLIB ask (get, matched), Lyrics button
  shown, 49 timed lines, the white line moves on with the (stand-in) player, tapping a line jumped
  the song to 75 s, closing works. Laptop: 360 px column beside a 920 px grid. Phone: sheet with the
  player's controls. No page errors.
- Not seen here: real YouTube playback timing (YouTube won't play on the cloud test machine);
  "no lyrics → no button" is logic-only (the button shows only when LRCLIB returned words).
