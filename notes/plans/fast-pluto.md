# Pluto TV

**Status:** DONE (Dec 14, 2026). Extension 1.19 required.

## What

- **258 Pluto TV Canada channels** in a new **Pluto TV** tab.
- No stream URLs are stored. A tile stores only `pluto:<channel id>`.
- Opening the tile fetches a fresh Pluto session token and builds the stitcher URL.
- Pluto's CA guide is current and every channel has a Timeline row.

## How

- `tools/build-pluto.mjs` logs into `boot.pluto.tv/v4/start`, reads
  `service-channels.clusters.pluto.tv/v2/guide/channels` and `.../categories`,
  and writes `pluto-channels.json` with id, name, logo, group and category.
- `src/sources.js` recognises `pluto:<id>`.
- `src/players.js` `plutoPlayer` fetches the boot token (cached 30 minutes),
  builds `.../v2/stitch/hls/channel/<id>/master.m3u8?jwt=...`, and hands it
  to the normal HLS player.
- `tools/build-guide.mjs` merges `pluto-channels.json` and reads
  `PlutoTV/ca.xml.gz` by Pluto channel id.

## The CORS problem

Pluto's boot API and stitcher answer `Access-Control-Allow-Origin: pluto.tv`,
so a page on multigrid.club cannot read them. Extension **1.19** adds a
`declarativeNetRequest` session rule for the current MULTIGRID tab that sets
`Access-Control-Allow-Origin: *` on `pluto.tv` and `plutotv.net` responses.
The rule only applies to MULTIGRID tabs. Without 1.19 the tile shows a
reload-the-extension message.

## Verified

- Live: Pluto tab loads 258; Bloomberg TV+ shows
  `Now: Bloomberg The Opening Trade`; adding it played at 1280×720;
  Guide → Timeline showed 11 Bloomberg rows.
- Restored the exact live favourites/workspace after the test, so no test
  channel was left behind.
- `guide.json`: ~2.7 MB for 1,337 channels; 1,044 have listings.
- 780 tests. Code at `df9b4cae`.
