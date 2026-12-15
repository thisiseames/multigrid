# Local Now

**Status:** DONE (Dec 14, 2026).

## What

- **526 working Local Now US channels** in a new **Local Now** tab. The playlist
  had 542 entries / 535 unique IDs; 526 passed the manifest, variant and segment
  CORS test. 370 are News (including 357 city channels in the “More Cities”
  group), 32 Sports, 58 Entertainment, 52 General, 7 Documentary, 6 Movies, 1 Music.
- Direct HLS addresses are stored in `localnow-channels.json` (1.2 MB because of
  long ad query strings); no key, account or token. CRLF line endings in the
  source playlist are handled by the parser.
- Local Now's guide comes from its **rolling EPG API**
  (`data-store-trans-cdn.api.cms.amdvids.com/live/epg/US/website`), fetched by
  the guide job on every build. The community repo's daily XML snapshot is the
  same API saved once at ~08:17Z; by the afternoon it had future rows for only
  52 channels (most ended around 7 am ET). The live API returned 549 channels
  with current listings; 525 of the 526 catalog IDs matched, 2,650 rows. Its
  median horizon is about 2–4 hours (max about 24 h), so late in a 3-hour guide
  cycle some Local Now channels can run out; each rebuild refreshes them.
- **Source tabs:** the finder dialog widened from 640 to 700 px so the seven
  current tabs fit at desktop width (phone unchanged; the row scrolls sideways on
  narrow screens). Zlive was removed after its site went down.

## How

- `src/channels.js`: `parseLocalNowPlaylist` strips the "🇺🇸 LᴏᴄᴀʟNᴏᴡ:" group
  prefix, maps "More Cities"/"My City" to News, keeps the `LN_…` ID, name, logo,
  group, category, country and direct URL.
- `tools/build-localnow.mjs`: fetches the public playlist, probes every channel
  with CORS, dedupes and writes `localnow-channels.json`.
- `src/app.js`: adds Local Now to `FAST_PROVIDERS`, the source tabs and the note.
- `tools/build-guide.mjs`: merges `localnow-channels.json`; `localNowGuide` fetches
  the live EPG JSON and maps `LN_<id>` to listing rows (title, description,
  starts_at/ends_at), and keeps Local Now last in the name-priority chain
  (curated, Samsung, Plex, Roku, Pluto, Xumo, Local Now). `fastGuide` now detects
  gzip by magic bytes so an XMLTV source can be plain `.xml` or `.xml.gz`.
- `.github/workflows/channels.yml` rebuilds the catalog daily;
  `guide.yml` watches `localnow-channels.json`.

## Verified

- Local: Local Now tab loads 526; eight tabs fit in the 700 px dialog; the
  categories show News/Sports/Entertainment/Movies/Documentary/Music/General.
  CBS News 24/7 added from the tab and played in the app (readyState 4).
- Guide parser check: 535 parsed IDs, 533 matched, 2,689 rows; e.g. 9&10 News
  Northern Michigan has listings.
- Live: Local Now tab loads 526; eight tabs fit in the 700 px dialog; CBS News
  24/7 shows **Added**, 12 News Beaumont TX shows **Add**; CBS News 24/7 played
  via hls.js on the live origin (7 variants, readyState 4, no errors).
- Live guide after the push job (snapshot 17:11Z): 3.5 MB, 1,656 channel names,
  1,450 with listings; 9&10 News Northern Michigan 5 rows (9 & 10 News @ Noon),
  12 News Beaumont TX 5, CNN Originals 10, Bloomberg Originals 5.
- 783 tests. Code at `2e7e83f1`.
