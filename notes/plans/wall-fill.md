# Fill wall (wall-only TV fill) — plan — DONE, live Dec 2

Any agent can pick this up after the owner says go. Tick and commit each step; push loop and rules in
notes/history.md / notes/owner-rules.md.

## What it is
A **Fill wall** mode for the laptop that does what TV mode does to the wall, but leaves the Vertical Room
completely alone:
- Hides only the wall tiles' strips/hover cards and closes their gaps.
- Scales only the wall's iframes/videos to cover their cells, so Black Doves has no black bars.
- The Vertical Room keeps its normal 9:16 picture, strip, controls and width. No ultra zoom.
- The app bar stays, so it can be turned off.

It is a mode, not a grid preset: a layout only changes the box shape, while the bars are inside the
Atlantic player. Fill wall changes how the wall's picture fills that box.

## Running cost: $0
- No new service or key. It reuses the existing TV-mode scaling and CSS.

## My defaults (each: change it?)
1. **Where:** a **Fill wall** switch in More, next to TV mode. Laptop only (the Vertical Room is laptop-only).
   Remembered per device (`multigrid.wallfill.v1`).
2. **What is filled:** every wall tile, whatever the layout; tiles touch with a 1px seam; wall strips,
   hover cards, resize corners and custom dividers hide while it is on.
3. **What is not touched:** `#live-room` and its grid. Its strips, 9:16 fit, width and controls stay
   exactly as they are. The scaling selector only looks inside `#grid`, never `#live-room-grid`.
4. **TV mode and Fill wall are mutually exclusive.** Turning Fill wall on turns TV mode off, and the
   reverse, so the two scaling rules never fight.
5. **No layout change:** the wall keeps its current layout and saved layout. It is an extra display mode,
   not another grid shape. If you would rather have it as a **Fill** item in the layout picker, that is a
   different build; say so.
6. **Off:** turns off the class, clears the transforms on wall frames, restores the strips and layout.

## Researched (Dec 1)
- `fitTvTiles()` in app.js scales every `.tile-body iframe, .tile-body video`, including the Vertical Room,
  which is why TV mode sometimes zooms the TikTok tile. The wall is `#grid`; the room is
  `#live-room-grid` inside `#live-room`.
- TV mode CSS hides `.strip`/`.tile-info`/corners/dividers globally and scales all media. The new mode can
  scope those rules to `#grid` and run a wall-only scaling pass.
- The room has its own `GridView` and `sizeLivePanel()`; neither needs changing.
- `setTvMode` and the More menu are the existing pattern for a remembered display switch.

## How I'll verify
- Unit/browser checks: TV mode still works; Fill wall on leaves the room's `transform` empty and its strip
  visible; wall frames get a cover transform; turning it off clears them.
- Real Chrome at 1440 with Black Doves + TikTok Following in the Vertical Room:
  - Fill wall on: Black Doves fills the wall with no bars; the wall strip is hidden; the room's TikTok
    stays 9:16 with its strip and normal width, not zoomed.
  - Turn it off: Black Doves returns to the normal fitted picture with bars; room unchanged.
  - Switch to TV mode and back: the two modes turn each other off correctly.
- Check 390/phone: the switch is laptop-only and the phone remains unchanged.

## Steps (tick + commit + push each)
- [x] 1. `src/app.js`: add the remembered `wallFill` state/toggle; make it and TV mode mutually exclusive;
       add a `fitWallFillTiles()` that scales only `#grid` frames; run it on resize/mutation while on.
- [x] 2. `styles.css`: scope the TV fill look to `#grid` when `body.is-wall-fill`; leave `#live-room` alone.
- [x] 3. More menu switch, 1440 check with Black Doves + TikTok, full tests, push, verify live, notes; plan DONE.
       Live 1440: the wall iframe scale 1.461 covers the 993×816 stage, wall strip hidden; room iframe
       transform empty and room strip visible; Fill wall / TV mode turn each other off. 729 tests.

## Gotchas found while building
- Do not simply change `fitTvTiles` to skip the room: TV mode intentionally fills all pictures; Fill wall is
  the separate wall-only mode.
- The room's vertical tile is a 9:16 player; any global `object-fit: cover`/scale on it is the exact bug the
  owner is reporting. Scope by `#grid`, not by `.tile-body` alone.
- Wall iframes include the Atlantic page, not a bare video; scaling the iframe crops the page and the film
  bars together, as TV mode already does.
- The room strip and its TikTok overlay must stay visible; only wall strips hide.
- Keep the app bar visible so the mode can be turned off.

## Verified live (multigrid.club, Dec 2, 1440)
- Black Doves + TikTok in the Vertical Room with **Fill wall** on: the wall grid fills the stage, the wall
  iframe covers it and the wall strip is hidden. The TikTok room keeps its normal 9:16 picture, its strip
  and its width; its transform stays empty.
- Turning Fill wall on from TV mode, or TV mode on from Fill wall, switches the other off.
- 729 tests pass. Live at `3fe46d78` plus the notes commit.
