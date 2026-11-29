# Vertical Room: TikTok and Reels open beside the wall, like TikTok lives — DONE (Nov 29; live, laptop)

Any agent can pick this up: do the steps in order, tick each box, commit + push after each step
(push loop: notes/history.md; rules: notes/owner-rules.md, AGENTS.md). Owner's devices: MacBook (Chrome) + iPhone (Chrome).

## What it is
Owner (Nov 29): TikTok (feeds, Following, profiles, single videos) and anything saved as **Reels** (REELS-folder
sites, YouTube Shorts, Trending on Bluesky) should open the way TikTok lives do: in their own vertical rail beside
the wall, never in a grid tile. The wall keeps its layout and players and only narrows; changing the grid layout,
picture-in-picture, etc. never touches the vertical rail, and both can run at once.

## Running cost: $0 a month (no new source; reuses the Live Room rail, live-room.js and the existing players)

## My defaults (each: change it?)
1. **One rail for everything vertical.** The existing Live Room rail becomes the **Vertical Room**: TikTok lives,
   TikTok feeds/Following/profiles/videos and Reels all open there. Same four formats (1 · 1 beside 1 · 1 over 1 ·
   2 × 2), up to four at once, so a live and a TikTok feed can sit side by side.
2. **Opening:** tapping a TikTok account / Following / a profile / a TikTok video link, or a Reel (Reels menu row,
   YouTube Shorts, Bluesky), opens it in the rail. Tapping another one **switches the rail's main slot** (as live rows
   do today); a **+** on rows adds a second one beside it.
3. **Never a tile:** Add stream with a TikTok or Reels link, the Dock, favourites, search, Continue watching — all
   send these to the rail. Existing TikTok/Reels tiles in saved layouts move to the rail when the layout opens.
4. **Formats and close:** in the TikTok menu and the Reels menu (as the Live menu has today): the four formats and a
   × Close.
5. **After a reload:** the rail **reopens with what was in it** (lives too — an ended live shows its "ended" card). The
   Live Room closes on reload today; tell me if you want that kept for lives.
6. **The wall's layout picker, PiP, PiP×2, TV mode, Desk, Event Room** keep working on the narrowed wall exactly
   as now.
7. **Phone:** no room for a side rail, so on the phone vertical things open as a full-screen vertical layer over
   the wall (the wall keeps playing underneath, muted while the layer has the sound), with × to close. TikTok lives on
   the phone still need the laptop extension (unchanged). Catch (house rule: nothing over a Twitch player): a Twitch
   stream under the layer would pause while the layer is open — the other choice is to keep the phone as it is today.
8. **Sound:** one sound — when the rail item is unmuted, the wall mutes (as the Live Room does).

## Researched (Nov 29)
- app.js Live Room: liveWs (its own workspace), liveGrid (its own GridView), openLiveRoom / addLiveToRoom /
  replaceLiveInRoom / removeLivePanelTile / renderLivePanel / sizeLivePanel / liveRoomLayoutRow, liveRoomFeed
  (accepts only `tiktoklive` today), #live-room panel, body.has-live-room. src/live-room.js (formats, max 4,
  workspaceForLiveRoom, addLiveRoomFeed, replaceLiveRoomMain). Laptop only; refuses on the phone.
- TikTok/Reels today: addStream(..., { reels: true }) and the shared 9:16 tile (phoneColumn / reels flag), Reels menu
  rows, YouTube Shorts row, the TikTok menu rows and Following row; source kinds tiktok, tiktokprofile,
  youtubeshorts, blueskyvideos, reels websites (isReelsFolder).

## How I'll verify
- Unit tests: which inputs go to the rail (tiktok, tiktokprofile, tiktoklive, youtubeshorts, blueskyvideos, Reels
  sites; not YouTube/Twitch/etc.), rail add/switch/max 4, restore after reload, saved layouts' TikTok tiles moved out.
- Real Chrome at 1280 and 390, locally and on multigrid.club: wall in 2 × 2 + PiP, open a TikTok feed → rail
  opens, wall untouched; change wall layout several times → rail unchanged; add a Reel beside it; switch formats;
  close; reload restores; Add stream with a TikTok link → rail; phone layer opens/closes over the wall.

## Steps (tick + commit + push each)
- [x] 1. Rail rules: which inputs are "vertical" + room add/switch/restore + tests (live-room.js).
- [x] 2. Laptop: every way of opening TikTok/Reels goes to the rail; formats + × in the TikTok and Reels menus;
       saved layouts' TikTok/Reels tiles move to the rail; restore after reload.
- [~] 3. Phone: NOT doing — owner: "Go for laptop"; the phone stays as it is today.
- [x] 4. Check at 1280 + 390 locally, push, verify live, notes (history, product-map), plan DONE.

## Gotchas found while building
- Step 1: live-room.js isVerticalRoomSource(source, { reels }) (tiktok of any shape, tiktoklive, tiktokprofile,
  youtubeshorts, blueskyvideos, or a Reel), the `reels` flag carried by workspaceForLiveRoom / addLiveRoomFeed /
  replaceLiveRoomMain, roomSnapshot / roomFromSnapshot for the reload. Tests in live-room.test.mjs.
- Step 2 (app.js): liveRoomFeed accepts every vertical source (+ reels flag); addStream sends TikTok/Shorts/Bluesky/
  Reels to the room on the laptop (plain open → replaceLiveInRoom = switch the main one; newLive/newTile → add
  beside); render() calls moveVerticalTilesToRoom() so TikTok/Reels tiles from older layouts or a synced
  workspace leave the wall; saveVerticalRoom on every renderLivePanel/close (multigrid.verticalroom.v1) and
  restoreVerticalRoom before the first render. TikTok and Reels menus show liveRoomLayoutRow() while the room is
  open (the row redraws whichever menu is open) and a + "Add … beside" per row. User-facing "Live Room" → "Vertical
  Room". Gotcha: layout.js fitLiveStage only made tiles 9:16 when every tile was a TikTok live, so feeds/Reels came
  out 16:9 (388×243) → it now treats any room workspace (ws.liveRoom) as 9:16. Test: scratchpad vroom.mjs.
- Follow-up (owner, Nov 29: "no volume control on TikTok feed", "no favorite icon on the verticals", "the add to dock
  issue"): the room's strips hid everything but mute/fullscreen/close (built for lives) → .strip-star and .strip-dock
  shown too; liveGrid handlers onEditFavorite / onDock (roomTileById); syncDockButtons covers room tiles. The sound
  row (mixer) lists room videos too (viewAnywhere, changeRoomVolume, room-aware mute/close/pause); renderLivePanel
  re-renders it. TikTok's volume slider still depends on the player's canVolume (MULTIGRID Sound extension), as on
  the wall. Test: scratchpad vroom2.mjs.
- Follow-up (owner, Nov 29: Home hid the wall but the vertical rail stayed on top): syncHome toggles
  #live-room.is-under-home (display none; its players keep going, like the wall's under Home) and has-live-room;
  Streams re-sizes it. An empty wall no longer opens Home by itself while the room is playing; opening TikTok/Reels
  from Home calls render() so Home closes; closing the room re-renders so an empty wall gets Home back. Test:
  scratchpad vhome.mjs.
