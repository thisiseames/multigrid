# TikTok Following feed — DONE (Nov 29; live)

Any agent can pick this up: do the steps in order, tick each box, commit + push after each step
(push loop: notes/history.md; rules: notes/owner-rules.md, AGENTS.md). Owner's devices: MacBook (Chrome) + iPhone (Chrome).

## What it is
Owner (Nov 29, his own request — so the Nov 23 "Your Feed (X + TikTok merged)" no is lifted for TikTok): a
**feed** in TikTok that mixes all your accounts, newest first, one account at a time — "Cook with Mimi's most
recent video, then 60 Minutes' most recent video, etc." — not all of one account and then the next. It plays in the
same vertical scroller the account feeds already use.

## Running cost: $0 a month
- Nothing new: each account's public TikTok embed (up to 10 recent videos with covers and post times) through
  r.jina.ai, exactly as an account feed reads it today, plus the job's saved video lists for the built-in accounts.

## My defaults (each: change it?)
1. **Name and place:** **Following** — the first row of the TikTok menu, above your favourites dock, with a small
   stack of the newest avatars. Tap → the feed opens in the TikTok tile (same 9:16 scroller: swipe/wheel, Back/Next,
   tap to pause, auto-advance).
2. **Order:** round 1 = every account's newest video, sorted by when it was posted (newest first); round 2 = every
   account's second-newest, same way; and so on. No account shows twice in a row.
3. **Which accounts:** everyone in your TikTok menu (your TikTok folder / imported following + the built-in ones),
   starred (dock) accounts count as a day newer, so they lead among videos from about the same time.
4. **Old videos:** only videos from the last **14 days** go in round 1; an account with nothing newer is left for
   the later rounds, so a quiet account doesn't sit at the top with a month-old clip.
5. **Loading:** the feed starts as soon as the first accounts answer (starred ones first, then the rest, a few at
   a time); later accounts are added further down, never above the video you're on. Kept 10 minutes.
6. **Each card** shows the account's name (tap → that account's own feed or Profile) like profile videos do.
7. **Seen:** nothing hidden for now (a "skip what I've watched" option can come later).
8. Laptop and phone the same (the phone already plays TikTok feeds in its column).

## Researched (Nov 29)
- src/tiktok-profile.js loadTikTokAccount(name) → { user, videos: [{ id, url, title, cover, views, createdAt }] }
  (createdAt from the video id), cached 10 min; readTikTokEmbed.
- src/players.js tiktokFeedPlayer (account feed): makeTikTokScroller({ cards, … }) + base.setCards(cards);
  feeds.json `tiktok[profile].videos` (job) for built-ins; tiktokFeedCards(ids, videos, handle).
- app.js buildTikTokMenu (rows, dock, search), tiktokAccounts().
- src/sources.js: tiktok account / tiktokprofile: inputs — a new `tiktokfeed:following` input for the feed tile.

## How I'll verify
- Unit tests: the round-robin order (newest of each first, sorted by time; no account twice in a row; 14-day rule),
  adding late accounts only after the current card.
- Real Chrome at 1280 and 390, locally and on multigrid.club: Following row at the top; the feed opens; the first
  cards are different accounts with their newest videos in time order; scrolling continues into round 2; card
  account names correct. TikTok can't play on the test machine (stand-in), so checked by the card order and the
  video ids handed to the player; the owner checks playback.

## Steps (tick + commit + push each)
- [x] 1. src/tiktok-following.js: order (rounds, 14-day rule, no repeats), append-only growth + tests.
- [x] 2. `tiktokfeed:following` source + player (scroller fed as accounts arrive).
- [x] 3. Following row at the top of the TikTok menu (laptop + phone).
- [x] 4. Check at 1280 + 390 locally, push, verify live, notes (history, product-map, owner-rules: the lifted no), DONE.

## Gotchas found while building
- Step 1: src/tiktok-following.js followingOrder (rounds; 14-day rule via an offset of 1; starred = +1 day; swap at
  round seams so no account plays twice in a row), growFollowing (append-only), postedAt(id), FOLLOWING_INPUT.
  "Same day" by calendar day depended on the epoch boundary → starred is a +24 h boost instead (transitive sort).
- Steps 2–3: sources.js `tiktokfeed:following` → kind 'tiktok', tiktok: { following: true } (shares the vertical
  tile). players.js tiktokFollowingPlayer: job ids (feeds.json) first for an instant start, then loadTikTokAccount
  for every account with 3 workers; redraw (throttled 1.5 s) = growFollowing(current cards refreshed with new
  covers/titles, followingOrder(all known)); the scroller's fill() names each card's own account. Accounts come from
  the page: tiktok-following.js setFollowingAccounts(tiktokMenuAccounts) — starred (dock order) then A–Z.
  Menu: .tiktok-feed-row under the search box, above the dock (left-aligned via CSS; .reels-add centred it).
  Test: scratchpad tkf.mjs (TikTok player answered with a blank page; strip Next is outside .tiktok-feed-tile).
- Live: the laptop got an empty feed because the account list (feeds.json built-ins) wasn't loaded yet → the player awaits loadFeeds() before followingAccounts(); the menu row says "Newest from your accounts" until the count is known.
- Follow-up (owner, Nov 29: Following cards sometimes have no caption): cards started from feeds.json's saved ids have
  no captions; ESPN's saved ids weren't on its page at all (0 of 10), failed page reads left saved-only cards, and
  placed cards were never replaced. Now: players.js fillCaptions (every 1.5 s, the card you're on + next two) →
  tiktok-profile.js loadTikTokVideoCaption (the video's own page through the reader, cached; TikTok's oEmbed via the
  reader has no title); failed accounts get one more read (force); saved ids an account's page doesn't list are
  `stale` and dropped once they're further than the next card (the playing card and the next are never touched);
  the scroller exposes position(). Checked: Next ×11 moves 1→12 one by one, 251→244 cards, every caption filled
  except @axrockyy's, which has none on TikTok either. Owner also: removed "Newest from your N accounts"; a line
  and room between Following and the favourites dock.
- Follow-up (owner, Nov 29: "every time I click Following it starts with that same video"; the sound row flipping
  to "No sound control"): watched videos now go to the back — a card on screen 3 s (checked every 0.5 s) is marked
  watched (tiktok-following.js markSeen, multigrid.tiktokseen.v1, newest 1,000); followingOrder(…, { seen }) puts
  everything unseen first (same rules), then the watched ones; the seen set is read when the feed opens so nothing
  reshuffles while watching. Synced as `tw:<id>` items (newest 300), merged as a union. The scroller now always
  reports canMute (and canVolume with MULTIGRID Sound), so the sound row stays put between cards. Checked: 6
  watched → the second open started with 4 different videos; sound row never showed "No sound control".
