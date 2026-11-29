# TikTok favourites dock — plan DONE (Nov 29; live)

Any agent can pick this up: do the steps in order, tick each box, commit + push after each step
(push loop: notes/history.md; rules: notes/owner-rules.md, AGENTS.md). Owner's devices: MacBook (Chrome) + iPhone.

## What it is
Owner's idea (Nov 29): a favourites dock in the TikTok drop-down. At the top of the TikTok menu, under the search
box, a row of round avatars with names for the accounts you star; one tap opens that account's feed in the TikTok
tile. A ☆ on every account row adds it (★ takes it off). As many as you star (owner); the row scrolls sideways.

## Running cost: $0 a month
- Nothing new: the menu's existing avatars (loadAvatar) and TikTok live checks (lookupTikTokLive, already run for
  saved accounts); the dock list in the browser, synced like TikTok follows.

## My defaults (each: change it?)
1. **Place:** directly under the search/add box, above the A–Z list; hidden until you star one.
2. **Each docked account:** round avatar (the same picture as its row), name under it (one line), a small LIVE mark
   when it's live (tap then opens the live, as the Live menu does).
3. **Tap = the feed** (owner), same as tapping its row today; **Profile** stays on the rows.
4. **Star:** a ☆/★ button on each row (next to Profile); starring doesn't close the menu.
5. **Order:** the order you starred them; drag to reorder on the laptop, press-and-hold-and-drag on the phone.
6. **No cap** (owner); the dock scrolls sideways.
7. **Sync:** follows the existing "Sync YouTube and TikTok follows" setting: on → the dock syncs between the MacBook
   and the iPhone; off → it stays on each device.
8. **Phone:** the same row at the top of the TikTok sheet.

## Researched (Nov 29)
- buildTikTokMenu (app.js ~17125): accounts from TikTok-profile favourites + tiktokAccounts() (built-in + imported),
  A–Z, avatars lazy-loaded (artJobs/loadAvatar), Profile button per row; search filters rows.
- Live: lookupTikTokLive(username) (players.js) is what the Live menu and Today use.
- Sync: src/sync.js keeps social items (YouTube/TikTok follows) local when the setting is off (isLocalFavorite /
  social flag); the dock list goes the same way.

## How I'll verify
- Unit tests: dock add/remove/reorder, the synced items (only with the social setting on), merge.
- Real Chrome at 1280 and 390, locally then on multigrid.club: star 3 accounts → they appear in that order under the
  search box with avatars; tap one → its feed in the TikTok tile; unstar → gone; reorder by drag (laptop); a second
  synced profile gets the same dock with the setting on and not with it off; no periwinkle.
- Not testable here: TikTok playback and real LIVE marks (TikTok is blocked on the test machine).

## Steps (tick + commit + push each)
- [x] 1. src/tiktok-dock.js: the list (add, remove, move, merge) + tests; sync items behind the social setting.
- [x] 2. The dock row and ☆/★ in the TikTok menu (laptop + phone sheet), tap = feed, LIVE mark, drag to reorder.
- [x] 3. Check at 1280 + 390 locally, push, verify live, notes (history, product-map), plan DONE.

## Gotchas found while building
- src/tiktok-dock.js (step 1): readDock / writeDock (multigrid.tiktokdock.v1, usernames without "@", once each),
  isDocked, toggleDock (new → end), moveDock. Sync: one `tkdock` item { list } (newest wins) in src/sync.js
  itemsOf/listsOf, only with the social setting on; with it off, incoming `tkdock` is local (isLocalEntry) and this
  device's absence of it isn't a removal (kept in `keep`).
- Page (step 2): app.js buildTikTokMenu: dockHolder under the search box (drawDock), ☆/★ (starButton) on each row,
  tap = feed (or tiktoklive:<name> when liveStatus says live), press-and-hold-then-drag reorder (dockDrag:
  pointer events, plus touchmove preventDefault/touchend for phones; a touch pointercancel doesn't end the drag);
  sync store reads/writes tiktokDock; 'multigrid:tiktokdock' event pushes.
- Gotchas: the phone sheet (flex column) squashed the row to 18px → `.tiktok-dock { flex: none; min-height: 84px }`;
  pictures added after the menu opened never loaded → each dock avatar asks avatarFor itself; with pictures in
  place the laptop drag broke (native image drag) → img draggable=false, pointer-events none.
- Tests: scratchpad tkd.mjs (laptop + phone: star 3, drag with mouse / CDP touch, unstar, tap) and tkdsync.mjs
  (paired laptop ↔ phone: 1–2 s each way).
- BUG (owner, Nov 29 evening: all ~10 starred accounts gone on both devices): a paired device that had last synced
  before the starred row existed opened, its startup local() stamped its missing list as a new `tkdock` change
  ({ list: [] }, newest), and newest-wins replaced the laptop's 10 everywhere. Reproduced on the live site
  (scratchpad tkdwipe2.mjs: laptop 10 → []). Fix: tiktok-dock.js dockForSync() — Sync sends the list only from a
  device that has one (starred/moved here: `multigrid.tiktokdock.edited`, or a non-empty list Sync brought in);
  writeDock(..., { edited: true }) from the star/drag; sync.js keep.add('tkdock') always. Re-run: the old phone
  receives all 10, the laptop keeps them. Same guard the laptop Dock got (dockShared null). Lesson: any whole-list
  sync item needs "never set here → send nothing".
