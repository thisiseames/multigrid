# Xumo Play

**Status:** DONE (Dec 14, 2026).

## What

- **354 working Xumo Play US channels** in a new **Xumo** tab. The playlist listed
  444; 90 failed the manifest, variant or segment CORS test.
- Direct HLS addresses are stored in `xumo-channels.json`; no key, account or
  token. Free and ad-supported.
- Xumo's own daily EPG is merged by the guide job as `xumo_epg.xml.gz`. In the
  local build 274 of the 354 channels had listings; the rest are in the guide
  without rows until Xumo's EPG covers them.
- **Added** marker: the Channel Finder now marks any channel already in
  Favorites with a check and a muted "Added" instead of "Add". Clicking it plays
  the channel without saving a duplicate. Matching is by exact stream address or
  by the guide's channel name. This applies to every provider (Zlive was later
  removed from the finder).

## How

- `src/channels.js`: `parseXumoPlaylist` keeps the Xumo ID, name, logo, group,
  category, country and direct URL.
- `tools/build-xumo.mjs`: fetches the public playlist, probes every channel's
  manifest, first variant and first segment with CORS, dedupes and writes
  `xumo-channels.json`.
- `src/app.js`: adds Xumo to `FAST_PROVIDERS`, the source tabs and the note;
  `savedChannel` drives the Added state.
- `tools/build-guide.mjs`: merges `xumo-channels.json`, reads
  `FAST_EPG.xumo`, and keeps Xumo last in the name-priority chain so an existing
  Samsung, Plex, Roku or Pluto listing still wins for a shared name.
- `.github/workflows/channels.yml` rebuilds the catalog daily;
  `guide.yml` watches `xumo-channels.json`.

## Verified

- Local: 354 channels; NBC News NOW added from the Xumo tab; the guide search
  and **All** grid showed “Current With Christine Romans” with a Xumo listing.
- Live: the Xumo tab loads 354; the seven source tabs fit at 1440. BBC News shows
  **Added**, ABC News Live shows **Add**. ABC News Live played through hls.js on
  the live origin (6 variants, readyState 4, no errors).
- Live guide after the push job (16:31Z): Xumo Free Action & Drama TV has 10 rows,
  ABC News Live 14, NBC News NOW 7 (Current With Christine Romans). `guide.json`
  is 3.2 MB with 1,250 channel names, 1,021 with listings.
- 782 tests. Code at `f9da3a9c`.

## Notes

- Xumo's guide runs about two days but only part of the 30-hour window the guide
  job keeps, so some channels have no rows late in the day.
- Third-party playlist; if it moves, the channels workflow leaves the last good
  catalog in place.
