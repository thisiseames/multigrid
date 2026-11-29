# Coverage in the TV guide — plan (Nov 28, 2026)

## 1. Running cost
$0/month. Coverage reuses `guide.json`, the favourite/Guide data and the existing `loadGameData()`
cache (ESPN sports, Matchora, PPV, Daddy Live, live-channels, Zlive). Opening Coverage may trigger
that load once; Event Room and Fix stream already do the same, and it is cached for 60 seconds. No
new service, key, job or paid tier. At the limit there is no meter; only internet data, and no extra
polling beyond the Guide's existing minute refresh.

## 2. My defaults
1. It is a third view in the existing Guide, after **Now** and **Timeline**, not a new Home row or
   top-level tab. The last Guide view is remembered. Laptop only, because Event Room is laptop only.
   On a phone the Guide keeps Now and Timeline.
2. Only events with at least two actual feeds appear. Single-channel shows stay in Now/Timeline.
   Live events come first, then by start time.
3. Sports use the existing game graph, so channels with different listing titles for the same game
   still group. TV shows use exact title plus overlapping time, but only one-off/special titles;
   recurring news, league round-ups and repeated films stay in Now/Timeline. If game matching fails,
   exact-title grouping is the fallback; a card only appears if it still has two feeds.
4. Coverage looks at live shows and the next three hours, not the Guide's full 30-hour window.
5. A card has one main action, **Open room**. It opens the existing Event Room; I am not adding a
   second room screen or a second room player.
6. Folder pills and the Guide search keep working. Coverage is hidden while search results are
   showing. The Hasan-only Twitch strip stays above the Guide body.
7. A room holds at most four feeds. The card shows the real number found; the room opens its first
   four with the first feed main. More than four is shown as “4 of N”, not silently hidden.
8. No new assets. Use the existing channel logos, crests, Guide icons and card styles.

## 3. Researched
- `src/rooms.js` already has `roomForGame`, `roomForShow`, `roomForTile` and `workspaceForRoom`.
  Event Room supports two to four feeds and is saved as a ROOM layout.
- `renderGuide` already switches between Now and Timeline through `.gviews`; `guideView` is stored
  in `multigrid.guideview.v1`. There is no Coverage view.
- `openEventRoom(id)` currently starts from a tile and calls `loadGameData()`; Coverage needs a
  shared opener that accepts an already-built room, so the Guide does not repeat the lookup.
- `loadGameData()` merges sports, Matchora, PPV, Daddy Live, live-channels, Zlive and Guide rows and
  caches for 60 seconds; it is already the data source for Event Room.
- The Guide's exact-title matching can miss a news simulcast with different titles; that is why the
  sports game graph is the first match and exact-title is the fallback.
- The phone has no Event Room column, so Coverage there would lead to a dead end. It stays hidden.

## 4. How I'll verify
- Use a live game with at least two playable feeds from different channels; open the Guide, choose
  Coverage, open the room, switch feeds and exit.
- Use a show carried by two TV channels; check one Coverage card, one room and the correct feed
  chips. Single-channel shows must not appear.
- Check folder filtering, search hiding Coverage, the remembered view and the empty state.
- Check 1440 px and 390 px: full Coverage/room on the laptop; Coverage tab absent on the phone.
- Run `node --test tests/*.test.mjs`; add pure grouping tests.

## 5. What he sees
**First frame:** the Guide looks as it does today, with Now and Timeline. A third view, **Coverage**,
sits beside them in the same `.gviews` control. It is not selected by default; the Guide remembers
the last view.

**Sequence:**
1. Choose **Coverage**. The body becomes a list of event cards, live first.
2. Each card shows the event or show name, live/start time, the channel count, and channel logos or
   names. A game also shows its current score if the game data has it.
3. Choose **Open room**. The Guide closes, the room opens on the wall, and the first feed has the
   sound. The room is saved in Saved layouts with the existing **ROOM** badge.
4. Choose **Exit room** or Undo. The previous wall returns. Reopening the Guide returns to Coverage
   and its scroll position.
5. With no multi-feed events, the body says: “No events with more than one feed right now. Single-
   channel shows are in Now and Timeline.”

**Cards:** use the existing Guide row/card language, not a new visual system. A live badge and score
use the Guide's existing live/team styles. The primary action is a normal near-white button; no new
colour.

**Assets:** no new files. Existing channel logos, crests and Guide icons. The Now and Timeline
screens must not change.

**Controls:**
- The third view tab copies the Now/Timeline tab height, type and selected state.
- Folder pills and Guide search behave exactly as today.
- Card **Open room** is the only new action.
- Escape/close closes the Guide as today; room exit is the existing room control.

**Exceptions:**
- Guide has no listings: existing Guide empty state; Coverage shows the same “no schedules” message.
- No event has two feeds: the Coverage empty state; no fake cards.
- Only one feed for a game/show: no card; it remains in Now/Timeline.
- More than four feeds: card says “4 of N”; the room opens the first four, first feed main.
- A feed is dead: the room opens with the feeds it can build; the existing dead-feed state and
  Re-tune remain.
- Game data fails: fall back to exact-title groups; if that yields fewer than two, no card. No error
  banner.
- Phone: no Coverage tab, no room. The phone Guide remains exactly as today.
- Desk mode: opening a room closes Desk, as Event Room does today.

**Unchanged:** Now and Timeline, Guide search, folder pills, the Hasan-only Twitch strip, the channel
overlay, Event Room's player/controls, Saved layouts, and every other screen.

## 6. Build checklist
- [x] Add pure `coverageGroups()` (guide rows + game data -> 2+ feed groups) with tests for game keys,
      exact-title overlap, folder filtering, max four and the empty case.
- [x] Add `coverage` to the remembered Guide view and the `.gviews` row; hide it on phone.
- [x] Load game data only when Coverage is opened; reuse the 60-second cache; no new job.
- [x] Build the Coverage body/cards/empty state and the `Open room` action.
- [x] Refactor the room opener to accept an already-built room as well as a tile.
- [x] Styles: tab, cards, live/score, channel chips; laptop only.
- [x] 1440 and 390 checks; full tests; notes/history; deploy and verify live. Folder filtering and the empty state use the existing Guide rows; the grouping tests cover game/title matching and the four-feed cap.

## Status
DONE, live Nov 28, with a performance fix the same day. Coverage is the third Guide view; only live/next-three-hour events with 2+ feeds appear and open the existing Event Room. The first version scanned the whole Guide for every show and froze for 11.6 seconds on a 70-channel wall; grouping is now one pass with each channel resolved once, and cards appear immediately while game data loads (about 0.4 seconds on the live wall). 578 tests; 1440 and 390 checked live.
