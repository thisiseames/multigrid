# MULTIGRID Shorts — plan (Nov 29, 2026)

Owner said **plan** after correcting the six-channel guess: all YouTube channels should be ticked,
not six. No code until go.

## 1. Running cost
$0/month. No new key, account, job or paid service.
- One r.jina.ai read per channel's Shorts tab, using the same reader and cache as the YouTube
  channel room. The 34 channels in the current YouTube folder are 34 reads on the first open.
- Fetch three channels at a time; the first channel starts playing immediately and the rest join
  in the background. Each channel is cached ten minutes, so the second open is fast.
- No YouTube Data API quota, no API key, no server.

## 2. My defaults (each: change it?)
1. **No six-channel cap.** All channels in the YouTube folder are ticked by default. The checklist
   stores **excluded** channels, so a channel added later joins automatically.
2. **Where:** a **YouTube Shorts** row in the existing Reels menu, beside Trending on Bluesky.
   Clicking it opens the channel checklist; Play opens the existing tall 9:16 Reels tile. Not a
   new tab, not a new Home row.
3. **What:** a vertical feed of Shorts from every ticked channel. One Short per channel in each
   round, in the YouTube folder's order, then the next round. Each card shows the channel avatar,
   name, title and views; Back/Next wraps; the tile keeps its place on the wall.
4. **The first video is immediate.** The first ticked channel is read and its first Short starts;
   other channels load three at a time and their Shorts join the next available round. The current
   video never jumps. If the user reaches the end before the rest finish, the feed says “Loading
   more channels…” and continues when they arrive.
5. **Order:** round-robin, because YouTube's Shorts tab gives no reliable publish time. It is the
   only fair way to mix 34 channels without one taking over.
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
- A black checklist: every YouTube channel with its avatar and name. All ticked by default.
- “34 channels selected · Select all · Clear” and **Play**.
- Play opens the tall tile. The first channel's first Short starts; the top overlay shows its
  channel, title and views; Back/Next moves through the round-robin.
- Channels load behind it; the feed never blanks or jumps. The next open is instant from the
  ten-minute cache.
- Change channels from the Reels menu's YouTube Shorts row; the selection is remembered.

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
- Real Chrome 1440: all 34 ticked; first Short plays before all channels finish; Back/Next cycles
  round-robin; a newly added YouTube channel appears ticked; second open is cached; a channel with
  no Shorts is skipped; a failed channel doesn't stop the rest.
- Phone 390: the Reels row, checklist and vertical feed.
- `node --test tests/*.test.mjs`; add the new module to the index file list and update the CSP
  hash; no console errors; no periwinkle.

## 7. Build steps
1. `src/shorts.js`: YouTube-folder channel list, selected/excluded state, round-robin merge,
   progressive queue, duplicate guard; fixtures and tests.
2. Synthetic `shorts:feed` source and a vertical `shortsFeedPlayer` that reuses the existing
   YouTube player for each Short, with Back/Next and channel overlay.
3. Reels menu row + channel checklist; store the excluded set; Play opens the tall tile.
4. Progressive loader: first channel immediate, three at a time, join the next round, cache each
   channel ten minutes.
5. Local 1440/390 checks, full tests, notes/history; deploy and live-check with the real YouTube
   folder.

## 8. Status
BUILT Nov 29, 2026. `src/shorts.js`, the `shorts:feed` source, the vertical Shorts player,
the Reels checklist and row, and the 10-minute channel cache are live in the working tree.
619 tests pass. Local 1440 and 390 checks passed; live check follows deploy.
