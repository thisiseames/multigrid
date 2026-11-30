# Chart stations — DONE (Nov 30; live)

Any agent can pick this up: do the steps in order, tick each box, commit + push after each step
(push loop: notes/history.md; rules: notes/owner-rules.md, AGENTS.md). Owner's devices: MacBook (Chrome) + iPhone (Chrome).

## What it is
Owner picked it (Nov 30): a **Charts** tab in the Music menu. Each Billboard chart becomes a one-tap station in the
Music player: the chart in order, then it carries on as a radio built from the chart's artists, so it never ends.

## Running cost: $0 a month
- Billboard chart pages, already read by the charts job (tools/build-charts.mjs → charts.json, GitHub Actions).
- After the chart: the Song radio's sources (ListenBrainz + Deezer, YouTube search through r.jina.ai).

## Researched (Nov 30)
- charts.json: { updated, charts: [{ id, name, kind: song|album, week, entries: [{ rank, title, artist, image, last,
  video }] }] }. 7 charts, top 10 each: Hot 100, Billboard 200, R&B/Hip-Hop Songs, R&B/Hip-Hop Albums, Latin Songs,
  Latin Albums, Afrobeats. `video` = the job's YouTube id. tools/build-charts.mjs has TOP = 10.
- billboard.com/charts/canadian-hot-100/ answers (200), same page shape as the Hot 100.
- Song radio (src/song-radio.js, app.js startRadio/radioPlay/growRadio/radioSection) already does the never-ending
  queue, Up next, quick skips and heard-this-week.

## My defaults (each: change it?)
1. **Stations:** Hot 100, **Canadian Hot 100 (new — added to the charts job)**, R&B/Hip-Hop, Latin, Afrobeats, and
   Billboard 200 (each charting album's best-known song). The R&B/Hip-Hop and Latin album charts are left out (their
   song charts cover them).
2. **Longer charts:** the job reads the **top 50** of each song chart (Billboard 200: top 25). Home's Charts row still
   shows the top 10, unchanged.
3. **Order:** the chart in order, #1 first (the station starts at #1 every time; songs heard this week aren't moved).
   After the chart, it carries on as a radio: the charting artists' other songs mixed with similar artists.
4. **Up next:** the station's next 10 with chart place and movement: "#4 · ↑3", "NEW", "#12 · ↓2". After the chart
   ends, rows look like Song radio's.
5. **The Charts tab:** Music menu tabs become Artists | New releases | For you | Charts. Each station is a card with
   the #1 song's cover, the chart name, "#1 Ella Langley — Choosin' Texas", and the week. Tap = play. Phone: same tab
   in the Music sheet.
6. **Skips:** a quick skip during the chart part just moves on (chart songs stay); after the chart, as Song radio.

## How I'll verify
- Unit tests: the job reads 50 / 25 and keeps Home's 10; the station queue (chart order, then radio); movement labels.
- Run the charts job locally once and check the Canadian Hot 100 and 50 entries come back (the job's own file is
  committed by the job only, never by hand).
- Real Chrome at 1280 and 390, locally and on multigrid.club: Charts tab, each station starts at #1 with the right
  video ids, Up next shows places/movement, the chart's end carries on into radio, Home's Charts row unchanged.
  YouTube can't play here (stand-in); covers from Billboard may not load on the test machine.

## Steps (tick + commit + push each)
- [x] 1. Charts job: Canadian Hot 100; top 50 (Billboard 200: 25); Home row still 10 + tests.
- [x] 2. src/song-radio.js: station queue + movement labels + tests; app.js: start a station (chart then radio).
- [x] 3. Music menu Charts tab (laptop + phone sheet), Up next with places.
- [x] 4. Check at 1280 + 390 locally, push, verify live (after the job's next run), notes (history, product-map), plan DONE.

## Gotchas found while building
- Step 1: tools/build-charts.mjs per-chart `top` (song charts 50, Billboard 200 25, album charts 10), Canadian Hot
  100 added; videos looked up only for rank ≤ 10 (TOP). Billboard's R&B/Hip-Hop, Latin and Afrobeats song pages list
  25, so those stations are 25 long. chartsView (Home) filters out canadian-hot-100 and already slices 10. Ran the job
  locally to check (8 charts) and put charts.json back: the job commits it.
- Step 2: song-radio.js stationsOf (order + short names), chartMove (held = no mark), chartLabel, stationQueue
  (album entries carry fromAlbum), creditLead (commas split unless ", The …"). app.js startStation (radio with
  station id, pool = the chart's lead artists), radioAlbumSong (Deezer: the artist's top song from that album, else
  their top song), radioPlay keeps chart order (no slow-song reordering for chart songs), quick skip never drops a
  chart song. radioSongsOf now keeps an artist's own songs only (fallback to all gave other artists' songs).
- Step 3: stationsShelf (loadJob charts.json when the tab opens), Up next on the Charts tab above the cards, heading
  "Hot 100 · Station". Tabs scroll on a narrow phone. Test: scratchpad station.mjs (routes charts.json to the job's
  new output until the live job runs).
- Step 4: the charts job ran at 3:18 pm (Nov 30): live charts.json has 8 charts (Hot 100 50, Canadian Hot 100 50,
  Billboard 200 25, song charts 25). Checked live at 1280 and 390: Canadian Hot 100 and Billboard 200 start in ~2 s.
