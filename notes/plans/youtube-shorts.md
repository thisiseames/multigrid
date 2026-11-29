# MULTIGRID Shorts — plan (Nov 29, 2026)

Owner said **plan** after correcting the six-channel guess: all YouTube channels should be ticked,
not six. No code until go.

## 1. Running cost
$0/month. No new key, account, job or paid service.
- One r.jina.ai read per channel's Shorts tab, using the same reader and cache as the YouTube
  channel room. The 34 channels in the current YouTube folder are 34 reads on the first open.
- Read one channel at a time, about four seconds apart (the free reader allows about 20 requests
  a minute); after a 429, pause 10 seconds and retry. The first channel starts playing immediately
  and the rest join in the background. Each channel is cached ten minutes, so the second open is fast.
- No YouTube Data API quota, no API key, no server.

## 2. My defaults (each: change it?)
1. **No six-channel cap.** All channels in the YouTube folder are ticked by default. The checklist
   stores **excluded** channels, so a channel added later joins automatically.
2. **Where:** a **YouTube Shorts** row in the existing Reels menu, beside Trending on Bluesky.
   Clicking it plays the remembered feed in the existing tall 9:16 Reels tile. The first time,
   or when the row's **Channels** check button is used, it opens the checklist. Not a new tab,
   not a new Home row.
3. **What:** a vertical scroll/swipe feed of Shorts from every ticked channel, one Short per
   screen. New channels mix in behind the current card, roughly one per channel per round, so a
   channel's whole list never lands as a block. Each card shows the channel avatar, name, title
   and views; Back/Next also moves and wraps; a finished Short advances. The embed hides YouTube's own controls; tap the video or use the
   strip/phone bar to pause. The tile keeps its place on the wall.
4. **The first video is immediate.** The first ticked channel is read and its first Short starts;
   other channels load one at a time about four seconds apart and their Shorts join directly behind
   the Short being watched. The current card never jumps. If the user reaches the end before the
   rest finish, the feed says “Loading more channels…” and continues when they arrive.
5. **Order:** round-robin incoming order, because YouTube's Shorts tab gives no reliable publish
   time. New items are interleaved with the cards after the current one, so no channel takes over
   and the current card never moves.
6. **Checklist:** avatars, names, a count of selected channels, **Select all**, **Clear**, and a
   **Play** button. The list scrolls; 34 channels fit. The selection is remembered on the device.
7. **Empty/failure:** a channel with no Shorts is skipped; one failed channel does not stop the
   feed; if every channel has none, the feed shows an empty state. No invented videos.
8. **Duplicates:** the same Short id appears once, even when YouTube returns it in more than one
   channel tab.
9. **Phone:** the same row is in the phone's Reels menu and opens the existing vertical sheet/tile.
10. **No mixing:** YouTube Shorts only. It is not merged with TikTok, Reels sites or Bluesky.

## 3. Researched
- `readYouTubeShorts(html)` in `src/youtube-channel.js` already returns each channel's
  `{ id, url, title, cover, views }` from the Shorts tab. The channel room uses it today.
- `loadYouTubeChannel(id, { tab: 'shorts' })` caches a channel tab for ten minutes and handles
  inflight requests.
- `src/sources.js` already has a synthetic source pattern for `bluesky:trending` (parse to a
  `blueskyvideos` kind, then a dedicated vertical player in `src/players.js`). Shorts can use the
  same pattern: a `shorts:feed` source with a dedicated vertical Shorts player.
- The Reels menu (`buildReelsMenu`) has the Trending on Bluesky row and the list of saved Reels;
  the YouTube Shorts row goes beside Bluesky, before the saved reels.
- The shared tall tile is already used by Reels, TikTok, Live and profiles. A Shorts feed is
  another vertical source in that same tile, not a second wall.
- The YouTube channel favorite input can be a `/channel/UC…/videos` feed, a channel page or a bare
  `UC…` id; use the canonical channel id and dedupe by it. The folder order is the round-robin
  order.
- Shorts tabs do not provide a publish timestamp, so no "newest first" promise is possible.
- The reader can return a 401 warning and still include the page; read the body, as the channel
  room already does.

## 4. What he sees
**Reels → YouTube Shorts**
- The first time: a black checklist with every YouTube channel, its avatar and name, all ticked.
  “34 of 34 channels · Select all · Clear” and **Play**.
- After that: the row opens the remembered feed directly. The row shows how many channels are
  ticked; its check button reopens the checklist.
- The tall tile is a vertical scroll: one Short per screen, wheel on a laptop and swipe on a
  phone, with scroll snapping. The current card shows its cover until the video is ready.
  The overlay shows the channel, title and views; Back/Next also moves and wraps. Tap the video
  to pause or play; YouTube's own controls are hidden.
- The first channel's first Short starts immediately. Other channels join directly behind the
  current card; the feed never blanks or jumps. The next open is instant from the ten-minute cache.
- A finished Short moves to the next one. Reaching the end while channels load shows
  “Loading more channels…”.
- The selection is remembered on the device.

## 5. Exceptions
- No YouTube channels: the row is hidden.
- No channels ticked: Play is disabled; select at least one.
- Channel has no Shorts: skip it and report nothing; the rest continue.
- Channel read fails: mark it skipped for this open; retry next open; no error banner.
- All channels fail or have no Shorts: “No Shorts from these channels right now.”
- Duplicate Short id: one card.
- Reached the end while channels are still loading: show “Loading more channels…” and continue.
- Video refuses embedding: the existing YouTube tile error state; no new error UI.
- Phone: same checklist and feed; no new bottom tab.

## 6. How I'll verify
- Pure tests: unique channel list from the YouTube folder; default-all vs excluded; round-robin
  order; progressive merge keeps the current item and doesn't duplicate; empty/no-Short channels.
- Saved Shorts-tab fixture: titles, covers, views, ids; duplicates removed.
- Real Chrome 1440: all 34 ticked; first Short plays before all channels finish; wheel scroll
  snaps one Short; Back/Next cycles; the row reopens the feed directly after the first setup; the
  check button reopens the checklist; a newly added YouTube channel appears ticked; second open
  is cached; a channel with no Shorts is skipped; a failed channel doesn't stop the rest.
- Phone 390: the Reels row, checklist and vertical feed; a touch swipe moves one Short; the
  overlay title/views sit above the phone bar.
- `node --test tests/*.test.mjs`; add the new module to the index file list and update the CSP
  hash; no console errors; no periwinkle.

## 7. Build steps
1. `src/shorts.js`: YouTube-folder channel list, selected/excluded state, round-robin merge,
   progressive queue, duplicate guard; fixtures and tests.
2. Synthetic `shorts:feed` source and a vertical `shortsFeedPlayer`: a scroll-snap list of
   covers, one active YouTube player, fixed channel overlay, Back/Next, auto-advance.
3. Reels menu row + channel checklist; store the excluded set; the row opens the feed directly
   once chosen, with a check button for the checklist; Play opens the tall tile.
4. Progressive loader: first channel immediate, one channel about every four seconds, a 10-second
   cooldown with one retry after a 429, join the next round, cache each channel ten minutes.
5. Local 1440/390 checks, full tests, notes/history; deploy and live-check with the real YouTube
   folder.

## 8. Status
BUILT Nov 29, 2026. `src/shorts.js`, the `shorts:feed` source, the scroll-snap Shorts player,
the Reels row/checklist and the 10-minute channel cache are in the working tree. The row plays
the remembered feed directly, with a check button for the checklist. 626 tests pass. Local
1440 and 390 checks passed; live check follows deploy.
