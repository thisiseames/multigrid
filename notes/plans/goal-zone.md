# Goal Zone — plan — LIVE

Owner said **Go** after choosing auto-switch.

## What it is

A **Goal Zone** switch in More for the laptop. It watches live soccer scores and, when a goal
is confirmed in a game with a playable feed, switches the **small PiP screen** to that game for
35 seconds.

- Main match never changes.
- Only the small PiP screen switches.
- No permanent side or bottom banner.
- The small box gets one slim goal line: `GOAL · 64' BAR 1–0 MNC`.
- Click the line (or the toast's Keep) to stay; otherwise it returns to the previous small stream.
- Goals queue; the latest can jump ahead.
- If there is no PiP, no feed, the game is already visible, or the app is full screen, it shows
  a compact toast instead.
- It starts muted like any replaced stream; the main commentary is untouched.

## Rules

- ESPN scoreboard moments are the goal source. On enabling, current goals are seeded silently;
  only later goals alert.
- Poll about every 20 seconds while Goal Zone is on.
- A goal is deduped by game, side, minute, scorer, note and order.
- Feed matching uses the existing `resolveGameSources` game graph: favorites first, then
  providers. Daddy Live's multi-link picker auto-selects the first link for Goal Zone.
- The previous small tile's input, title, page, favorite, event and source history are restored
  after the hold.

## Cost

$0. No new service, key, account or paid API.

## Verification

- Unit tests: live soccer only, new-goal detection, same-minute goals, dedupe, strip/toast text.
- Simulated a new Champions League goal in a PiP layout: the inset switched to the Paramount+
  feed, showed `GOAL · 64' BAR 1–0 MNC`, and returned to the previous note after 35 s.
- More switch toggles on/off; no console errors from the feature.
- Full suite passes (743 tests). Checked live at 1440: the same simulated goal switched the
  inset, showed the slim goal line, and returned after 35 s. Live at `509462d7`.

## Limits

- Scoreboard goals can arrive before/after a delayed stream; it is not a produced replay.
- A game with no playable feed gets the toast only.
- No phone version (PiP is laptop-only).
- Does not pause or change the main match.
