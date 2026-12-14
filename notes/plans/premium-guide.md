# Premium TV guide

**Status:** DONE (Dec 14, 2026).

## What

The Guide is now a black, Samsung-style home instead of a grey grid of small cards.

- **Hero:** one currently live guide favourite with programme artwork, LIVE badge,
  channel, show title, time left, description, **Watch** and **Guide**.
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
curated, Samsung, Plex, Roku, Pluto. This stops Plex's generic titles (for
example CTV's “for Saturday, Dec. 12, 2026”) from replacing Samsung's clean
titles. Empty rows still never overwrite a listing.

## Verified

- Live at 1440×900: black guide, 1240×868, hero, 10-card On Now rail with artwork,
  labels and times, See all, channel detail.
- Phone 390: black, two-row header, 230 px hero, 218 px cards, no horizontal
  overflow.
- Recently Watched appears after watching CBC News from the guide; See all opens
  the full grid; detail Watch/Guide work.
- Timeline hero and pinned channel column checked at 390 with `scrollLeft = 600`.
- 781 tests. Live at `ecff54ff`; guide data at `c22a3585`.
