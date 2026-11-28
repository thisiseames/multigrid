# Music in this episode (series X-Ray) — plan — DONE, live Nov 28

Any agent can pick this up: do the steps in order, tick each box, commit + push after each step
(push loop: notes/history.md; rules: notes/owner-rules.md, AGENTS.md). 

## What it is
A **Music in this episode** section in series X-Ray: every song used in the episode the tile is on, in
order, each with what's happening in the scene ("Sam arrives in London", "Ending scene") and **Play**.

## Running cost: $0 a month
- Tunefind (tunefind.com), read through r.jina.ai (free reader MULTIGRID already uses; about 20 reads a
  minute without a key): 2 reads the first time an episode's X-Ray opens (the season page for the
  episode list, then the episode page), kept for the visit. No job, no server, no account.
- Play: MusicBrainz (free, already used by Music X-Ray; ~1 request a second, queued) finds the song's
  official YouTube link: 2 requests, only when you tap Play.
- At a limit: the section says "Songs in a moment" and tries again once; nothing else is affected.

## My defaults (each: change it?)
1. **Where:** in series X-Ray after the episode (This episode / Episodes) and before Extras. Shown only
   when Tunefind lists songs for that episode. Films: not in this first version.
2. **Each song:** title, artist, the scene line (when Tunefind has one), and Play. Up to 30 songs.
3. **Play** plays the song like an X-Ray trailer: laptop in its own tile with the sound (the other tiles
   mute, then get their sound back when it ends or closes); phone at the top of the X-Ray sheet. Songs
   with no official YouTube link in MusicBrainz show "Not found to play" instead of playing a guess.
4. **Finding the show on Tunefind:** its name as Tunefind writes addresses (lowercase, words joined by
   "-": "The West Wing" → the-west-wing). If that page doesn't exist, no section (no fuzzy guessing).
5. **Which episode:** from the tile's season/episode (the same one X-Ray already shows); Tunefind's
   season page lists episodes in order, E1 first.
6. A small "Songs from Tunefind" line under the section.

## Researched
- r.jina.ai reads Tunefind pages (Nov 28): Black Doves S1 = 22 songs; S1 E1 page lists "Lonely This
  Christmas — Mud · Sam arrives in London" and "Bang Bang — Nancy Sinatra · Ending scene". The season
  page links each episode (/show/black-doves/season-1/262362 … 262367, in order).
- Show addresses by name work: severance (S2: 70 songs), the-west-wing (S1: 159), mobland (S1: 66).
- MusicBrainz recordings often carry official YouTube / YouTube Music links (Music X-Ray uses the same
  path for samples: search → recording → url-rels).
- Reading Tunefind's pages can break if they change their site (like X/TikTok pages read the same way).

## How I'll verify
- Unit tests with saved Tunefind pages (as jina returns them): episode links in order, songs with
  artist and scene line, missing show/episode handling.
- Real Chrome at 1280 and 390, locally then on multigrid.club, throwaway profiles: Black Doves S1 E1 →
  X-Ray → Music in this episode lists Lonely This Christmas (Mud) with "Sam arrives in London" and
  Bang Bang (Nancy Sinatra) "Ending scene"; Play opens the song (tile / sheet) with the other tiles
  muted, sound back after; a show Tunefind lacks has no section.
- Not testable here: real YouTube playback (stand-in player).

## Steps (tick + commit + push each)
- [x] 1. src/episode-music.js: Tunefind addresses (via jina), parse episode list and songs. Tests.
- [x] 2. The section in series X-Ray (laptop + phone), cached per episode.
- [x] 3. Play: MusicBrainz link on tap, play like a trailer.
- [x] 4. Check at 1280 + 390 locally, push, verify live, notes, plan DONE.

## Gotchas found while building
- The season page lists each episode's song count ("E3 | The Coming Night 0 Tracks"): episodes with 0
  songs get no second read and no section.
- An episode page also carries "Popular Songs" (other episodes' songs) after "## Music Details": only the
  part between the episode title and "Music Details" is the episode's list.
- A show Tunefind doesn't have comes back as its "# 404!" page (HTTP 200 from the reader).
- **Changed from default 3 (tell the owner):** MusicBrainz had no YouTube link for Mud's "Lonely This
  Christmas" in its top copies (compilations). Play now reads a YouTube search through r.jina.ai first and
  takes the top result whose title names the song AND the artist, skipping mixes, live takes, covers,
  remixes and reactions, preferring "Official"; MusicBrainz's official link is the fallback. No match →
  "Not found to play" (no blind guess).
- The section fills in after X-Ray draws (placeholder section, hidden until songs arrive), so X-Ray never waits.
- The YouTube search read is slow on the cloud test machine (10+ s); the row says "Finding the song…" meanwhile.
- Fixtures: Tunefind's long tracking links shortened to keep them small.

## Verified live (multigrid.club, Nov 28, 1280 + 390)
- Black Doves S1 E1 (atlantic.bz/watch/225385/1/1) → X-Ray: Music in this episode after Episodes with
  "Lonely This Christmas · Mud · Sam arrives in London." and "Bang Bang · Nancy Sinatra · Ending scene";
  Play → Mud's official video (NJ6kJ7GWtv0) in its own tile with the sound, Black Doves muted (laptop) /
  in the sheet (phone). S1 E3 (0 songs on Tunefind): no section, one read only. No page errors.
- Not seen here: real YouTube playback (won't play on the cloud test machine).
