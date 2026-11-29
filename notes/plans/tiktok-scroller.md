# TikTok scroller — account feed and profile videos (Nov 29, 2026)

**Scope:** both TikTok places that play videos:
1. The **account feed** in the tall tile, the one with **Next**.
2. The video you open by clicking a card in a **TikTok profile grid**. It opens over the profile
   and starts at the clicked video, exactly where the single video opens today.

The profile grid itself stays a grid. TikTok LIVE does not change. The YouTube Shorts scroller
does not change.

## 1. Running cost
$0/month. No new key, account, job or paid service.
- The account feed makes **one** r.jina.ai read per open for the account embed's covers, titles
  and views, cached ten minutes. That is one request, not one per video; the free reader allows
  about 20 a minute. The TikTok player is free.
- The profile video scroller makes **no new read**: it reuses the covers, titles and stats the
  profile already loaded for its grid. The profile itself already caches for ten minutes.
- The built-in list in `feeds.json` and the current account lookup are unchanged. If the account
  cover read fails, the feed still plays from the ID list with black cards.
- No YouTube Data quota and no TikTok login.

## 2. My defaults (each: change it?)
1. **Same scroller in both places:** 9:16 scroll-snap. Wheel on a laptop, swipe on a phone, one
   video per screen. The cover shows until the active TikTok player is ready.
2. **Account feed:** starts at its first video, keeps every current video (10–13), loads one
   active player, and still wraps with Back/Next and auto-advance.
3. **Profile video:** clicking a grid card opens the full profile video list over the profile,
   already scrolled to the clicked video, with the clicked video playing. Scroll up or down
   through the profile's videos; the list does not wrap. **Back to profile** returns to the grid
   at the same scroll position. The layer keeps its existing Back button.
4. **One active player:** only the video in view loads TikTok's player; the rest are covers. This
   keeps one sound source and makes scrolling smooth.
5. **Covers and captions:** use the account embed or profile data. Show @handle, title and views;
   likes/comments where the profile has them. A video with no cover gets a black card with
   @handle. No video is dropped.
6. **Tap, auto-advance:** tap the video to pause or play; a finished video moves to the next. The
   account feed wraps; the profile list stops at its ends. The strip and phone bar keep their
   play/pause and mute.
7. **Account switch:** the TikTok account name in the strip still opens Switch TikTok account.
   Switching replaces the feed in the same tile. The profile grid has no account switch.
8. **Sound:** muted autoplay as today. The MULTIGRID Sound extension still adds volume and
   reliable pause/seek. Without it, the video plays muted and the phone keeps its normal controls.
9. **No mixing:** TikTok only. Not merged with YouTube Shorts, Reels sites, the TikTok profile
   grid itself or TikTok LIVE.

## 3. Researched
- `tiktokFeedPlayer` in `src/players.js` today loads a list of TikTok IDs from `feeds.json` (or a
  one-time account lookup) and swaps one TikTok player iframe (`tiktok.com/player/v1/<id>`) with
  Back/Next and auto-advance. That is the account feed with Next.
- `tiktokProfilePlayer` in `src/players.js` today renders the profile grid. Clicking a card calls
  `showVideo(video, card)`, which opens one TikTok player over the profile with **Back to
  profile**. It already has the full `data.videos` list, with covers, titles, views, likes and
  comments. The scroller can use that list and the clicked video's index directly.
- `readTikTokEmbed` in `src/tiktok-profile.js` already parses one TikTok account embed into
  `{ id, url, title, cover, views }` for up to ten recent videos. It is the natural one-read
  cover source for the account feed.
- `tiktokPlayer` in `src/players.js` already plays one TikTok video, handles TikTok's messages,
  mute/volume and the Sound extension. The scroller can reuse it for the active card, adding only
  an ended signal for auto-advance.
- The Shorts scroller already proves the pattern: scroll-snap cards, a small window of covers,
  one active player, fixed caption, tap-to-pause, auto-advance and Back/Next. Both TikTok places
  can use the same structure and the same 9:16 scroll/caption styling.
