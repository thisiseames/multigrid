# Follow a story — plan (waiting for the owner's go)

Any agent can pick this up: do the steps in order, tick each box, commit + push after each step
(push loop: notes/history.md; rules: notes/owner-rules.md, AGENTS.md). Owner's devices: MacBook (Chrome) + iPhone (Chrome).

## What it is
Owner picked it (Dec 1): **Follow** on a Reader story makes it a running thread; new Reader articles on the same
story join it; a **Following** tab shows each thread with "3 new".

## Running cost: $0 a month (the Reader's own articles, reader/index.json, updated by the Reader job every 25 min)

## Researched (Dec 1)
- reader/index.json: { updated, items: [{ id, title, source, group, time, link, image, summary, … }] } (~360 items,
  the last few days). Reader tabs: All, News, Sport, Man United, Entertainment, Tech, Travel, Podcasts & Video;
  unread counts and read state already exist.
- Sync (src/sync.js) merges per item, newest wins — followed threads can sync the same way.

## My defaults (each: change it?)
1. **Follow:** a **Follow** button in the story view (laptop Reader panel / Reader tile, phone). Following = the
   story's key words: the names of people, places, teams and organisations in its headline (and summary), e.g.
   "Raptors · Scottie Barnes · trade".
2. **Joining a thread:** a new article joins when its headline/summary shares at least 2 of the key words (or 1 rare
   name like "Scottie Barnes"), from any Reader tab. Articles from before you followed that match go in too.
3. **Following tab:** first in the Reader tabs when you follow anything. Each thread: its name (the first story's
   headline, shortened), "3 new" in white, the newest article's time; tap → the thread's articles newest first,
   unread ones bright. **Unfollow** in the thread.
4. **Closing:** a thread with nothing new for 14 days closes on its own (gone from the tab).
5. **Sync:** followed threads and what you've read sync between the laptop and phone.
6. **Edit the words:** in a thread, the key words show as chips; × removes one, if a thread catches wrong stories.

## How I'll verify
- Unit tests: key words from headlines, matching (2 shared / rare names), the 14-day close, sync merge.
- Real Chrome at 1280 and 390 locally and on multigrid.club with the live reader index: follow a current story →
  its earlier matching articles appear, "N new" counts, read clears them, unfollow, chip removal, sync between two
  browsers.

## Steps (tick + commit + push each)
- [ ] 1. src/follow-story.js: key words, matching, threads (new counts, closing) + tests.
- [ ] 2. Reader: Follow button, Following tab, thread view, Unfollow, chips; sync.
- [ ] 3. Check at 1280 + 390 locally, push, verify live, notes (history, product-map), plan DONE.

## Gotchas found while building
