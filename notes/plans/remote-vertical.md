# Vertical Room on the Remote — DONE (Nov 30; live)

Any agent can pick this up: do the steps in order, tick each box, commit + push after each step
(push loop: notes/history.md; rules: notes/owner-rules.md, AGENTS.md). Owner's devices: MacBook (Chrome) + iPhone (Chrome).

## What it is
Owner (Nov 30): "vertical tile doesn't show on remote … add a swipe or next to the vert tile on remote, ie TikTok is
open I want to go to the next video."

## Running cost: $0 a month (no new source)

## Researched (Nov 30) — why it's missing
- app.js remoteState() lists only `ws.tiles` (the wall). TikTok/Reels open in the Vertical Room since Nov 29, which
  is its own workspace (`liveWs`, `liveGrid`), so the phone never hears about them. remoteCommand() finds tiles with
  tileById (wall only), so even a command for a room tile would be ignored.
- Every vertical player already has Previous/Next: the scroller's strip buttons (players.js makeTikTokScroller
  `stripButtons: [back, counter, next]`; Shorts and Bluesky feeds the same; Following/profiles wrap the scroller).
  The room helpers roomTileById / viewAnywhere / changeRoomVolume already exist (sound row).

## My defaults (each: change it?)
1. **On the Remote**, the Vertical Room's items show as cards in a **Vertical** section above Streams: name ("TikTok
   · Following", "@cookwithmimi", "SHORTS", "Raptors highlights"), what's playing ("3 / 40 · caption…"), and pause,
   mute, volume and × like a stream card. TikTok lives show too (no Next — a live has no next).
2. **Next / Previous:** big **‹ Previous** and **Next ›** buttons on each vertical card, and **swipe up on the card =
   next, swipe down = previous** (like TikTok). The laptop moves at once, and the card updates to the new video.
3. **Not added:** surf, Cinema, primary, swap or replace on vertical cards (they don't apply to the room).
4. The wall's stream cards are unchanged.

## How I'll verify
- Unit tests: the Remote's state includes room items with their position/caption; next/previous/pause/mute/remove
  commands reach room tiles.
- Real Chrome: laptop at 1280 with a TikTok Following feed + SHORTS in the Vertical Room, a second page at 390 as the
  paired phone: both cards show; Next/Previous buttons and swipes move the laptop's feed (position changes);
  pause/mute/volume/× work; a TikTok live card has no Next. Pairing uses the existing relay test path.

## Steps (tick + commit + push each)
- [x] 1. Host: room items in remoteState (position, caption, can step); commands next/prev/pause/mute/volume/remove for room tiles + tests.
- [x] 2. Phone Remote: Vertical section, cards with Previous/Next and swipe.
- [x] 3. Check (laptop + paired phone page) locally, push, verify live, notes (history, product-map), plan DONE.

## Gotchas found while building
- live-room.js remoteRoomItem (label, place from the strip counter "2/81", caption from player.info, canStep = a
  visible Next strip button) and stepRoomPlayer (clicks the strip's ‹ / ›); tests in live-room.test.mjs.
- app.js remoteState.vertical = remoteVertical(); renderLivePanel (open/close/change) calls remoteSync; a 2 s
  interval syncs when a feed's place/caption/pause/mute changes (autoplay, laptop swipes). remoteCommand → if the id
  is a room tile, remoteRoomCommand (mute → toggleLivePanelMute, pause → togglePause, volume → changeRoomVolume,
  step, remove → removeLivePanelTile); wall commands unchanged. Phone: remoteVerticalCard (Vertical section above the
  stream cards; "Nothing is playing" only when both are empty); swipe = touchstart/touchend on the card's top, 40 px.
  Test: scratchpad rmvert.mjs (laptop page + paired iPhone page over the real relays; SHORTS with a stand-in player).
