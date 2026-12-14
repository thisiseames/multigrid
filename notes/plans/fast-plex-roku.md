# Plex and Roku

**Status:** DONE (Dec 14, 2026). Roku's own guide is waiting on the upstream EPG.

## What

- **Plex:** 455 of 465 Canadian channels from BuddyChewChew's `plex_ca.m3u`.
- **Roku:** 255 of 255 Roku Channel channels from `roku_all.m3u`.
- Both get their own tab in **Find a live channel**, beside Catalog, Samsung TV Plus and Zlive.
- Plex and Roku rows show country/category/search and Now/Next where the guide has listings.
- Added channels go into their normal folder.

## How

- `src/channels.js` gained `parsePlexPlaylist` and `parseRokuPlaylist`; Plex has no genre in its playlist, so its category is inferred from the channel name.
- `tools/build-plex.mjs` and `tools/build-roku.mjs` use the shared `tools/fast-check.mjs` play test.
- Plex rate-limits a token after a burst, so the builder gets a fresh anonymous token every 30 channels. Roku's short links are resolved to direct HLS URLs.
- `src/app.js` now uses one `fast` provider map instead of a Samsung-only branch.
- `tools/build-guide.mjs` reads all three provider catalogs, parses each provider's XMLTV once, and builds rows by provider channel ID.

## Guide

- Plex CA EPG is current: `CBCNEWS` has 18 rows, `123GO!` 43.
- Roku's i.mjh.nz guide was stale when this shipped: generated Dec 10, programmes ended Dec 13. So Roku-only names have no rows. Shared names keep the Plex rows because an empty provider no longer overwrites a non-empty listing.
- `guide.json` is ~2 MB for 1,079 channels; 786 have listings.

## Verified

- Plex builder: 455/465 pass. Roku: 255/255.
- Local: Plex tab 455, Roku 255. Plex CBC News showed `Now: The National`; add played 1920×1080. Roku Scripps News add played 1920×1080.
- Live: Plex tab 455, Roku 255; Plex CBC News `Now: The National`; Roku Scripps News no schedule (upstream guide stale).
- 779 tests.

## Next

Pluto: 258 CA channels with a fresh-token resolver, because its URLs expire.
