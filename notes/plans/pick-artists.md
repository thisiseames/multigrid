# Pick One for artists — DONE (Nov 29; live — owner to hear the clips)

Any agent can pick this up: do the steps in order, tick each box, commit + push after each step
(push loop: notes/history.md; rules: notes/owner-rules.md, AGENTS.md). Owner's devices: MacBook (Chrome) + iPhone (Chrome).

## What it is
Owner (Nov 29): Pick One for music should be for **adding new artists**, not for playing a song ("You wouldn't do a
pick one for 2 minutes to play a 5-minute song"). Two artists you don't have yet, side by side; you tap the one you'd
rather follow; after ~10 rounds you get **Artists for you** with **+ Add**, which puts them in your Artists (MUSIC
folder) so New releases and Singles follow them.

## Running cost: $0 a month
- Nothing new: ListenBrainz similar artists and Deezer (pictures, top songs, 30-second clips) through r.jina.ai, as
  Fans also like already does; the Charts row's artists (charts.json, the existing job). No key, no account.

## My defaults (each: change it?)
1. **Where:** a **Find new artists** card at the top of Music → **For you** (laptop and phone). It opens the same
   full-screen two-card sheet as Pick One (same look, white button, instant).
2. **Each card:** the artist's photo, name, "Like Drake, SZA" (which of your artists they're close to) or "On the
   charts", and their best-known song's title. **Hover (laptop) / press and hold (phone) = 30 seconds of that song**;
   letting go stops it. Tap the card = "I'd rather follow this one".
3. **Neither** = a new pair. **Already know them** (on each card) = never shown again.
4. **Narrowing:** the first 4 pairs are broad (artists close to different ones of yours, plus a chart artist); after
   that, pairs come more and more from artists similar to the ones you picked (their own similar lists).
5. **Result:** after 10 rounds, **Artists for you** — up to 6, best match first, each with photo, "Like …", Play top
   song (Music player) and **+ Add**. "Keep going" for 10 more rounds.
6. **+ Add:** saves the artist's YouTube channel to MUSIC (found from their top song's official video, as Add to
   Music already does) plus their best-known album, so their card has something to play. Already-added artists
   never appear in a pair.
7. **Sync:** your picks and "Already know them" marks sync between the MacBook and the iPhone (like Pick One's).
8. Artists you have already are left out everywhere.

## Researched (Nov 29)
- src/pick-one.js (films/series): nextPair / picksFor / taste picks+seen; app.js openPickOne / drawPickOne (sheet UI to
  reuse); sync `tp:` / `ts:` items.
- src/fans-also-like.js: similarUrl (ListenBrainz), deezerSearchUrl / pickDeezer (picture), deezerTopUrl / parseTop
  (top songs with preview), isMine / forYou; app.js falMbid / falSimilar / forYouShelf / falPlaySong / falAddAlbum
  (channel from oEmbed of a song's video → saveFavorite to MUSIC).
- charts.json (Charts row): artist names for the "On the charts" cards.

## How I'll verify
- Unit tests: the pool (yours left out, Already know them left out), broad-then-narrow pairs, the result ranking,
  sync items (picks / known marks travel, merge).
- Real Chrome at 1280 and 390, locally and on multigrid.club: open from For you, 10 rounds, Neither, Already know
  them, result list, + Add puts the artist in Artists (card + album), Play top song, phone press-and-hold clip, two
  synced profiles share picks. No periwinkle; instant.
- Not testable here: hearing the Deezer clips (Deezer's media is blocked on the test machine) — checked by the clip
  address being set; the owner hears it.

## Steps (tick + commit + push each)
- [x] 1. src/pick-artists.js: pool, pairs (broad → narrow), result ranking, taste + tests; sync items.
- [x] 2. The sheet: Find new artists card, two artist cards with clip on hover/hold, Neither / Already know them,
       result list with Play and + Add (laptop + phone).
- [x] 3. Check at 1280 + 390 locally, push, verify live, notes (history, product-map), plan DONE.

## Gotchas found while building
- Step 1: src/pick-artists.js — artistKey, leadArtist (chart credit → lead; NOT split on commas: "Tyler, The
  Creator"), artistPool(rows, chartNames, mine, known), neighbours(taste, similarOf), nextArtistPair (broad 4
  rounds: different circles / chart vs similar; then lead with neighbours of your picks), artistsForYou (wins,
  neighbours; losers-only and known left out), mergeArtistTaste. sync.js `ap:` picks / `ak:` known marks, listsOf
  returns artistTaste. fans-also-like.js parseTop now keeps Deezer's 30-second `preview` (https only).
- Step 2: app.js pickArtistsPromo (top of For you), openPickArtists / artistNext / artistChoose / artistKnown /
  artistLearn (a pick's own ListenBrainz similar list joins the pool and drives `neighbours`), artistCard (hover =
  clip on laptop; touch hold 300 ms = clip, and that release isn't a pick), drawPickArtists, pickAddArtist.
  multigrid.pickartists.v1; 'multigrid:pickartists' → Sync. Gotchas:
  - checkForYou returned at once when a look-up was already running, so the sheet got no similar artists and
    fell back to chart artists only → it now returns the running promise (fy.running).
  - An artist with a channel but no album/single doesn't show in Music (musicArtistGroups) → + Add saves the top
    song's album (nrFind) or, failing that, the top song as a single (ARTIST · SONG watch link).
  - December charts are Christmas songs → HOLIDAY_SONG filter on chart artists; charts top 25 only.
  - Deezer top songs are cached under `top2:` (the older `top:` cache has no preview field).
  - Phone: .pa-card 2:1 so both cards fit; .pick-kinds hidden so the close button sits right.
- Test: scratchpad pa.mjs (MusicBrainz routed through Node; play() stubbed to record clip addresses).
  - Deezer's top list includes songs they're only featured on (Lil Wayne → GloRilla's "Sticky"), so + Add failed:
    artistOwnSongs puts their own songs first, + Add tries up to three, and only accepts a channel whose name
    contains the artist's ("LilWayneVEVO", "Lil Wayne - Topic") so it can never save the wrong artist's channel.
