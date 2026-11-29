# Trivia for songs (Music X-Ray) — plan — DONE, live Nov 29

Any agent can pick this up: do the steps in order, tick each box, commit + push after each step
(push loop: notes/history.md; rules: notes/owner-rules.md "Same feature, every place it makes sense", AGENTS.md).
Owner's devices: MacBook (Chrome) + iPhone. Builds on notes/plans/xray-trivia.md and notes/plans/music-xray.md.

## What it is
The Music player's **About** tab gets **Trivia**, like film/series X-Ray: 5–8 behind-the-scenes facts about the song
playing, each tagged (Background, Recording, Writing, Lyrics, Music video), from the song's Wikipedia article; the
album's article fills in when the song has none. E.g. "Stronger" was conceived as a challenge to compete with
Timbaland and Justin Timberlake; Patrick Stump deliberately slurred the "Sugar, We're Goin Down" chorus.

## Running cost: $0 a month
- Wikipedia (free, no key; About already uses it for the album story): one plain-text request per song (and its
  album when needed), when About opens, cached a week.
- Finding the article: MusicBrainz (About already asks it) — the song's work with its Wikidata link → the English
  Wikipedia page (Wikidata, already used); else title guesses "<Song> (<Artist> song)", "<Song> (song)", "<Song>",
  accepted only when Wikipedia's summary says it's a song/single by that artist.

## My defaults (each: change it?)
1. **Where:** in About, after Credits/Samples/Sampled by and The album, a **Trivia** section (laptop column and
   phone sheet), "From Wikipedia" credit; hidden when fewer than 2 facts.
2. **Sections read (songs):** Background, Development, Writing, Recording, Production, Composition, Lyrics,
   Music video (and their sub-sections). Not reception, charts, accolades, release, track listings, personnel,
   live performances, covers.
3. **Sentences:** the same picker as film Trivia (src/trivia.js): specific facts (names, places, numbers,
   "inspired by", "deliberately", "originally", "directed by"…), no chart/sales/award sentences, no sentences that
   lean on the one before; up to 8, at most 2 per tag (5 when there's one kind of section).
4. **No song article:** up to 4 facts from the album's article (Background and recording, Composition), tagged
   "Album"; none when neither has any.
5. **Speed:** About shows at once; Trivia fills in when it arrives (like Sampled by).

## Researched (Nov 29)
- Wikipedia plain-text extracts (wikiTextUrl in src/trivia.js): Blinding Lights (Background and development; Music
  video → Development: filmed on Fremont Street, Las Vegas and downtown LA, until 6 AM), Hotline Bling
  (Composition; Music video: inspired by Sean Paul's "Gimme the Light", financed by Apple), Take Care (album)
  (Background and recording: Noah "40" Shebib…), Stronger (Background and development: the Timbaland/Timberlake
  challenge; Writing and recording: Nietzsche), Sugar, We're Goin Down (Background: deliberately slurred chorus).
- About today (app.js songAbout): MusicBrainz recording (+ work) → credits, samples; the album story from
  Wikipedia summaries with isAlbumSummary; nothing reads the song's own article.
- workUrl asks inc=artist-rels only: add url-rels to get the work's Wikidata link.

## How I'll verify
- Unit tests with saved extracts (Stronger, Sugar We're Goin Down, Hotline Bling, Blinding Lights, Take Care):
  the music sections are picked, chart/award sentences are not, the named facts come through; the title-guess
  check (a summary that isn't a song by that artist is refused).
- Real Chrome at 1280 and 390, locally then on multigrid.club, stand-in YouTube player: play Kanye "Stronger"
  (Graduation from the Music pack) → About → Trivia with the Timbaland fact; a Fall Out Boy song; an obscure album
  track → album facts or no section; no periwinkle. Wikimedia through Node in the test browser (429 there).
- Not testable here: real YouTube playback.

## Steps (tick + commit + push each)
- [x] 1. src/trivia.js: music sections + song-article check; tests with saved extracts.
- [x] 2. About: find the song's article (work → Wikidata, else guesses), Trivia section (+ album fallback).
- [x] 3. Check at 1280 + 390 locally, push, verify live, notes (history, product-map), plan DONE.

## Gotchas found while building
- src/trivia.js (step 1): productionSections(extract, 'song') reads SONG_SECTIONS (Background, Development,
  Writing, Recording, Production, Composition, Lyrics, Music video…; a Music video's sub-sections keep the "Music
  video" tag) and skips release/reception/charts/accolades/track listing/personnel/covers; triviaFacts(…, { kind:
  'song' }) also needs SONG_TELLING or TELLING, drops CHARTS and SONG_DULL (key/tempo/duration, covers, critics,
  social media, crew credits), half-quotes, and "by"-lists; it cuts ", saying …"/", adding …" tails so a quoted
  fact survives ("Stump … deliberately slurred the lyrics … to make it sound better.").
- Fixtures: tests/fixtures/trivia-song-{stronger,sugar,hotline,blinding,take-care}.json.
- About (step 2): song-xray.js workUrl asks url-rels; wikidataIdOf / enwikiUrl / enwikiOf (Wikidata wbgetentities,
  origin=*) / isSongSummary; app.js songAbout adds songPage (work → Wikidata → enwiki, else "<Song> (<Artist> song)",
  "<Song> (song)", "<Song>" accepted only when the summary's description says song/single and names the artist) and
  albumPage (the album story's page); songTriviaSection fills Trivia (song facts, else up to 4 album facts tagged
  "Album"), cached a week in filmsCached.
- Test script: scratchpad st.mjs (Graduation from the Music pack, stand-in YouTube, MusicBrainz/Wikipedia/Wikidata
  through Node). "Stronger" → 7 facts; "Drunk and Hot Girls" (no article) → 4 Graduation facts.

## Verified live (multigrid.club, Nov 29, 1280 + 390; stand-in YouTube, Wikimedia/MusicBrainz through Node)
- Kanye West "Stronger" (Graduation) → About → Trivia: the Timbaland/Timberlake challenge, the drums (Pharrell, Swizz
  Beatz), Mike Dean's outro, the three studios, the 12-day guerrilla video shoot, the Daft Punk cameos.
- Checked locally: "Drunk and Hot Girls" (no article) → 4 Graduation facts tagged ALBUM.
- Not seen here: real YouTube playback. The Fall Out Boy song was covered by the unit test (deliberately slurred chorus).
