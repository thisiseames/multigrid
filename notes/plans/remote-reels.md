# Remote: switch the Vertical Room’s Reels — plan — LIVE, paired-phone check pending

Any agent can pick this up: do the steps in order, tick each box, commit + push after each step
(push loop: notes/history.md; rules: notes/owner-rules.md, AGENTS.md).

## What it is
When the laptop’s **Vertical Room** is open, the phone remote gets a **Reels** section:
- **Now: TikTok Following** (or whatever is in the main room tile).
- One-tap choices: **TikTok Following**, **SHORTS**, **Bluesky**, and any saved Reels.
- The current feed is highlighted. Tapping another switches the room’s main picture in place.
- The rest of the room (the other three pictures) and its sound stay as they are.

If the Vertical Room is closed, the section is hidden. No new tab or top-bar button.

## Running cost: $0
- No new service or key. The phone and laptop already talk directly over the existing remote.
- The choice list is built from the existing Reels menu and favorites.

## My defaults (each: change it?)
1. **Where:** a **Reels** section in the remote body, right after the main transport. It appears only
   while the Vertical Room is open.
2. **Choices:** TikTok Following, SHORTS, Bluesky, then the saved Reels in their saved order. Duplicates
   are removed by input.
3. **SHORTS:** only appears when SHORTS has channels selected. If it is not set up, it is left out
   because the phone cannot run the channel picker; the laptop’s Reels menu still has the check button.
4. **TikTok Following:** appears when there are accounts for it; otherwise it is left out.
5. **Saved Reels:** shown with their saved names; tapping one sends `reels: true` so a REELS-folder site
   keeps its vertical treatment.
6. **Current feed:** the main room tile’s name is shown above the choices. If the room is on a TikTok
   profile or live that isn’t one of the four choices, it still shows as **Now** but no chip is marked.
7. **Switch:** replace the main room tile, not add a fifth. If the chosen feed is already one of the
   room’s side pictures, it becomes the main picture instead of being duplicated.
8. **Feedback:** the phone marks the new choice immediately, then accepts the laptop’s next state as
   the truth. The laptop does not need a new toast.

## Researched (Nov 30)
- `remoteState()` sends only wall tiles (`ws.tiles`); it has no Vertical Room data. The remote’s layout
  row checks `state.liveRoom`, but that field is never sent, so the remote cannot currently see the room.
- `src/live-room.js` already has `replaceLiveRoomMain`, which switches the main picture in place and
  reuses a feed already in the room. `openLiveRoom` opens a room when none exists.
- The Reels menu builds its rows from:
  - `FOLLOWING_INPUT` (`tiktokfeed:following`)
  - `shorts:feed` when Shorts channels are selected
  - `bluesky:trending`
  - `reelFavorites()` (saved REELS-folder favourites)
- `isVerticalRoomSource` and `liveRoomFeed` validate the same inputs the room can play.
- The remote already has a validated command channel and a `remoteSync()` state push after actions.

## How I'll verify
- Unit test the choice builder: order, duplicate inputs removed, saved Reels keep their flag, empty
  lists, and SHORTS/TikTok left out when not set up.
- Real Chrome with two paired profiles (laptop + phone remote):
  - Open the Vertical Room on TikTok Following. The remote shows **Reels**, **Now: TikTok Following**,
    and the other choices. Tap **SHORTS**; the laptop’s main picture switches in place; the side
    pictures and sound stay.
  - Tap **Bluesky** and a saved Reel; each switches and the current mark follows.
  - A feed already in a side picture becomes main, without adding a duplicate.
  - Close the Vertical Room; the Reels section disappears from the remote.
  - A phone width of 390: the chips scroll sideways, no overflow, current is obvious.
- Not testable without a second paired device: the live WebRTC handshake; check the command/state in
  the browser console if needed.

## Steps (tick + commit + push each)
- [x] 1. `src/remote-reels.js`: pure choice builder and tests (names, order, dedupe, flags, empty).
- [x] 2. `src/app.js`: include `reels` in `remoteState` (main input/name + choices) when `liveWs`;
       add a validated `reel` command that calls `replaceLiveInRoom` (or `openLiveRoom` if closed) and
       pushes a fresh state. Keep the newer `vertical` card array and add `reels` beside it.
- [x] 3. `src/app.js`: draw the **Reels** section in the remote body with the current name and chips;
       `styles.css`: chip row, current state, phone sizing.
- [ ] 4. Check 1440 and 390, full tests, push, verify live, notes (history, product-map), plan DONE.
       719 tests pass; the code is live at `e9b72ef2`. The Reels choice list has unit coverage; the
       paired-phone source-switch click is still outstanding.

## Gotchas found while building
- Do not send the whole `ws` or a raw source through the remote; send only `{ input, name, reels }` and
  validate it on the laptop with `parseSource` and `isVerticalRoomSource`.
- The Vertical Room can be showing a TikTok profile/live that is not in the Reels menu. Show it in
  **Now**, but do not invent a choice for it.
- `replaceLiveRoomMain` reuses a feed already in the room and keeps the room layout; do not call
  `addLiveToRoom`, which would add a fifth or duplicate.
- State can arrive out of order while the phone marks a choice immediately; the next host state must
  win. Do not keep a local selection alive after the room closes.
- The remote is phone-only and the room is laptop-only; no phone room player is needed.
- No chat, no notifications, no new key.
- The existing Layout row still controls the wall’s layouts, not the Vertical Room’s formats. This job
  only switches the Reels feed; room formats are a separate control.
- `main` now already sends `vertical` as the room-card array. Our source switch uses a separate `reels`
  field so the newer Vertical cards and their Next/Previous/swipe controls keep working.
