# Phone Dock (hold Watch) + Music tab always shown — DONE (Nov 29; live — owner to try the hold on his iPhone)

Any agent can pick this up: do the steps in order, tick each box, commit + push after each step
(push loop: notes/history.md; rules: notes/owner-rules.md, AGENTS.md). Owner's devices: MacBook (Chrome) + iPhone (Chrome).

## What it is
Owner (Nov 29): "long press the watch icon" on the phone's bottom tab bar to open the favourites Dock the laptop has
(the 12 quick slots that appear when the mouse goes to the bottom of the screen). Also: the phone's **Music** tab
should always show, even with no artists saved.

## Running cost: $0 a month (nothing new; Dock pins ride the existing encrypted Sync)

## My defaults (each: change it?)
1. **Open:** press and hold **Watch** for about half a second. A normal tap on Watch does what it does today.
   The iPhone's own hold menus (text select / callout) are switched off on the tab.
2. **Look:** a panel just above the tab bar, black surface like the other sheets, the same 12 slots as the laptop
   Dock in a **4 × 3 grid** (logo/poster, name, LIVE mark when live). No hint mark on the Watch icon.
3. **Tap an item:** plays it exactly as the laptop Dock's click does (addStream), and the panel closes. Tap outside
   or swipe it down to close without choosing.
4. **Hold an item:** its menu — Pin / Unpin, Move left / Move right (pins), Remove — the laptop's ⋯ menu.
5. **Same 12 as the laptop:** pinned first, then added, then most-opened, recent, the rest of the favorites.
6. **Sync:** the Dock's pins, added tiles and removed ones go into Sync (newest wins), so the MacBook and the iPhone
   share the same pinned slots. "Most opened" stays per device (each device fills its free slots from what's
   watched there).
7. **Music tab:** always shown. With no artists it opens the Music sheet's existing empty message
   ("No music yet. Add an artist channel and its albums to the MUSIC folder.").

## Researched (Nov 29)
- Laptop Dock: src/dock.js (dockData / dockItems / pins, added, hidden, opens; multigrid.dock.v1, local only) and
  app.js drawDock / dockItem / dockMenu (~5560–5900). The Dock element is laptop-only today ("The phone has no Dock").
- Phone tabs: index.html #tabbar; src/phone.js OPEN / TAB_OF / tabbar click (tap on an open tab closes it).
- Sync: src/sync.js itemsOf / listsOf / merge (as done for the TikTok dock's `tkdock` item).
- Music tab: phone.js syncMusicTab follows #music-button's hidden flag (added Nov 29).

## How I'll verify
- Unit tests: Dock sync item (pins/added/hidden travel, opens don't), merge newest-wins.
- Real Chrome at 390 (iPhone 13 profile, CDP touch for real holds) locally and on multigrid.club: hold Watch → panel
  with 12 slots; tap Watch → normal; tap an item → it plays, panel closes; hold an item → Pin; swipe down closes;
  no iPhone callout; laptop at 1280 unchanged; laptop pin shows on the phone through Sync (two paired profiles);
  Music tab shown with no artists → empty message. No periwinkle; instant, no animation.
- Not testable here: a real iPhone's hold feel. The owner checks on his iPhone.

## Steps (tick + commit + push each)
- [x] 1. Music tab always shown (phone.js / index.html).
- [x] 2. Dock in Sync: src/sync.js item for pins/added/hidden + tests; app wiring (read/write/onChange).
- [x] 3. Phone Dock panel: hold Watch opens it; 4 × 3 grid; tap plays; hold item menu; close by tap outside/swipe.
- [x] 4. Check at 390 + 1280 locally, push, verify live, notes (history, product-map), plan DONE.

## Gotchas found while building
- Step 2: dock.js `dockShared(data)` (pins/added/hidden, or null for a dock never set up — so a fresh phone can't wipe
  the laptop's pins), `withSharedDock(data, shared)` (keeps this device's opens), `saveDock` stamps `edited` and fires
  'multigrid:dock' only when the shared part changes (opens don't); `{ quiet: true }` for incoming. sync.js: one
  `dock` item; `keep.add('dock')` so a device without one isn't a removal. app.js syncStore read/write/onChange.
- Step 3: app.js openPhoneDock / drawPhoneDock / phoneDockItem / phoneDockMenu + a block that wires the Watch tab
  (450 ms hold; the click after a hold is swallowed with stopImmediatePropagation on the tab, which runs before
  phone.js's tabbar listener; any other tab closes the panel). drawDock() calls drawPhoneDock() first so every
  existing Dock change (pin, remove, sync) redraws the open panel. The scrim stops at the tab bar's top so the
  finger lifting off Watch doesn't land on it. Item hold opens the menu inside the panel (Pin/Unpin, Move left/right
  for pins, Remove from Dock — offered for every item, as removeFromDock hides automatic ones too, Back).
  styles.css: .phone-dock*, and the tab bar gets -webkit-touch-callout:none / user-select:none (iPhone hold menus).
  .phone-dock-art needs overflow:hidden or tall logos (BBC) spill out.
- Tests: scratchpad pdock.mjs (CDP touch: tap vs hold Watch, hold item → Pin, swipe down, tap outside, tap plays,
  other tab closes; laptop has no panel) and pdsync.mjs (laptop pin → phone in ~2 s, fresh phone doesn't wipe it,
  phone pin → laptop in ~2 s). The laptop Dock is only built when needed (same on the old live site).
- Follow-up (owner, Nov 29: "I don't see how I add items to the dock from the phone"; go given): the stream sheet's
  **Add to Dock** is now on for the phone too (buildStreamMenu `dockable` no longer excludes the phone), and the
  favorite box has a **Pin to the Dock** checkbox on phone and laptop (favorite-box.js `dockPinned`, applied on Save
  through setDockPin, so the full-Dock message still shows). Not offered for local files or podcast shows.
  Test: scratchpad padd.mjs.
