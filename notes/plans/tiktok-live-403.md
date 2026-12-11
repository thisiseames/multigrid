# TikTok LIVE: false red badges and 403

**Status:** DONE (Dec 10, 2026). Extension 1.18 needs one reload.

## Report

> almost 9 out of 10 times if someone is live on TikTok, it's glowing red. I click on it. It'll come back with a 403.

## Cause

- `www.tiktok.com/api-live/user/room/` now answers **403** to the extension every time. Reproduced in Chrome against seven saved lives: seven 403s. A normal TikTok tab gets the same 403.
- The Live menu kept the last successful answer (`multigrid.livestatus.v1`, six hours). A failed check never cleared it, so an old red LIVE badge and count stayed on screen.
- Clicking asked the same blocked endpoint, so the tile showed `TikTok answered 403.`

## Fix

- Extension background uses `https://webcast.tiktok.com/webcast/room/info_by_user/?...&unique_id=<name>`. It needs no key, login or cookie and returns the room status, owner, viewers and signed FLV/HLS URLs.
- `extension/live.js` parses that answer. `live` is true only when the room status is 2 **and** at least one playable stream came back.
- A failed check becomes **Unknown** / **Check failed**, never a red LIVE. Without the Sound extension, TikTok lives are cleared to Unknown because they cannot open.
- The player retries through `r.jina.ai` when the extension cannot answer, so an old 1.17 extension still opens lives before the reload.
- Manifest 1.18; the background service worker is now a module.

## Verified

- Live room: webcast 200, FLV 200, video 640×1280 and playing in the app; ended room: offline.
- Seven live accounts that all 403 on the old endpoint answer through the new one.
- Desktop Live menu: `Check failed` + `Unknown`, no red glow; opening the live plays.
- Phone 390 Live sheet: full width, no horizontal overflow.
- 749 tests.

## Install

Push, then reload **MULTIGRID Sound** in `chrome://extensions` and reload MULTIGRID.
