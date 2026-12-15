# Desk YouTube panel + black Search panel

**Status:** DONE, live Dec 15, 2026 (code `26d56260`, order fix `5c2a8ac9`).

## Running cost

$0/month. No new service, key, account, job or data file. Uploads reuse the existing
`checkFavUploads()` / `loadYouTubeChannel()` r.jina.ai reads and `i.ytimg.com` thumbnails.
The Nov 20 snapshot had 34 YouTube-folder favorites (the live browser had 76 YouTube-folder
favorites when checked); one read per channel every 3 hours is well under the free reader
limit on average. At a 429/error, that channel keeps its cached uploads and retries next
check; no paid fallback.

## What

- **Sixth Desk tab:** `YouTube`, after Guide and before Search. `DESK_PANELS` includes
  `youtube`; `#youtube-menu` (`.popover.matches.youtube-desk`) mounts in `#desk-body` via
  `mountDeskPopover($('youtube-menu'), buildDeskYouTube)`.
- **Source:** `youtubeFavChannels()` (saved YouTube channel favorites, both `/channel/UC…`,
  `youtubechannel:UC…` and `@handle`, excluding the MUSIC folder). Reuses
  `multigrid.favuploads.v1` (15 videos/channel, kept 3 h) and the existing 4-at-a-time
  checkFavUploads fetch (at most once per 10 min). `checkFavUploads` now redraws the Desk
  panel when it is open (first 4 batch/end and after each channel), and after the check ends
  even when no channel succeeded (so the failure message replaces “Checking…”).
- **List order/caps:** `deskUploads(channels, store)` in `src/youtube-channel.js` takes up to
  6 newest uploads per channel, dedupes video ids, sorts newest first by precise relative age
  (`ageMinutes`: “31 min ago” < “20h ago” < “2d ago” < unknown) with channel order as tie
  break, caps at 30. (First pass used `ageDays`, which treats all sub-day ages as 0 and let
  channel order beat recency — caught on live, fixed in `5c2a8ac9`.)
- **Panel:** header “YouTube” + “Newest uploads from your favorite channels”; scrolling
  `.matches-body.youtube-body`; `.rlist` rows (`.trow.youtube-row`) with optional white
  `New` tag when age ≤ 1 day (`videoAge(published) <= 1`), 16:9 thumbnail (112 px wide;
  96 px at Desk ≤ 340 px via container query `desk`), 2-line title, channel · age.
  Click = `addStream('https://www.youtube.com/watch?v=…', { mode: 'add' }, title)`; Desk
  stays on YouTube and rows stay (not marked read).
- **States:** no channel favorites → “No YouTube channels in your favorites yet.”; none
  cached while checking → “Checking your YouTube channels…”; none cached after all reads
  tried → “Couldn’t load uploads right now.”; cached rows stay visible while a refresh runs.
- **Tabs:** `.desk` is now a named inline-size container (`container-name: desk`);
  `.desk-tabs` wraps (`flex-wrap: wrap`) instead of horizontal scrolling, and tabs use
  `padding: 0 5px` at Desk ≤ 450 px. At 300 px: two rows (Today Reader Sports Guide /
  YouTube Search), header 79 px; at 380–620 px all six fit one row (45 px). Search is no
  longer clipped.
- **Search black:** `.desk-body > dialog.palette.is-desk-panel` now has
  `background: #000 !important`, overriding the shared Desk panel rule (`#141416`).
  Input stays `#0b0b0d`; other Desk panels remain `#141416`; Search outside Desk unchanged.
- **Unchanged:** Today, Reader, Sports, Guide panels; Today’s New on YouTube and Home’s
  Latest from your YouTube; phone layout (Desk hidden).

## Verified

- Pure test: order (including hours/minutes), max 6/channel, max 30 total, duplicate once,
  unknown last, empty. 786 tests pass.
- Local WebKit (1440×900) with seeded favorites/cache: six tabs all visible at 300 (2 rows),
  380, 420, 450, 620 (1 row); 30 rows matching expected order; MUSIC excluded; @handle
  included; 16:9 thumb 112×63 (96×54 at 300), title clamp 2, New tags; body scroll
  707/2541 px (`scrollTop` 360 works); click adds the YouTube URL to the workspace and
  leaves Desk on YouTube; reload remembers `youtube`; loading → partial 2 rows → all 4 rows
  progressive; empty and all-failed messages; Search `rgb(0,0,0)` at 300/380/620, input
  `rgb(11,11,13)`, Today stays `rgb(20,20,22)`; Search outside Desk still `rgb(0,0,0)`;
  phone 390 Desk `display: none`, no overflow; no page errors.
- Live multigrid.club with real favorites (966, 76 in YouTube folder): 30 real rows,
  newest first (31 min → 1h → 2h → 3h → …), real thumbnails loaded, 300/380/420/620 tabs all
  visible, Search panel `rgb(0,0,0)`, phone Desk hidden; Desk state backed up and restored
  to its prior `{on:true,width:300,panel:"reader",sport:"games"}`. Temporary tab closed.

## Fix: thumbnails didn't fill the slot (Dec 15, code `9e6f88b2`)

The shared Today-row rule `.trow-main .fart { width: 64px; height: 40px }` (specificity 0,2,0)
outranked `.youtube-thumb { width: 100%; height: 100% }` (0,1,0), so each image rendered at
64×40 in the top-left of the 16:9 grey slot. Rules are now `.youtube-row-main .youtube-thumb`
and `.youtube-row-main .youtube-thumb img` (same specificity, later in the file): wrap, thumb
and img all measure 96×54 at 300 px and 112×63 at 380/620 px with `object-fit: cover`, verified
locally and live on multigrid.club; live Desk state restored and test tab closed.
