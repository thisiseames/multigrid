# Shorts & TikTok Home shelf — plan — WAITING FOR GO

Owner decisions already made:
- **One Home row with two tabs**, not two rows and not a mixed feed.
- **Tapping a card opens the existing feed at that exact video.**
- **Placement is fixed:** directly under **Trending on YouTube** and above **Charts**, in the
  bottom video group. Not near Continue watching, Your teams or the live rows.

No code until the owner says go.

## 1. What it is

A new Home row, **Shorts & TikTok**, with a **Shorts** tab and a **TikTok** tab.

- **Shorts** uses the same ticked YouTube channels as **Reels → SHORTS**.
- **TikTok** uses the same accounts as **TikTok → Following**.
- Cards are vertical 9:16 previews: cover, title, channel or @handle, and views.
- The row scrolls sideways. Nothing autoplays on Home; tapping a card opens the existing
  vertical player at that video.
- The row can be moved or hidden in **Edit home** like every other row. It is on by default.
- It is one row, not a new section or a second player.

## 2. Running cost

**$0/month.** No new service, account, key, job or paid API.

- Shorts uses the existing free YouTube channel reads through r.jina.ai.
- TikTok uses the existing free account embeds through the same reader.
- No YouTube Data API quota and no TikTok login.
- No server and no new hardware load beyond the existing free reads.

## 3. Defaults

1. **Cards:** 10 per tab.
2. **Shorts source:** the ticked channels from Reels → SHORTS. On a cold shelf, take **one Short
   per channel first** and read up to 10 channels (12 attempts when some have none or fail), so
   two channels with long Shorts tabs cannot fill the row. Reuse the existing 10-minute channel
   cache. After ten channels, fill any remaining cards from later rounds.
3. **TikTok source:** a rotating batch of 10 Following accounts per shelf refresh, one newest
   video each. Starred/dock accounts still lead. A saved cursor means the next refresh starts
   with different accounts instead of the same first ten.
4. **Default tab:** Shorts. Switching tabs does not reset the other tab.
5. **Placement:** after `youtube`, before `charts`. Existing saved Home layouts insert the new
   row in that same place, not at the bottom of their custom order.
6. **First load:** ten placeholder cards, then covers fill in as the free reads answer. The
   last cards are kept on the device, so every later refresh paints them immediately. No blank
   full-page spinner and no one-card-at-a-time refresh.

## 4. How it works

### Shorts tab
- Uses `uniqueYouTubeChannels(listFavorites())` and `selectedShortsChannels`.
- Reads the same channel tabs as the Shorts feed, using `loadYouTubeChannel(id, { tab: 'shorts' })`.
  One channel at a time, about 3.5 seconds apart, with the same 10-second cooldown after a 429.
- Takes one card per channel first, then later rounds, so one channel cannot fill the shelf.
- A card carries the Short id, title, cover, views and channel name.

### TikTok tab
- Uses the same selected accounts as TikTok Following, not all 800 imported names.
- Reads account embeds with `loadTikTokAccount`, three at a time, like the feed.
- Each account contributes its newest video; cards sort by posted time.
- The rotating batch cursor is stored on the device, so a later Home visit shows other
  accounts. Cached accounts are used first and are not re-read inside the same ten minutes.

### Tapping a card
- The card passes its video id into the existing vertical feed.
- The feed reads that channel/account first, starts on that video as soon as it arrives, then
  fills the rest behind it.
- **Shorts:** a synthetic source like `shorts:feed:<channelId>:<videoId>`.
- **TikTok:** `tiktokfeed:following:<handle>:<videoId>`.
- The channel/account is carried with the id so the player reads the right one first, not all
  selected channels/accounts.
- If the target read fails, the feed opens at the top and says quietly that the video could not
  be reached. It never invents a card.
- This reuses the existing Shorts and Following players; no second player.

## 5. Loading and caching

- Keep the last ten cards on the device in `multigrid.shelfcache.v1` (seven days). A refresh
  paints them at once; there is no empty row and no one-card-at-a-time reload.
- A cache newer than ten minutes needs no reads. An older cache shows at once and refreshes
  silently; the completed set swaps in once, so cards do not pop in one by one.
- A failed refresh keeps the cards already on screen instead of replacing them with an error.
- A first visit shows ten skeleton cards and starts warming about two seconds after Home
  settles, even before the row is scrolled into view.
- Partial progress is saved: refreshing halfway through a first load keeps the cards already
  found and continues in the background.
