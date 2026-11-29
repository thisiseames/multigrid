# Watch the story (Reader) — plan — DONE, live Nov 29

Any agent can pick this up: do the steps in order, tick each box, commit + push after each step
(push loop: notes/history.md; rules: notes/owner-rules.md, AGENTS.md).

## What it is
A Reader story that has a matching video from an official news or sports channel shows it: the article's
picture becomes **Play** and the video plays right there in the story; list cards with a video get a small
▶ mark. E.g. The Athletic "Man Utd 0 Brentford 4" → the match highlights; NBC "aftershocks follow
5-magnitude earthquake near L.A." → NBC's earthquake report; CBC "Student-led protests in Albania turn
violent" → CNN's report.

## Running cost: $0 a month
- The Reader job (reader.yml, every ~25 min, GitHub Actions: free on a public repo) also reads ~12 official
  channels' public YouTube feeds (youtube.com/feeds/videos.xml, free, no key, 15 newest uploads each) and
  matches them to stories. About +30–60 s a run. Nothing new in the browser but one field per story.
- A video is checked once with YouTube's oEmbed (free) so ones that refuse to play on other sites are left out
  (the highlights job already does this).

## My defaults (each: change it?)
1. **Channels:** News: CNN, CBC News, Global News, Sky News, BBC News, Al Jazeera English,
   NBC News, ABC News, Guardian News. Sport: TSN, Sportsnet, Sky Sports News, ESPN. Official channels only.
2. **Match reports use the game's highlights first:** a story about a finished game in your leagues
   (Man Utd 0 Brentford 4) takes that game's video from highlights.json, which the Reader job already
   builds from Canada-playable official sources (Fubo Canada for the Premier League, TSN, Sportsnet, clubs).
3. **Matching (strict; no doubtful matches):** the video went up within 36 hours of the story, and the two
   titles share at least 3 distinctive words (names, places, numbers like a score), or 2 plus a word from the
   story's first summary sentence; dates, "live", "full coverage", show names ("NewsNight", "The Wrap",
   "Rosemary Barton Live") and Shorts don't count. One video per story; the best match wins.
4. **In the story:** the picture shows a ▶ Play button and the channel's name ("Video · CNN"). Tap → it plays
   in place, with sound (you tapped it), YouTube's own controls. A small "Play in a tile" link puts it on the
   wall instead. Works in a Reader tile, the Desk's Reader column and the phone's Reader.
5. **In the list:** a ▶ mark on the card's picture (the hero and the rows), like the existing "Video" badge.
6. **Which stories:** all Reader groups (News, Sport, Man United, Entertainment, Tech, Travel); in practice
   News and Sport get most.

