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

## Top-bar YouTube button + YouTube search (Dec 15, code `0ada5333`)

Owner: "Maybe add YouTube to top bar as well as in the search palette" → "Put it after TikTok before music in top bar."

- **Top bar:** `#youtube-button` (new `youtube` icon: rounded rectangle + play) between
  `#tiktok-button` and `#music-button`; laptop only (hidden on phone by the phone top-bar rules,
  and `#youtube-button` is in the ≤640 px hide list). With Desk on it calls
  `showDeskPanel('youtube')`; with Desk off it toggles `#youtube-menu` as a floating popover and
  focuses the search box. Same shared panel element as the Desk tab.
- **Panel search:** `buildDeskYouTube` now renders the header, a `.youtube-search` row
  (search icon, `.youtube-search-input` placeholder "Search YouTube", clear ×) and the scrolling
  body. `runDeskYouTubeSearch` waits 400 ms (Enter searches at once), needs 2+ characters, shows
  "Searching YouTube…" then up to 12 search rows (thumbnail/title/channel · views · age, LIVE
  tag if live) or "No YouTube videos found." / "Couldn’t search YouTube right now."; clearing or
  dropping below 2 chars returns to newest uploads. Esc clears text and stops propagation; a
  second Esc closes the popover. Clicking a row calls `playYouTubeVideo`: closes the panel only
  when it is a floating popover; in Desk it stays open and adds the video to the wall.
- **Search helper:** `src/youtube-channel.js` exports `youtubeSearchUrl`, `youtubeSearchKey`,
  `YOUTUBE_SEARCH_KEEP_MS` (10 min), `YOUTUBE_SEARCH_MIN` (2) and `searchYouTube(raw, { fetchImpl,
  cache, inflight, now })`: r.jina.ai YouTube results -> `readYouTubeSearch`, validates ids,
  caches per lowercase/space-normalised query for 10 min, shares in-flight promises, does not
  cache failures, 15 s timeout. Background upload refresh redraws the panel whenever
  `#youtube-menu` is open (Desk or popover).
- **Palette:** after 2+ chars it runs `ensureYouTube()` (350 ms debounce, cached), adding a
  **YouTube** group after Favorites and before Live channels with up to 4 rows (thumbnail via
  `artPicture`, title, channel · views · age); clicking uses `closeAnd(addStream)` (Desk stays
  open). While waiting, the loading hint/empty text says "Searching YouTube…" (or "and live
  sources…"); failure quietly omits the group. **Actions → YouTube** row (laptop only) opens the
  top-bar panel; Fix stream never runs YouTube search. Placeholder now "Find a channel, show,
  game, video or action".
- **Cost:** $0/month; free r.jina.ai reader, one request per paused query, cached 10 min.
  Observed live: background channel refresh (68 stale favorites) can exhaust the per-IP reader
  limit (HTTP 429); the panel shows the error state and the palette omits the section. Real query
  "Premier League highlights" verified returning 12 real panel rows and 4 palette rows when not
  throttled.

### Verified
- Local WebKit: top bar order tiktok → youtube → music, visible at 1440/1280/1024 (icon-only under
  1120), no top-bar overflow; floating panel opens focused with newest rows; 1 char makes no
  search call; typed 6-char query triggers one request; results 12 rows with filled 16:9 thumbs
  and channel · views · age; clear returns newest uploads and hides ×; retype uses cache (no new
  call); Esc clears then closes; outside click closes; stale slow response ignored; empty and
  failure messages; Enter results in ~27 ms; clicking a result adds the YouTube URL and closes
  the popover.
- Desk on: top-bar YouTube switches Desk to YouTube; search fits at 300/380/620 with all six
  tabs visible; searching and clicking a result adds the video while Desk stays on YouTube with
  the query kept.
- Palette: YouTube group after Favorites with 4 thumb/title/sub rows; click adds video and closes
  palette; short query 0 requests; failure omits group; Actions → YouTube opens the panel; phone
  390 hides the top-bar button and shows 4 YouTube palette rows with no overflow.
- Node tests: 787 pass, including `searchYouTube` read/cache/expiry/failure/min-length test.
- Live multigrid.club: top-bar order and floating panel focus/rect verified in the real browser;
  real "Premier League highlights" query in an isolated live-code context returned 12 real panel
  rows and 4 palette rows; error state verified under real 429; live Desk state restored to Guide
  and test tab closed.

## Phone: YouTube in the MULTIGRID dropdown (Dec 15, code `0e84e0ab`)

Owner: "Put the YouTube button on mobile on the multigrid dropdown."

- `buildSavedDrop()` adds a phone-only `phoneDropRow('youtube', 'YouTube', 'Newest uploads and search', () => $('youtube-button').click())` after Live and before Sound.
- `src/phone.js` `TITLES` now includes `'youtube-menu': 'YouTube'`, so the existing phone sheet system opens `#youtube-menu` as a sheet with the frame title YouTube, close ×, scrim and swipe-down. The top-bar `#youtube-button` stays hidden on phone (`display:none`); its click handler runs the panel open and only focuses the search box when `!onPhoneScreen()`, so the phone sheet does not raise the keyboard on open.
- Phone sheet CSS: `.popover.youtube-desk.is-sheet { overflow: hidden }` (inner `.youtube-body` scrolls); inner `h3` hidden to avoid a duplicate “YouTube” title; `.youtube-head` compact; search row 44 px, input 16 px.
- Tapping a result calls `playYouTubeVideo`, which closes the sheet (`closePopovers`) and adds the video tile; reopening starts fresh with newest uploads and an empty search box.

### Verified
- Local WebKit 390×844 touch with seeded cache: top-bar YouTube button `display:none`; dropdown rows Reels, Live, YouTube, Sound, Remote… (YouTube after Live before Sound); tapping opens `#youtube-menu.is-sheet` in `#sheet-frame`, title “YouTube”, × visible, h3 hidden, subtitle shown, input 16 px / search 44 px, not focused, rows scrolled inside body, page scroll width 390; routed search returns 3 rows with filled 16:9 thumbs; clear returns newest; clicking result closes sheet/frame/scrim and adds `https://www.youtube.com/watch?v=ars1AAAAAAA`; reopen fresh; ×, scrim tap and swipe-down on the sheet head all close; no errors.
- 787 tests pass.
- Live multigrid.club at 390 touch (isolated Playwright context with seeded cache): dropdown order and YouTube sheet open/size/close verified, no overflow, no errors. Real browser tab closed; Desk state left at Guide.
