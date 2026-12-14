# Premium TV guide

**Status:** DONE (Dec 14, 2026).

## What

The Guide is now a black, Samsung-style home instead of a grey grid of small cards.

- **Hero:** one currently live guide favourite with programme artwork, LIVE badge,
  channel, show title, time left, description, **Watch** and **Guide**.
- **Hero carousel:** Now and Timeline share a rotating hero. The pool is live
  favourites, artwork first (upcoming shows only when nothing is live); up to
  five slides, dots under the hero, advances every 15 s and pauses on hover or
  focus. Each guide open starts one further along the pool, so it no longer
  always shows the same channel (AFV). The five candidates are left out of the
  On Now rail so the hero never duplicates a card. Dots work on phone too.
- **On Now:** a horizontal rail of the user's guide favourites that are on now.
  Ten cards, artwork first, 16:9, red LIVE badge, channel name and show title;
  **See all** opens the full channel grid.
- **Recently Watched:** the last eight TV channels opened from the guide,
  device-local in `multigrid.livewatched.v1`.
- **Channel detail:** large hero art, channel, show title, time range, progress,
  description, Watch and Guide.
- **Timeline:** the same hero above the time grid, with a **Now** button back to
  the home. The grid scrolls in its own area, so the channel column stays pinned
  to the left on mobile. Coverage, search and folder pills are unchanged.
- **Desktop rail:** a 58 px black icon strip on the left, Samsung-style, with one
  icon per guide category (All, Documentary, Entertainment, Music, News, Series,
  Sports, Man Utd; unknown folders fall back to a grid). The text category pills
  stay where they were; the rail is a second way to pick the same folder, and the
  active icon gets an accent underline. The icon group is centered vertically in
  the strip, with the info (i) button pinned to the bottom. The close X sits in
  the top-left corner of the strip on desktop; the empty desktop header row is
  gone, so the search starts at the top. Phone and Desk keep their header with
  the close, info and views. Hidden on phone and in the Desk panel.
- **One toolbar row:** on desktop, Now / Timeline / Coverage moved onto the same
  row as the text categories. The "TV guide" title is gone; the close button is
  the only thing left in the top row.
- **Update time:** the "Updated 3:30 am" line is now behind an info (i) button at
  the bottom of the rail on desktop and in the header on phone/Desk. It opens a
  small popover with the time and "Listings refresh while the guide is open."
- **Channel column:** the timeline channel cell is now a plain sticky block with
  button semantics (Enter/Space), not a native `<button>`, and the grid's
  horizontal overscroll is disabled, to avoid the iPhone rubber-band/sticky
  quirk.
- **Twitch:** the Hasan/Twitch live-status strip was removed from the Guide.
  Hasan stays in the Live section and the Dock.

## Artwork

`src/xmltv.js` now keeps each programme's `<icon>`; `tools/build-guide.mjs`
stores it as the sixth guide-row field, only for shows within 12 hours so the
file stays reasonable. `src/guide.js` exposes it as `show.image`.

`guide.json` is ~3.2 MB for 1,337 channels; 5,760 rows carry an image.
The hero fills its frame. Cards detect square-ish programme icons and contain
them as channel logos rather than cropping them.

## Provider priority

The guide now keeps the first real listing for a channel name. Provider order is
curated, Samsung, Plex, Roku, Pluto, Xumo, Local Now. This stops Plex's generic titles (for
example CTV's “for Saturday, Dec. 12, 2026”) from replacing Samsung's clean
titles. Empty rows still never overwrite a listing.

## Verified

- Live at 1440×900: black guide, 1240×868, hero, 10-card On Now rail with artwork,
  labels and times, See all, channel detail.
- Desktop rail checked with six categories: one icon per folder, active underline,
  folder selection synced with the text pills, info popover at the bottom.
- Phone 390: no rail; info (i) and close on the first header row, views on the
  second, categories below search, no horizontal overflow.
- Desk panel: no rail; info and views in the panel header, no overflow.
- Recently Watched appears after watching CBC News from the guide; See all opens
  the full grid; detail Watch/Guide work.
- Timeline hero and pinned channel column checked at 390 with `scrollLeft = 600`
  in Chrome and WebKit; channel and TODAY corner stay at x=0.
- Hero carousel checked live at 1440: five dots; first open showed Always Funny
  Videos, second dot switched to America's Funniest Home Videos, closing and
  reopening moved the pool forward; Timeline shows the same carousel with its
  Now button. Auto-advance checked locally (Festive Fireplace → FIFA+ after 15 s).
- Close X live at x=107,y=25 in the rail starting at x=101,y=17 (top-left); no
  `.ghead` on desktop, search at the top. Phone: 5 dots, hero wrap 374×252 at
  x=8, header close/info present, no rail, no horizontal overflow. Desk: no rail,
  header info/views, close hidden, no overflow.
- 783 tests. Live at `a33fac44`.
