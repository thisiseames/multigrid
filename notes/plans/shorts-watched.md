# Watched Shorts go to the back — DONE, live Nov 29

Owner (Nov 29): "Fix shorts" — the go on the pitched idea: SHORTS repeated the same run every time it opened, like
TikTok Following did. Same fix, same rules. Cost $0.

- A Short on screen 3 s (checked every 0.5 s) is watched: shorts.js markShortSeen → multigrid.shortsseen.v1
  ({ id: when }, newest 1,000), event 'multigrid:shortsseen'.
- roundRobinShorts(channels, { seen }) — unwatched first (one channel at a time), then the watched ones; the
  players.js shortsFeedPlayer reads the watched set when it opens, so nothing reshuffles while you watch.
- Sync: `sw:<id>` items (newest 300), listsOf returns shortsSeen, the app merges it as a union.
- Not done (asked, not answered): the same for single TikTok account feeds.
- Checked: watched 4 → the second open started with 4 different Shorts (scratchpad shw.mjs); 672 tests.
