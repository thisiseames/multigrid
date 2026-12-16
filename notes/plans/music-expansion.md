# Music expansion (Dec 16): 10 gaps vs YouTube Music

Owner said **Go** to the approved 10-feature list. Free sources only (YouTube search/channels via r.jina.ai, Deezer
via r.jina.ai, MusicBrainz, Cover Art Archive, Wikipedia, existing charts/new-releases data); new state stays on this
device except hearts (saved Singles in MUSIC, synced through favorites).

## Built
1. **Queue + Up next** (`src/music-queue.js`): ••• on album tracks, Singles, New releases, Music videos, Discover and
   search rows → Play next / Add to queue; heart saves a Single in MUSIC (`ARTIST · TITLE`). Full-screen Now Playing has
   an Up next button opening a desktop right column / phone bottom sheet: queued songs (drag handle to reorder, × to
   remove, tap to jump), then what the album, list, radio or station plays next; queue is saved with the player. A
   sequential list (non-playlist album/mix) auto-advances on song end. Empty queue resumes what was playing before.
2. **Songs tab** (`musicSavedSongs`): every saved Single, newest first, with artist, heart (remove, with Undo), ••• menu
   and Play all (plays as a sequential list). Also lists orphan singles saved in MUSIC.
3. **Music search** (`src/music-search.js`): desktop sidebar field / phone top-bar button; All · Songs · Artists ·
   Albums filters. Local library first, then YouTube songs (searchYouTube), Deezer artists (reader) and MusicBrainz
   release groups (direct) with Play / Add to Music; 10-minute cache per query; opening a local artist/album or remote
   artist returns to Search on Back/Esc. Esc clears text first, then leaves Search.
4. **Listening history** (`src/music-history.js`): `multigrid.musiclog.v1` (1000 plays, 365 days) and
   `multigrid.musicprogress.v1` (12 contexts, 30 days). Continue where you left off card, Jump back in rail, Recap /
   Recently played dialog (year stats, top 5 artists/songs/albums; clear + Undo).
5. **Explore** (`src/music-explore.js`): 16 Deezer genres (fixed ids; list kept 7 days, per-genre chart 6 hours on
   device). Genre page with Start station and Top songs; a station plays the chart in order then grows as radio.
6. **Music Tuner** (`src/music-tuner.js`): Charts hero white **Create a station** pill opens the Tuner dialog — pick up
   to 30 artists (Your artists + Suggested from For you), Song selection Familiar / Blend / Discover (default Blend),
   Artist variety Low / Medium / High (default Medium), Filters Popular / Deep cuts (default Popular; only these two).
   Deezer top 50 per artist: Popular = first 10, Deep cuts = the rest. Progressive build: the station starts as soon
   as the first artist's songs arrive and other artists slot into what's to come; later pools rebuild the upcoming
   queue round-robin so no artist dominates. Saved automatically to **Your stations** in Charts
   (`multigrid.tuner.v1`, max 12, same recipe replaces older copy, × removes); artist pools cached 7 days
   (`multigrid.tunerpool.v1`). Grow/refill uses the reserve then the usual radio similar-artist growth.
7. **Artist page extras**: Top songs (Deezer top 5, covers, play, •••), Playlists shelf from the channel's Playlists
   tab (cached 7 days in `multigrid.musicplaylists.v1`; tap plays it as a playlist), About card (Wikipedia bio +
   Deezer fans card), hero fans line ("… · 25.7M fans on Deezer"); Discover artists get a bio too.
8. **Samples** (`src/music-samples.js`): Samples pill in artist hero (hidden until official videos are known) opens a
   full-screen vertical overlay: 30-second clips from the artist's official Music videos, dedicated createPlayer
   (controls off, cropped 16:9 → 9:16), tap to pause/play, swipe / wheel / arrow keys / chevrons to step, progress bar,
   Play full → mvPlay. Auto-advances after 30 s; with prefers-reduced-motion it pauses at the end instead. Last sample
   stops at 30 s; Esc closes Samples first, then the Music page.
9. **Now Playing extras**: Sleep timer button in full-screen controls (Off / 5 / 15 / 30 / 60 minutes / End of track;
   in-memory only; pauses at expiry or (End of track) instead of advancing; Esc closes the menu first; cleared when
   the player closes). Related "You might also like" in the Up next panel (Deezer related artists → their top songs,
   round-robin, cached via falAsk; tap plays fresh, ••• Play next/Add to queue). Other performances shelf in About (one
   YouTube search "<artist> live performance", `src/music-extra.js` picker drops official videos, lyrics, reactions,
   interviews and other artists; plays as an X-Ray clip via playExtra on desktop / lyrics sheet on phone).
10. **Activity** bell + unread dot in Music top bar (`multigrid.musicactivity.v1`: firstSeen, readAt): sheet lists new
    releases (Play / Add to Music) and new music videos (Play), NEW badges for unread items; opening marks read;
    footer Open New releases. First ever run sets the baseline with nothing unread.

Also Dec 16: **Deezer through JSONP** (`deezerJson`, CSP allows api.deezer.com) because the reader now refuses Deezer; cache `multigrid.fans.v2`, failures not cached; For you rotates daily and on **New picks** (`forYouMix`, `multigrid.foryou.v1`), similar lists cached a day.

Defaults/omissions per plan: no mood/activity filters, no lyric translations, monthly audience replaced by Deezer
fans, no shuffle/repeat (unless asked), no playlists editor, no uploads, no automatic Daily mixes, nothing autoplays
after reload.

## Also fixed Dec 16
- Step 1 regression: `musicVideosSection` and `newVideosStrip` evaluated `makeCardMoreButton({ … video … })` outside
  the `videos.map` callback → `ReferenceError: Can't find variable: video` whenever an artist had official videos, which
  made artist tiles and the sidebar New releases tab unclickable. Both card expressions fixed.
- Queue panel class renamed `.music-queue-panel` (the chart radio Up next section already used `.music-upnext-panel`).
- Home: GUIDE tab hidden while Home is visible (channelOverlayFor returns null when `#home` isn't hidden; syncHome
  re-syncs overlays; CSS `#stage:has(.home:not([hidden])) .channel-overlay` fallback).
- Movies/Shows pill on Popular on switched to the Atlantic enclosed-pill style (outer translucent capsule, white inner
  pill).
- lists.json: restored RT Certified Fresh / Verified Hot / Most Popular TV art lost by the Dec 16 19:57 job (JustWatch
  returned 0/20); build-lists.mjs now keeps previous art per title and keeps the old list whole if a run finds no art.
- Popular on services: expanded from 7 to 16 (Peacock Premium, Crunchyroll, Starz, AMC+, MGM Plus, Discovery+, Shudder, BritBox,
  Pluto TV) in tools/popular-rows.mjs + src/popular.js; popular.json regenerated locally; The Roku Channel and Tubi TV
  were removed later the same day on the owner's ask.

## Verification
Unit tests: tests/music-queue, music-history, music-search, music-explore, music-tuner, music-samples, music-extra,
popular, favorites (CSP/files hash). Local WebKit (mocked) desktop 1440 + phone 390 per feature: queue-check,
history-check, songs-check, search-check, explore-check, tuner-check, artist-check, samples-check, extra-check,
activity-check, fixes-check, popular-check. Live: files checked after deploy on multigrid.club.
