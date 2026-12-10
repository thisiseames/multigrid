# Stream Rewind — plan (DONE, shipped Dec 10)

Hasan's (twitch.tv/hasanabi) last full broadcast, laid out as its most-clipped moments, playable from any second, with your place saved. Owner picked it Dec 10 ("Finally some good ideas. Plan for both"); planned together with The Rundown (notes/plans/rundown.md).

## Cost and defaults
- **Running cost: $0 a month.** It uses Twitch's public web data (gql.twitch.tv, the same one the channel card's clips already use, no login) and Twitch's normal player. No key, no account.
- I decided these defaults (change any):
  1. **Only Hasan** (owner, Dec 10: "For Twitch, only Hasan"). Other Twitch channels get nothing new: no Last stream, no Rewind button, no Continue watching for their broadcasts.
  2. **Which broadcast: the most recent past broadcast** from the last 3 days. Older ones are reachable with ‹ Previous stream.
  3. **Moments: the 12 most-viewed clips from that broadcast**, placed at their minute in the broadcast and shown in broadcast order. A clip only counts if Twitch says which broadcast and second it came from.
  4. **Where it lives:**
     - **Last stream** in the X-Ray of a Hasan tile (laptop column, phone sheet). The column sits beside the player, never over it.
     - A **Rewind** button on Hasan's row in the Live menu's Twitch tab, when he's offline.
     - His part-watched broadcasts in **Continue watching** (Home and favourites).
  5. **Playing starts at the moment's second** in a normal Twitch tile, muted until you click, like every tile.

## Researched (Dec 10)
- **What the code already has:**
  - src/twitch.js already asks gql.twitch.tv for clips with the public web client id.
  - players.js already builds `Twitch.Player` with seek and getCurrentTime (Twitch broadcasts can already seek ±10 s), so starting at a second and saving the place works with the player that exists.
- **What Twitch's public data offers:**
  - A user's past broadcasts: `videos(type:ARCHIVE)` gives id, title, length and date.
  - Clips with `videoOffsetSeconds` and `video{id}`, which is the second in the broadcast each clip came from.
- **Industry:** YouTube TV markets **Key Plays** (jump to the moments of a game). This is the same idea for an 8-hour stream. Twitch's own site has no moments timeline.
- **NOT yet checked (blocked here):** this machine's network refuses gql.twitch.tv and twitch.tv, so I could not confirm two things:
  - that Hasan's past broadcasts are public (not subscriber-only);
  - that the clip offsets come back.
- **Step 1 of the build is that check.** Allowing those hosts for this cloud environment needs your approval at a prompt. If you say no, I'll do the check in the page through r.jina.ai instead. **If Hasan's broadcasts are subscriber-only, I stop and tell you before building anything.**

## The experience
**First frame (X-Ray on a Hasan tile).** Under the channel card, a **Last stream** section shows:
- The broadcast's title and date ("Tue, Dec 9 · 8 h 12 min").
- A timeline bar with a white mark at each moment.
- The moments as rows: the minute ("2:14:05"), the clip's title ("AOC isn't running for president"), its views ("48K") and a small thumbnail.
- If you've started it, **Continue · 3 h 02 min in**.

**Sequence.**
1. Tap a moment or a mark on the bar. The full broadcast opens at that second.
   - From a live tile, it opens in a new tile; the live tile stays.
   - From the Live menu, it opens where a Twitch channel normally opens.
   - On the phone, it opens in the stream.
2. While the broadcast plays, X-Ray's Last stream marks the moment you're at or past.
3. Your place is saved every 15 seconds. Continue watching shows "Hasan · Tue, Dec 9 · 3 h 02 min in", and tapping it resumes there.
4. **‹ Previous stream** steps back one broadcast (up to 3 days).

**Landing.** The broadcast playing in its tile, with X-Ray still open on Last stream.

**Controls.** Tap only. The bar is not a scrubber; the Twitch player keeps its own.

## Exceptions
- **No broadcast in the last 3 days, or broadcasts are subscriber-only:** the section says that in one line ("No public broadcast in the last 3 days"), with no button.
- **A broadcast without clips:** shows the broadcast with Play from the start, and no moments.
- **Twitch doesn't answer:** the section is hidden, like the clips today.
- **Live right now:** Last stream still shows the previous broadcast. Today's live stream isn't rewound (it has no clips yet).

## What stays unchanged
- Live tiles, the Live menu's live rows, the channel card, Recent clips, Back to live and the Vertical Room.
- Nothing ever covers a Twitch player.

## Build
- `src/twitch.js`:
  - `REWIND_CHANNEL = 'hasanabi'`. `lastBroadcasts(login)` (called only for that login): past broadcasts plus the clips for each, in one GraphQL request.
  - `readMoments(answer)`: pure and tested. Keeps clips whose `video.id` matches, sorts by views, takes the top 12, then orders them by second.
  - `vodInput(id, seconds)` builds `https://www.twitch.tv/videos/<id>?t=2h14m5s`.
- `players.js`: a Twitch broadcast input starts at `t`, and its place is saved under `twitchvod:<id>` (the same `notePlace` as YouTube), so Continue watching and resume work.
- `app.js`:
  - a `lastStreamSection` in `xrayChannel`;
  - the Rewind row button in the Live menu's Twitch tab;
  - the Continue watching card's name and date.
- The Rundown join: a moment whose clip title shares a story's rare names appears under "On the stream" in that story.
- Tests: moments ordering and cap, offset to `?t=` conversion, a subscriber-only answer giving the one-line state, and a place saved and resumed.

## Verification
- Step 1 (public broadcasts and offsets) first.
- Then unit tests, local and live at 1280 and 390:
  - Hasan's last broadcast shows its moments, and another Twitch channel's X-Ray and Live row are unchanged.
  - A tap starts the player at that second (checked against the player's own time).
  - Continue watching appears and resumes.
  - The live tile is untouched, and nothing overlaps a Twitch player.
  - No horizontal overflow on the phone.