- The TikTok account menu and strip account switcher already replace the feed in place; the
  profile layer already preserves the grid's scroll position. No menu or favorites change.

## 4. What he sees
**TikTok menu → an account**
- First frame: the tall 9:16 tile with the first video's cover, @handle, title and views.
- The active TikTok player replaces the cover and starts muted, as today.
- Scroll or swipe: one video per screen, snapping. The next cover is already there; its player
  starts when it settles. The caption updates.
- A finished video moves to the next; the end wraps. Tap to pause or play.
- Back/Next in the strip moves one video and wraps. The counter shows the position.
- The account name in the strip still opens Switch TikTok account.
- Phone: the same feed; the caption sits above the phone bar.

**TikTok profile → click a video**
- First frame: the clicked video over the profile, with **Back to profile** at the top-left.
- Scroll or swipe up/down through that profile's videos; the clicked video is already in place.
- A finished video moves to the next; the list stops at its ends. Tap to pause or play.
- **Back to profile** closes the layer and returns to the same grid position.
- If the profile has fewer than two videos, it behaves as the single video does today.

## 5. Exceptions
- Account cover read fails or is rate-limited: black cards with @handle; the feed still plays
  from the existing ID list. No error banner.
- Profile has no videos: the existing profile empty state; nothing to open.
- Account has no recent videos: the existing “no videos from the last month” message.
- A video is removed/private or TikTok errors: a card message and the next video; Back to
  profile stays available. No dead end.
- Autoplay is blocked: the cover stays with a tap-to-play state; scrolling still works.
- No Sound extension: muted autoplay; the phone controls work; no new error.
- Account switch: the new feed resets to its first video in the same tile.
- Profile refresh while its video layer is open: the layer keeps its current video until Back.
- TikTok profile grid, TikTok LIVE and YouTube Shorts: unchanged.

## 6. What must stay unchanged
- The TikTok menu, account switcher, Following import, saved accounts, profile grid and LIVE.
- `feeds.json` and its refresh job.
- The Sound extension rules and volume behaviour.
- The YouTube Shorts scroller and Reels/Bluesky feeds.
- No new top-level tab, key, paid service or CSP source.

## 7. How I'll verify
- Pure tests: profile videos keep their order and start at the clicked index; account feed keeps
  every known ID; embed covers/titles/views merge by ID; videos without a cover get the handle
  fallback; duplicates removed; no video lost.
- Real Chrome 1440: open a real TikTok account; first cover, active player, wheel scroll, one
  active iframe, tap pause/play, auto-advance, Back/Next and wrap, account switch; a failed cover
  read still plays; no console/CSP errors.
- Real Chrome 1440: open a real profile, click a middle card, confirm the layer starts on that
  video, scroll both ways, Back to profile returns to the same grid position.
- Phone 390: account feed touch swipe; profile card click, swipe both ways, Back to profile;
  captions above the phone bar.
- Re-open YouTube Shorts and TikTok LIVE to confirm neither changed.
- `node --test tests/*.test.mjs`; if a new module is added, update the index file list and CSP
  hash; no periwinkle.

## 8. Build steps
1. A shared `src/tiktok-feed.js` helper: card list from known IDs plus embed/profile data, ordered,
   de-duplicated, with the handle fallback; tests.
2. Extend the single TikTok player with an ended signal for auto-advance; no visual change to
   single-video tiles.
3. Build the scroll-snap layer once and use it in both places: account feed (full tile) and profile
   video (layer over the profile, initial index = clicked card).
4. Account feed: fetch the account embed once per open, cached ten minutes; merge behind the
   playing card; fall back to the ID list on failure. Profile layer: use the loaded profile videos,
   no new read; Back returns to the grid.
5. Local 1440/390 checks, full tests, notes/history; deploy and live-check a real account and a
   real profile.

## 9. Status
BUILT Nov 29, 2026. The account feed and the profile video layer use the same scroll-snap
TikTok player. 633 tests pass; local 1440 and 390 checks passed. Live check follows deploy.
