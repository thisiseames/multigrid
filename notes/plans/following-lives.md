# Lives in Following — plan — DROPPED Nov 29

Any agent can pick this up: do the steps in order, tick each box, commit + push after each step
(push loop: notes/history.md; rules: notes/owner-rules.md, AGENTS.md). Owner's devices: MacBook (Chrome) + iPhone (Chrome).

## What it is
Owner said yes (Nov 29): when someone you follow on TikTok is live, Following shows their live first, as a **LIVE**
card, and the Following rows in the TikTok and Reels menus show how many are live.

## Running cost: $0 a month (the existing TikTok live check through the MULTIGRID Sound extension)

## My defaults (each: change it?)
1. **LIVE cards first:** the live accounts lead Following, before the newest videos: avatar, name, "LIVE · 1.2K
   watching", the live's title. Most viewers first.
2. **Tap a LIVE card:** the live plays right there in the feed card (the same TikTok live player as the Live menu, with
   its own sound). Swiping on moves to the next card as usual. **Open beside** on the card puts it in its own spot in
   the Vertical Room.
3. **Ended:** a live that ends shows its "ended" state for a moment and the feed moves on to the next card; ended
   lives drop out of the list the next time it's checked.
4. **Menu marks:** "Following · 2 live" with a small red dot on the TikTok menu's and the Reels menu's Following rows.
5. **Who's checked:** your starred (dock) accounts, everyone in your Live folder, and the 15 accounts you watch most
   in Following (from the watched list) — up to 25, checked every 2 minutes while MULTIGRID is open and visible.
6. **Phone:** the live check needs the laptop extension, so the iPhone shows no LIVE cards (as the Live menu skips
   TikTok there today). If you later want the phone to see the laptop's live list through Sync, that's a small add.

## Researched (Nov 29)
- players.js lookupTikTokLive(username) → { live, title, viewers, avatar, … } via the extension (window message);
  hasSoundExtension(). app.js refreshLiveStatuses / liveStatus (Map 'tiktok:<name>'), savedLiveAccounts, the Live menu
  TikTok tab, `tiktoklive:<name>` source and its player (liveTile / Vertical Room).
- players.js tiktokFollowingPlayer + makeTikTokScroller (cards mount a TikTok video player per card); followingOrder.
- tiktok-following.js readSeen (watched counts per account can rank "watch most").

## How I'll verify
- Unit tests: which accounts are checked (starred, Live folder, most-watched, max 25), LIVE cards ordering (viewers),
  ended ones removed.
- Real Chrome at 1280 (a stand-in for the extension's live reply, since TikTok can't play here): LIVE cards lead
  Following with names/viewers; the menu rows show "2 live"; tapping a LIVE card mounts the live player; Open beside
  adds it to the Vertical Room; an ended reply removes it. 390: no LIVE cards, nothing broken.

## Steps (tick + commit + push each)
- [x] 1. Which accounts to check + live list (tiktok-following.js) + tests.
- [ ] 2. Background check every 2 minutes (laptop, extension) → live list; menu marks.
- [ ] 3. LIVE cards in the Following scroller (live player in the card, Open beside, ended → move on).
- [ ] 4. Check at 1280 + 390 locally, push, verify live, notes (history, product-map), plan DONE.

## Gotchas found while building
- Step 1: tiktok-following.js liveCandidates (starred, Live folder, most watched; max 25), liveCardsFrom (live only,
  most viewers first, id `live:<name>`), noteWatched / watchCounts (multigrid.tiktokwatchcount.v1, local), the live
  list (setFollowingLives / followingLives, event 'multigrid:followinglives').
- PAUSED (owner, Nov 29): "there's a difference between accounts that go live and accounts I watch a lot … most of
  the accounts I watch a lot do not go live." Default 5 (most-watched accounts) is wrong. Steps 2–3 were not pushed;
  the unfinished work is kept as a patch in the session scratchpad only. Step 1's helpers are in src/tiktok-following.js
  but unused. Waiting for the owner's choice of which accounts to check.
- DROPPED (owner, Nov 29): the Live menu already checks the Live folder, shows LIVE/viewers and opens lives beside the wall; Following would only repeat it. Step 1's helpers removed from src/tiktok-following.js.
