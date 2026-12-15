# Desk Guide fit

**Status:** DONE (Dec 15, 2026).

## What

The Guide was built for the 1240 px dialog, so in the 300–620 px Desk panel it
kept desktop sizes: the info (i) sat on its own row, the hero was 260 px tall
with 34 px type, rail cards were 240 px (about 1.2 visible), and the Timeline
channel column was 150 px of a 300 px panel. The Desk Guide now responds to its
own width with CSS container queries (`container-name: deskguide` on the guide
dialog inside Desk).

- **Header:** one row — Now / Timeline / Coverage pill on the left, info (i) on
  the right. No extra row; Close stays hidden (Desk has its own). Search and
  compact, scrollable category pills below.
- **Hero:** 170 px at 300–419 px wide, 200 px at 420–539 px, 230 px at 540–620 px;
  title 22 / 26 / 30 px on one ellipsis line; two-line description; 30 / 32 /
  34 px Watch and Guide buttons; tighter margins; channel-logo fallback shifted
  right at lower opacity. Carousel dots stay.
- **Rails:** cards are `clamp(130px, 50cqw - 15px, 215px)` — 135 px at 300 px
  (two full cards), 175 px at 380 px, 215 px from 460 px up; smaller channel,
  title and time type.
- **See all:** `repeat(auto-fill, minmax(130px, 1fr))` — two columns at 300–419 px,
  three–four as it widens (four at 620 px).
- **Timeline:** 104 px channel column at every Desk width, 30 px header, 58 / 60
  / 62 px rows, 12 px show titles, 10.5 px times, 8 px cell padding. The channel
  column stays pinned.
- **Coverage, Man Utd list, detail sheet:** compact padding; same structures.
- Scoped to `.desk-body .guide`; the desktop modal Guide and phone Guide are
  untouched. The container is the Desk guide dialog, not the whole Desk, so
  Today/Reader/Sports/Search are unaffected.

## Verified

- Desk 300: head 46 px one row, info and views on the same row; hero 170 px with
  no body overflow; rail cards 135 px with 2 full cards visible; See all 2
  columns of 134.5 px; Timeline channel 104 px, rows 58 px, channel and TODAY
  corner stayed at the panel's left edge with `scrollLeft = 600`; no page
  overflow (doc 1440).
- Desk 380: hero 170 px; cards 175 px with 2 full; See all 2 columns of 174.5 px;
  Timeline 104 px pinned.
- Desk 620: hero 230 px, title 30 px, cards 215 px; See all 4 columns of
  138.75 px; no overflow.
- Regression: modal Guide at 1440 (1240×868, rail visible, close X in the rail,
  hero 260 px, cards 240 px) and phone Guide at 390 (no rail, header close, hero
  230 px, cards 218 px, no overflow) unchanged.
- Live on multigrid.club at 300 and 380 px; 784 tests. Code at `a24bb350`.