- One shelf promise is shared: a Home redraw must not start another read.
- Shorts channel tabs and TikTok account embeds keep their existing ten-minute caches.
- Switching tabs loads that tab's data only when it is first shown.

## 6. Empty and failure states

- No YouTube folder or no ticked channels: Shorts tab says **Add YouTube channels in
  Reels → SHORTS**.
- No TikTok Following accounts: TikTok tab says **Choose accounts in TikTok → Following**.
- A channel or account read fails: skip it; the rest continue.
- A whole tab has nothing: quiet message with a retry, no invented videos.
- A tapped video no longer exists: open the feed at the top with a quiet message.
- Phone and laptop use the same row and the same existing vertical player.

## 7. What he sees

At the bottom of Home, under **Trending on YouTube** and above **Charts**:

```
SHORTS & TIKTOK
[ Shorts ] [ TikTok ]

[ 9:16 card ] [ 9:16 card ] [ 9:16 card ] [ 9:16 card ] ...
Chelsea comeback...       Van breaks down...
Stretford Paddock · 2.7K   Joe Budden · 43K
```

- Tabs sit under the row title, like Trending on YouTube's category tabs.
- Cards are vertical, about the height of two normal Home cards, and scroll sideways.
- No autoplay and no sound on Home.
- Tapping opens the vertical room on the laptop (or the vertical sheet on the phone) at the
  tapped video.
- The row is on by default, movable and hideable.

## 8. Build steps

1. **Home layout:** add the `shortvideos` row to `src/homelayout.js` after `youtube`, add it to
   all four daypart orders, and migrate existing saved layouts to the same place. Tests for the
   standard order, a saved custom order and a hidden row.
2. **Pure shelf helpers:** add `src/short-shelf.js` for the rotating TikTok batch, round-robin
   Shorts mix, 8-card limit, dedupe and card fields. Tests with synthetic channels/accounts.
3. **Start-at-video sources:** extend `src/sources.js` for `shorts:feed:<channelId>:<videoId>`
   and `tiktokfeed:following:<handle>:<videoId>`; teach the existing Shorts and Following
   players to read the target first and mount it. Tests for parsing and the start id.
4. **Shelf UI:** build the row, tabs, 9:16 cards, lazy read, loading/empty/error states and
   Edit-home support in `src/app.js` and `styles.css`. No new player.
5. **Checks:** full tests; 1440 and 390 with real selected channels/accounts; cold and cached
   loads; tap both tabs; confirm the row sits under Trending on YouTube and above Charts;
   confirm Home redraws do not re-read; confirm Edit home can move and hide it.
6. **Ship:** notes/product-map/history, push, live check at 1440 and 390, plan status DONE.

## 9. How I'll verify

- Unit: rotation starts at a different account next time; 8-card cap; no duplicate video id;
  round-robin Shorts; missing channels/accounts are skipped; saved layout inserts the row after
  YouTube.
- Real Chrome 1440: Shorts tab fills 10 cards; TikTok tab shows a different batch on the next
  visit; tapping the third card opens the feed on that exact video; the row is below Trending
  on YouTube and above Charts; hovering/opening Home does not start reads until the row is seen.
- Phone 390: same row, tabs and vertical cards; tap opens the phone vertical sheet at the exact
  video; the row is in the same place.
- Empty states with no YouTube channels and no TikTok Following.
- `node --test tests/*.test.mjs`; no console errors; no new service or key.

## 10. Gotchas

- Do not use YouTube's homepage order as the reason for placement. This row belongs with the
  existing YouTube/video group at the bottom.
- Do not read all 224 TikTok accounts for the shelf. Ten rotating accounts per refresh.
- The pending TikTok Following variety plan is separate; this shelf does not wait for it. It
  uses its own small cursor so the shelf still changes between visits.
- Do not start Shorts channel reads until the row is visible; the bottom row should cost nothing
  on a normal Home open.
- Do not autoplay several vertical videos on Home; covers only.
- Do not reorder or move a visible card when later reads arrive.
- Do not add a second Shorts/TikTok player; open the existing feeds at the tapped video.

## Status

LIVE Dec 3, 2026. The row, tabs, 9:16 cards, lazy reads, rotating TikTok batch, start-at-video
sources and both players are live. Shorts takes one card per channel first, so two channels
cannot fill the row. The last ten cards are kept on the device; a live refresh measured 0.53 s
versus 18.03 s cold, with all ten cards. 738 tests; checked live at 1440 and 390. Live at `e7b0b96f`.
