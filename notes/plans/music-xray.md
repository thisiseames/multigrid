# Music X-Ray: credits, samples and the album — plan — DONE, live Nov 28

Any agent can pick this up: do the steps in order, tick each box, commit + push after each step
(push loop: notes/history.md; rules: notes/owner-rules.md, AGENTS.md). 

## What it is
For the song playing in the Music player, an **About** view beside Lyrics:
- **Credits**: producers, writers, featured artists, mixing (and other roles MusicBrainz lists).
- **Samples**: the songs it samples, each with **Play** (the original plays right away), and
  **Sampled by**: songs that later sampled it.
- **The album**: its picture, year and a short story from Wikipedia.

## Running cost: $0 a month
- MusicBrainz (musicbrainz.org/ws/2): free public music database, no key, no account, browsers can
  ask it directly (CORS `*`, checked Nov 28). Its limit is about 1 request a second per address; over
  that it answers 503 for everything until the rate drops. MULTIGRID asks one at a time, at least
  1.1 s apart: a song is 3–6 requests (find the song, its credits, its writers, a link for each
  sample), so 4–7 seconds when About is opened, then kept for the visit.
- Wikipedia (summary of the album): free, already used by X-Ray. 1 request per album.
- No job, no server, nothing stored on the device or synced. At a limit the view shows what it has and
  says "More in a moment"; music keeps playing.

## My defaults (each: change it?)
1. **Where:** the Lyrics column (laptop right-hand column; phone sheet) gets two tabs: **Lyrics** and
   **About**. The dock button opens it (on Lyrics, or on About when a song has no lyrics), so it
   shows whenever either exists. No second button in the dock.
2. **Asked only when About is opened** (not for every song as it starts), to stay well inside
   MusicBrainz's 1-a-second limit while you skip through an album.
3. **Credits order:** Producers, Writers, Featuring, then Mixing, Engineering, Instruments, others; a
   person listed twice under one role shows once; at most 8 names per role with "+ N more".
4. **Samples:** each with title, artist, year and Play. Play pauses the album and plays the original
   like X-Ray's trailers: laptop in its own tile with the sound, closing itself at the end; phone in
   the sheet. Your album picks up again (paused where it was) when the sample closes. Samples with no
   playable link show without Play.
5. **Sampled by:** up to 6, newest first, same Play.
6. **The album:** cover (the music player's), year, the first ~3 sentences of its Wikipedia page and
   a "More on Wikipedia" link. Only if Wikipedia's page is the album (its description says album).
7. **Finding the right song:** MusicBrainz has many copies of a hit (singles, compilations, remasters).
   Pick the one on this album with the closest length; if it has no credits, try the next best once.
8. A small "Credits from MusicBrainz · album story from Wikipedia" line at the bottom.

## Researched
- Kanye West "Stronger" (MusicBrainz, Nov 28): producers Mike Dean and Ye, programming Timbaland, mix
  Manny Marroquin, engineers, instruments; "samples material: Harder, Better, Faster, Stronger".
  The sampled recording (Daft Punk) carries links incl. `music.youtube.com/watch?v=JhulBGMA7G4`
  (plays in a YouTube tile; oEmbed confirms the official video).
- Writers live on the song's "work" (a second lookup: work?inc=artist-rels → composer/lyricist/writer).
- "Sampled by" = the same samples relation pointing the other way on the recording lookup.
- MusicBrainz rate limit doc (read Nov 28): 1 request/s per IP, 503 for all requests over it;
  browsers' own User-Agent isn't "anonymous". Search can't set the length, so candidates are ranked
  by length and album after the search (search results include releases and length).
- The Music player knows title, artist, album and length (as used by Lyrics). The trailer player
  (playExtra / playExtraInSheet) already handles "plays, then closes itself".
- musicbrainz.org and en.wikipedia.org are already allowed on the cloud test machine.

## How I'll verify
- Unit tests with saved MusicBrainz answers: picking the right recording among copies, credits
  grouped and de-duplicated, writers from the work, samples / sampled-by both ways, playable link
  from URL relations (YouTube / YouTube Music), the 1.1 s spacing and 503 handling.
- Real Chrome at 1280 and 390, locally then on multigrid.club, throwaway profiles: Music → Kanye →
  Graduation → Stronger → About shows Mike Dean, Ye, Timbaland and "Samples: Daft Punk — Harder,
  Better, Faster, Stronger"; Play opens it (laptop tile / phone sheet) and the album pauses, then the
  album is back when it closes; Late Registration's album story shows; Lyrics/About tabs switch;
  a song with no samples just has no Samples section; no periwinkle; nothing over a Twitch tile.
- Not testable here: real YouTube playback (stand-in player, as for Lyrics).

## Steps (tick + commit + push each)
- [x] 1. src/song-xray.js: MusicBrainz search/lookup addresses, pick the recording, parse credits /
       writers / samples / sampled-by / playable links, one-at-a-time queue. Tests + fixtures.
- [x] 2. About tab in the Lyrics column (laptop + phone): credits, samples with Play, sampled by,
       album story; dock button shows when lyrics or About exist.
- [x] 3. Sample Play: pause the album, play like a trailer, album back after.
- [x] 4. Check at 1280 + 390 locally, push, verify live, notes (history, product-map), plan DONE.

## Gotchas found while building
- **Changed from default 5 (tell the owner):** MusicBrainz's "sampled by" lists are mostly bootlegs and
  mashups, alphabetically (Daft Punk's has 18: "Android Porn x T-1000", …, and Kanye's "Stronger").
  "Newest first, up to 6" would show noise, so Sampled by shows songs by artists in your MUSIC folder
  first (up to 6) and the rest as "+ N more on MusicBrainz" (a link to the song's MusicBrainz page).
- The cloud test machine shares its address, so MusicBrainz often answers 503 here; the app must wait
  and retry (owner's home address won't share the limit). Fixtures were fetched 3+ s apart with retries.
- The dock button now shows for any playing song (About can always be asked); it opens on Lyrics when there are words.
- Wikipedia answers 429 to this cloud test machine's shared address (as on Nov 23), so the album story couldn't be seen here; the request retries once (wikiJson). Owner check: The album section under Graduation/Late Registration.
- Samples' year comes from the play-link lookup (relation recordings carry no release date).
- Search fixture trimmed to the fields used; recording fixtures had release media/packaging dropped.

## Verified live (multigrid.club, Nov 28, 1280 + 390)
- Graduation → Stronger → Lyrics / About tabs; About: Producers Mike Dean, Ye; Writers incl. Daft Punk
  and Edwin Birdsong; Mixing, Engineering, Recording, Programming (Timbaland), Arrangement,
  Instruments; Samples: Harder, Better, Faster, Stronger · Daft Punk · 2001 with Play → album paused,
  Daft Punk's official video in a tile (laptop) / in the sheet (phone). No page errors.
- Not seen here: the album story (Wikipedia 429s this machine) and Sampled by on a song where one of
  the owner's Music artists sampled it (logic + unit tests with Daft Punk's real answer).
