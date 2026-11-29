# Music videos — DONE (Nov 29; live)

Any agent can pick this up: do the steps in order, tick each box, commit + push after each step
(push loop: notes/history.md; rules: notes/owner-rules.md, AGENTS.md). Owner's devices: MacBook (Chrome) + iPhone (Chrome).

## What it is
Owner said yes (Nov 29) to: a **Music videos** shelf on every artist page in Music (their official videos), playable
in the Music player with a **Watch big** option, **Play all videos**, and a **New music videos** row from your
artists.

## Running cost: $0 a month
- Nothing new: each artist's YouTube channel (already in the MUSIC folder) read through r.jina.ai the way the app
  already reads channels (loadYouTubeChannel), plus one YouTube search per artist (as the Music player's song
  search does). No key, no account.

## My defaults (each: change it?)
1. **Shelf:** on the artist page after Albums and Singles: thumbnail, title, "3 years ago". Up to 20, newest first.
   Only official videos: title has "Official Video", "Official Music Video" or "(Video)", or the upload is from the
   artist's VEVO channel. No Shorts, lyric videos, visualisers, interviews, live streams, trailers.
2. **Where the videos come from:** the newest uploads on the artist's own channel (Videos tab) **plus** one YouTube
   search "ARTIST official music video" (kept only if the video is from their channel, their VEVO or "ARTIST - Topic"),
   so older hits ("Blinding Lights") show even when the channel has posted a lot since. Kept a day.
3. **Tap a video:** plays in the Music player (dock), with lyrics/About/trivia like any song.
4. **Watch big:** a button in the dock while a music video plays: laptop → a full tile on the wall (the dock closes;
   it's the same video at the same moment); phone → full screen. Back → returns to the dock.
5. **Play all videos:** at the top of the shelf; plays them back to back in the Music player.
6. **New music videos row:** on Home and at the top of Music → New releases: official videos posted in the last
   **30 days** by your artists, newest first; hidden when there are none. Checked once a day.
7. Laptop and phone the same.

## Researched (Nov 29)
- src/youtube-channel.js loadYouTubeChannel(id, {tab:'videos'}) → { header, videos: [{ id, title, cover, duration,
  views, published }] } (about 30 newest, 10-minute cache).
- src/episode-music.js youtubeSearchUrl / pickSearchVideo (one YouTube search page through the reader).
- app.js artist page: buildMusicMenu mode 'artist' (Albums, musicSinglesSection, onScreenSection, onStageSection,
  fansSection); beginMusic(group, album, tracks, index) plays one video or a queue; New releases shelf/Home row
  (src/new-releases.js, homelayout.js) as the model for the new row.

## How I'll verify
- Unit tests: official-video filter (keeps "Official Video", drops lyric/visualiser/Shorts/interviews), merge of
  channel + search results (no repeats, only their channels), "posted in the last 30 days" from "2 weeks ago" text.
- Real Chrome at 1280 and 390, locally and on multigrid.club: The Weeknd / Kanye shelves list real official videos;
  tap plays in the dock; Play all advances; Watch big → tile / full screen and Back; New music videos row shows or
  hides correctly. YouTube can't play on the test machine (stand-in player), so playback is checked by the video id
  handed to the player.

## Steps (tick + commit + push each)
- [x] 1. src/music-videos.js: official filter, merge, recent + tests.
- [x] 2. Artist page shelf + Play all + tap plays in the dock (laptop + phone).
- [x] 3. Watch big (tile / full screen) and Back.
- [x] 4. New music videos row (Home + Music → New releases).
- [x] 5. Check at 1280 + 390 locally, push, verify live, notes (history, product-map), plan DONE.

## Gotchas found while building
- Step 1: src/music-videos.js (isOfficialVideo, isTheirs, ageDays, musicVideos, recentVideos, videoSongTitle,
  videoSearchUrl) + youtube-channel.js readYouTubeSearch (search page HTML → videos with channel + channelId).
  One search "ARTIST official music video" already returns ~12–20 real official videos with channel ids and "2w
  ago" dates (checked on The Weeknd), so the shelf limit is 20 (12 cut "Blinding Lights"). ageDays: match the long
  unit words first ("1 month" read as minutes before).
- Step 2: app.js mvLoad (search page as HTML + channel Videos tab, kept a day in multigrid.musicvideos.v1),
  musicVideosSection (after Singles; Play all; tap → mvPlay → beginMusic with the videos as a queue, album
  `videos: true` → musicState.videos). Gotcha: on the phone the ready-made player was made from an album playlist,
  so its playlist counter (1/14) overwrote the queue's place and Next stepped the old playlist → startMusicTimer
  and musicStep only use the player's playlist buttons when musicState.list is set. Test: scratchpad mv.mjs;
  phmusic.mjs now opens Music from the phone's Music tab.
- Step 3: dock button .music-now-big (shown only when musicState.videos) → musicWatchBig: the video at the same
  second becomes a tile (mode 'add', sound on); the tile gets a strip button .strip-music-back (grid-view
  handlers.musicBackFor / onMusicBack; `mvBig.pending` so the strip built during addStream already has it) and
  the phone stream sheet a "Back to the Music player" big button → musicBack: removes the tile, beginMusic with
  the saved queue at the tile's second. Gotchas: musicAlbumFromState must carry `videos` or Next loses Watch big;
  on the phone Watch big keeps the player (paused, hidden, no state — the ready-made state) so Back reuses it inside
  the tap (a new player would be refused sound by the iPhone).
- Step 4: homelayout.js row `newvideos` ("New music videos") right after `newmusic` (also in every daypart order;
  homelayout tests updated). app.js newMusicVideos / checkNewVideos (once a day, one artist at a time,
  multigrid.musicvideos.day) / newVideoCards (Home) / newVideosStrip (top of Music → New releases; the tab now
  shows when there are new videos too and counts them). Pictures: YouTube's plain mqdefault.jpg — the search page's
  thumbnails are signed links that can stop working (store key bumped to multigrid.musicvideos.v2). Test: mv2.mjs.
- Follow-up (owner, Nov 29: "New music videos show in Edit Home, but not on the homepage"): (1) the row hid itself
  when no artist posted an official video in 30 days; (2) checkNewVideos only redrew Home when homeOpen, but an empty
  wall shows Home with homeOpen false; (3) channel reads that failed under load were cached a day, so this week's
  uploads (The Weeknd's "Hong Kong") were missing. Now: the row is **Latest music videos** (newest 20 across your
  artists; the last 30 days marked New), Music → New releases keeps only the last 30 days; redraw when
  body.is-wall; a failed channel read is retried once and kept 1 hour (`partial`), the day check reruns while any
  artist is uncached, at most every 10 minutes. Test: scratchpad nmv.mjs (all 14 Music-pack artists).