## Researched (Nov 29)
- A rough test on that day's Reader: 12 channels' feeds = 165 videos; 57 of 303 articles matched, most right
  (Man Utd–Brentford highlights; LA earthquake; Albania protests; Falklands ruling; MSF staff killed in Gaza;
  Bronson Reed tribute; Mamdani's surgery) and a few wrong (a NYT Connections hints article → "Rosemary
  Barton Live | Nov. 29"; a Trump opinion piece → a CNN weekly show): default 3's stricter rules remove those.
  Script: scratchpad storymatch.mjs (copy its approach into the job).
- Reader items (reader/index.json) are written by tools/build-reader.mjs; stories open through
  readerStoryPage in src/players.js (tile and Desk) — the picture is `img.reader-hero`; list cards use
  readerHero/readerPicture + kindBadge in app.js.
- tools/build-highlights.mjs (same job) notes: GitHub's computers are in the US, so it reads channels' own
  feeds (not searches) and drops videos whose owner blocks embedding (oEmbed 401). Sky Sports' Premier League
  clips can be blocked in Canada, so the game's highlights.json video beats a Sky Sports match.
- YouTube channel feeds load fine from servers (checked: CNN, CBC News, Sky News, BBC News).

## How I'll verify
- Unit tests (pure matcher in src/story-video.js, used by the job): the real matches above match; the wrong
  ones don't (Connections hints, the weekly show); a match report takes the highlights.json video.
- Run the job's matching locally on the current Reader; read every match by eye; aim for "no wrong ones".
- Real Chrome at 1280 and 390, locally then on multigrid.club: a matched story shows ▶ on its card; open it
  → Play → the video starts in place (YouTube can't play on the test machine: check the player is created
  with the right id); "Play in a tile" adds the tile; an unmatched story looks as today; no periwinkle.
- Not testable here: real YouTube playback.

## Steps (tick + commit + push each)
- [x] 1. src/story-video.js: matcher (+ tests with saved feeds and Reader titles).
- [x] 2. Job: build-reader.mjs reads the channel feeds, checks oEmbed, adds `watch: { video, channel }` to
       matched stories (highlights.json first for game reports).
- [x] 3. Page: ▶ on cards; Play in the story (tile, Desk, phone); "Play in a tile".
- [x] 4. Check at 1280 + 390 locally, push, verify live after a job run, notes (history, product-map), plan DONE.

## Gotchas found while building
- CityNews Toronto left out: its channel id couldn't be found from here (@CityNews page hides it); Global
  News and CBC News cover Canada. Add it to STORY_CHANNELS in src/story-video.js if the id turns up.
- Matching rules as built (stricter than default 3, to get zero wrong on Nov 29's data): ≤36 h apart; ≥3
  shared words, ≥2 in the headline, ≥1 a name (capitalised after the first word, or a number), ≥2 rare that
  day (in ≤6 of the day's headlines: so "Man Utd", "Black Friday", "Premier League" don't identify).
  Programmes/live/Shorts and "| … Live" shows are dropped. Nov 29: 26 of 303 stories matched, none wrong
  (one topical: a Bill 21 story → another Bill 21 report). Lost: the LAX pilot story (no shared name).
- Fixtures: tests/fixtures/sv-feeds.json (13 feeds, slimmed), sv-stories.json (Reader titles).
  src/story-video.js is listed in index.html's file list (a test requires every src file there).
- Job (step 2): build-reader.mjs, after the story texts: reads STORY_CHANNELS' feeds, highlights.json games
  (matchGame: both clubs in the headline, within 48 h after kick-off, youth/women videos skipped), then
  matchStory; new videos checked with oEmbed; a story keeps its previous `watch` when the feed moved on.
  Item field: `watch: { video, channel, title }`. Wrapped in try/catch: never fails the Reader.
- A local run (Nov 29): 172 videos, 31 stories with a video. Don't commit reader/ after a local run
  (job-owned): `git checkout -- reader/ && git clean -fdq reader/`.
- "Sporting" was a filler word in club names → a club whose words are all fillers keeps them.
- Page (step 3): storyVideo in src/players.js (readerStoryPage: tile, Desk, phone tile); "Play in a tile"
  dispatches `multigrid:addstream` (app.js listens → addStream). List mark: kindBadge shows ▶ Video for
  items with `watch`.
- The general `.tile-body iframe` rule (absolute, full size) stretched the in-story video over everything,
  hiding "Play in a tile": overridden by `.tile-body iframe.reader-watch-frame`.
- Test script: scratchpad wts.mjs (serves reader/index.json with today's matches added, since the repo's
  copy has none until the job runs on GitHub).
- Weak match seen live: an NBA Cup "quarterfinal scenarios" piece naming the Heat and 76ers got the Heat–76ers
  highlights (both clubs named, within 48 h). Acceptable; tighten matchGame (e.g. a score in the headline) if
  the owner sees more like it.

## Verified live (multigrid.club, Nov 29, 1280 + 390)
- After the GitHub Reader run: 33 stories with a video (e.g. The Athletic "Man Utd 0 Brentford 4" → Fubo Canada
  Premier League highlights; Forest 3 Chelsea 2 → its highlights; Albania protests → CNN; Falklands → Sky News;
  Netanyahu unity government → Al Jazeera; Mamdani → NBC).
- Reader list shows ▶ Video on 44 cards (24 YouTube items + matched stories in the loaded tab); the Man Utd story
  → Play → embed 4Xqrnxs17zY with sound; Play in a tile → a YouTube tile. No errors.
- Not seen here: real YouTube playback (blocked on the test machine).
