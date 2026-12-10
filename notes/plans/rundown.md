# The Rundown — plan (DONE, shipped Dec 10)

Today's biggest news stories, each with every take your own shows posted on it. Owner picked it Dec 10 ("Finally some good ideas. Plan for both"); planned together with Stream Rewind (notes/plans/stream-rewind.md).

## Cost and defaults
- **Running cost: $0 a month.** No key, no account, no new service. It reads what MULTIGRID already reads: your YouTube channels' uploads (the same reads as Home's "Latest from your YouTube", through r.jina.ai), the Reader, Watch the story's official clips and Apple's free podcast search.
- I decided these defaults (change any):
  1. **Where it lives: a Rundown tab, first in the Reader** (Rundown · Following · All · News …), laptop and phone. It's news, so it goes where the news is. No Home row and nothing on Today.
  2. **Which shows count: every YouTube channel in your favourites except Music**, plus Hasan's YouTube. That's TYT, Majority Report, Zeteo, Pod Save America, The Daily Show, MS NOW, Jon Stewart, Kimmel, Tim Dillon, Marc Lamont Hill and the rest. Football channels count too, so a United story gets Stretford Paddock's and Howson's takes.
  3. **A story makes the Rundown** when at least 2 of your shows covered it in the last 36 hours, or 1 of your shows and a Reader story did.
  4. **Up to 8 stories**, ranked by how many of your shows covered them.
  5. **Takes play in a tile, one at a time, when you tap them.** Nothing plays by itself. That's the difference from The Briefing, which you passed.

## Researched (Dec 10)
- **Real clusters from last night's uploads.** I read your channels' feeds directly:
  - AOC's Senate bid was covered by Pod Save America ("Jon and Tommy React to AOC's Plan to Run for the U.S. Senate"), The Daily Show ("…reaction to AOC's Senate bid…") and Hasan ("AOC Isn't Running For President").
  - Interest rates / Natalie Harp was covered by TYT, MS NOW ("Is Natalie Harp the President…") and The Daily Show ("…Rising Interest Rates…").
  - The ballroom story was covered by The Daily Show and MS NOW.
  - Kash Patel in Moscow was covered by MS NOW (twice).
- **Existing pieces it reuses:**
  - Upload reads: `checkFavUploads`/`youtubeFavChannels` in app.js (6 videos per channel, refreshed every 3 hours).
  - Headline matching: `storyWords`, `nameWords`, `wordCounts`, `RARE` in src/story-video.js. This is Watch the story's rule (shared names, words that are rare that day).
  - Podcast search: `searchEpisodes` in src/podcasts.js.
  - Reader index items, Watch the story's `video` on each item, and Follow a story's threads.
- **Industry:** nobody does this. Netflix, YouTube TV and Prime all organise by title or channel, never by story across sources.

## The experience
**First frame.** Open the Reader. The Rundown tab is selected, with the date ("Thu, Dec 10 · 6 stories") and a list of story cards. Each card shows:
- A picture: the newest take's thumbnail.
- A headline: the Reader's when there is one, otherwise the shared names ("AOC · Senate").
- A source line: "Pod Save America, The Daily Show, Hasan + 1".
- Progress: "1 of 4 watched".

**Opening a story.** Tap a card. It opens like a Reader story, with a back arrow:
1. **The story.** The Reader article's summary and **Read** (opens the story as now). The official clip (Watch the story) is shown as the first take, labelled with its channel ("CNN").
2. **Your shows' takes**, newest first. Each row has the thumbnail, the show, the video title, how long it is and when it went up. Tap one and it plays in a tile with sound.
   - Laptop: with Desk on, the Rundown stays open beside the wall. With Desk off, the Reader closes like any story tap.
   - Phone: it plays in the stream.
   - A watched take gets a tick. A part-watched take shows "4 min in" and resumes from there.
3. **On the podcasts.** Up to 3 episodes from Apple's episode search for the story's names, published after the story broke, played in the podcast dock. Hidden when there are none.
4. **On the stream.** Only once Stream Rewind is built: Hasan's moments on this story from yesterday's broadcast ("2:14:05 · Hasan on AOC's Senate run"); tap plays the broadcast from that second.
5. **Follow this story** (the existing pill), so it carries on in the Following tab after today.

**Landing.** You're back on the Rundown list with that story's progress updated.

**Controls.** None beyond tapping. There's no settings screen.

## Exceptions
- **Fewer than 2 stories qualify** (a quiet morning before uploads): the tab shows the stories it has. With none, it says "Your shows haven't posted on the same story yet today" and lists the 5 newest takes from your shows.
- **A channel's read fails:** that show is missing for this round. The Rundown never shows an error.
- **Shorts, live streams and premieres are left out.** Full episodes (over 40 minutes, like "SDS Friday Club") are left out unless their title names the story.
- **X posts are not included.** X can't be read reliably for free.

## What stays unchanged
- The Reader's other tabs, Follow a story, Watch the story, Home's "Latest from your YouTube", the Today panel and the wall.

## Build
- New `src/rundown.js` (pure, tested):
  - `storyClusters(readerItems, takes, now)` groups takes and Reader stories that share a rare name, using story-video.js's words.
  - `rundownStories()` ranks them, applies the qualify rule and caps at 8.
  - `storyTitle()` picks the headline or the shared names.
- `checkFavUploads` keeps up to 15 uploads per channel (with the date) instead of 6, so 36 hours are covered.
- app.js: a `Rundown` Reader tab and its count (new stories), `fillRundown`, `rundownStory`, and playing a take through the existing YouTube tile path.
- Tests: the clustering on last night's real titles (the AOC, interest-rate and ballroom groups above, and no false merge between two different "Trump" stories), the qualify rule, the title choice, and leaving out Shorts and long episodes.

## Verification
- Unit tests, then local, then live at 1280 and 390:
  - The tab opens on today's stories built from real uploads, the clusters make sense and nothing is merged by mistake.
  - A take plays in a tile, and its tick and progress appear.
  - The podcasts row works.
  - Reader's other tabs are unchanged.
  - No horizontal overflow on the phone.
- This machine's browser needs the request pass-through for r.jina.ai and Apple, as before.
