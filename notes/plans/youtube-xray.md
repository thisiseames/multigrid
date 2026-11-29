# X-Ray for YouTube videos — plan — DONE, live Nov 29

Any agent can pick this up: do the steps in order, tick each box, commit + push after each step
(push loop: notes/history.md; rules: notes/owner-rules.md "Same feature, every place it makes sense", AGENTS.md).

## What it is
X-Ray on a YouTube video tile shows what the video is about, using what MULTIGRID already knows:
- **A trailer** → the film's or show's X-Ray (Scores, The story, Cast, Extras, More like this; Play in Atlantic).
- **Game highlights** → that game's X-Ray (box score, the rest of its replays).
- **A news report** → **Read the story**: the matching Reader story, plus other outlets' reports on it.
- **Every video** → the channel (picture, name) and **More from this channel** (newest uploads; tap = the tile
  switches to it).

## Running cost: $0 a month
- Title and channel: the YouTube player in the tile (getVideoData: title, author) — already read for tile labels.
- Trailers: the existing film/series X-Ray sources (Wikidata, Wikipedia, TVmaze, scores data, similar.json,
  extras.json / YouTube search via r.jina.ai).
- Highlights: highlights.json (built by the Reader job) + the ESPN feeds game X-Ray already uses.
- News: reader/index.json (`watch` matches from Watch the story).
- More from this channel: the channel's public YouTube feed (15 newest, free, no key), read through r.jina.ai
  (browsers can't read the feed directly): one read when X-Ray opens, kept for the visit.

## My defaults (each: change it?)
1. **Which video it is, in this order:** (a) the video id is in highlights.json → that game; (b) the video id is
   a Reader story's `watch` video, or its channel is one of the 13 news channels and Watch the story's matcher
   finds a story → Read the story; (c) the title says Official Trailer / Teaser / Trailer → the title before
   that word, looked up like a film or show tile ("Dune: Part Two | Official Trailer" → Dune: Part Two);
   (d) otherwise → channel only. No guessing: a trailer whose title isn't found shows the channel only.
2. **Layout:** the X-Ray it leads to (film/series/game) comes first, unchanged; then "From YouTube": the
   channel row and More from this channel (up to 8, newest first, with thumbnails and dates).
3. **Read the story:** the story's headline, source, picture and summary; tap → opens it in the Reader (tile,
   or Desk column when Desk is on). Below it "Also reported by" with the other outlets' stories.
4. **Laptop way in:** YouTube tiles have no hover card (YouTube shows its own title), so an **X-Ray** button
   joins the YouTube tile's hover strip (with the other strip icons). Phone: ⋯ → X-Ray, as now.
5. **Music videos:** unchanged (you passed on Lyrics/About in tiles): they get the channel section only.
6. **Playlists and channel tiles:** a YouTube playlist tile uses the video playing now; channel tiles
   (youtubechannel) keep no X-Ray, as today.

## Researched (Nov 29)
- Today a YouTube tile's X-Ray goes to xrayShow (app.js), which looks the tile's name up as a TV show
  (TVmaze), so a trailer or news clip gets little or a wrong show.
- tileCard (src/tileinfo.js) returns null for YouTube ("YouTube shows its own title and time on hover"), so
  the laptop has no hover-card way into X-Ray for YouTube tiles; phone uses the tile menu's X-Ray (app.js ~530).
- The YouTube player exposes getVideoData() { title, author } (src/players.js ~255–297).
- highlights.json games carry video ids; reader/index.json stories carry `watch.video` (Nov 29: 33 stories).
- YouTube channel feeds (youtube.com/feeds/videos.xml?channel_id=…) load from servers; the browser needs the
  reader. The channel id: from the tile's source when it's known, else from the video's watch page via the
  reader (one extra read, kept for the visit).

## How I'll verify
- Unit tests: classifying (trailer title → film name, with "| Official Trailer", "- Official Teaser", "(Official
  Trailer 2)"; highlights id; news id), parsing a saved channel feed page.
- Real Chrome at 1280 and 390, locally then on multigrid.club: a Trending trailers tile → the film's X-Ray +
  More from the studio's channel; a Premier League highlights video (from highlights.json) → the game's X-Ray;
  a CNN report from the Reader → Read the story; a random video → channel only; X-Ray button on the YouTube
  tile strip (laptop), ⋯ → X-Ray (phone); no periwinkle. YouTube can't play here: stand-in player
  (getVideoData answers title/author).
- Not testable here: real YouTube playback.

## Steps (tick + commit + push each)
- [x] 1. src/youtube-xray.js: classify (highlights id, Reader story, trailer title) + channel feed parse; tests.
- [x] 2. X-Ray: YouTube tiles route through it (trailer → film/series X-Ray by name; game; Read the story);
       "From YouTube" section (channel + More from this channel, tap switches the tile).
- [x] 3. Laptop X-Ray button on the YouTube tile strip; phone menu check.
- [x] 4. Check at 1280 + 390 locally, push, verify live, notes (history, product-map), plan DONE.

## Gotchas found while building
- Channel: oEmbed (www.youtube.com/oembed, CORS-open for multigrid.club) gives author_name and author_url
  "@handle"; loadYouTubeChannel (src/youtube-channel.js) now also takes "@handle" and reads
  youtube.com/@handle/videos through r.jina.ai (X-Return-Format: html): header (name, avatar, subscribers) +
  newest videos (title, cover, published).
- trailerName: the name is the text before the trailer word / "Season N"; streaming-service names at the end
  are dropped (not a bare "Max": Mad Max). Checked on extras.json's 124 trailer titles.
- Code (app.js, next to playReplay): xrayYouTube (routing from drawXRay for youtube tiles with a video id or a
  non-UU list), xrayPastGame (highlights.json game → ESPN summary via MY_LEAGUES path; reuses gameParts, split
  out of xrayGame), readStoryParts, youtubeChannelSection (loadYouTubeChannel('@handle')), switchYouTube (tile
  replace). Trailers reuse xrayShow(tile, trailerName, parseSource('')). players.js YouTube info() now has `id`.
  grid-view.js: `.strip-xray` button on YouTube video tiles. Lists use `xr-similar-list` (not `xr-similar`).
- This cloud test browser can't reach site.api.espn.com (curl can; CORS is open): test scripts route ESPN
  through Node (scratchpad yx.mjs). Highlights also show "Video unavailable in your country" here (US machine).
- If ESPN doesn't answer for a highlights video, X-Ray falls back to its Reader story, labelled "Highlights · …".

## Verified live (multigrid.club, Nov 29, 1280 + 390; stand-in YouTube player, ESPN/Wikimedia through Node)
- Black Doves S2 trailer (MOU2thjq6Z0) → Black Doves X-Ray: Scores, The story, Extras, Cast, Next episode, More like
  this, From YouTube (laptop and phone).
- Fubo Canada Man Utd v Brentford highlights (4Xqrnxs17zY) → MAN 0 Final BRE 4, More highlights, Replays, Scoring,
  From YouTube.
- CNN "Student-led protests turn violent in Albania" (GvAFsS-2wlg) → Read the story (Al Jazeera's story), From
  YouTube (CNN, 20.1M subscribers, newest uploads); tapping one switched the tile (laptop and phone).
- The Weeknd's "Hurry Up Tomorrow" video → From YouTube only (music videos unchanged).
- X-Ray button on the YouTube tile strip (laptop); ⋯ → X-Ray (phone).
- Not seen here: real YouTube playback, channel pictures (blocked on the test machine).
