# Samsung TV Plus

**Status:** DONE (Dec 14, 2026).

## What

All **293 Canadian Samsung TV Plus channels** in **Find a live channel**, with their own guide.

- New **Samsung TV Plus** tab beside Catalog and Zlive.
- Country, category and search; each row shows `Now: …` before Add.
- Added channels go into their normal News/Sports/Entertainment/etc. folders.
- Every Samsung channel has a real Timeline row from the Samsung EPG.

## How

- `src/samsung.js` parses BuddyChewChew's `samsungtvplus_ca.m3u`: channel ID, name, logo, group, category.
- `tools/build-samsung.mjs` resolves each `jmp2.uk/stvp-…` short link to the direct Akamai HLS URL and runs the manifest/segment/CORS test. Result: `samsung-channels.json` (293/293 passed).
- `src/app.js` adds the Samsung provider tab and loads `samsung-channels.json` lazily.
- `tools/build-guide.mjs` reads `samsung-channels.json`, adds every channel ID to the guide list, and writes their listings from the Samsung CA XMLTV.
- `guide.json` is now ~0.9 MB for 369 channels (77 curated + 293 Samsung, with CBC shared).

## Why direct URLs

The `jmp2.uk` short link works in Node but fails CORS in the browser from multigrid.club. Resolving it at build time to the direct `*.akamaized.net/...m3u8` URL makes both the play test and hls.js work. Samsung URLs carry static ad parameters, not a short-lived token.

## Verified

- Builder: 293/293 working; no duplicate names or URLs.
- Live site: Samsung tab loads 293; CTV News shows `Now: Question Period`.
- Local add: CTV NEWS saved to News, played 1280×720, and appeared in Guide → Timeline with `Question Period`, `CTV National News with Heather Butts`, etc.
- 776 tests.

## Next

Plex (455 CA) and Roku (255) shipped with the same provider pattern; see `fast-plex-roku.md`. Pluto needs a fresh-token resolver because its URLs expire.
