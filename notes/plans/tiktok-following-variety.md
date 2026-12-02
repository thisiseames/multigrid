# TikTok Following: show the whole selection, not the first 15 — plan — WAITING FOR GO

Any agent can pick this up after the owner says go. Tick/commit each step; push loop and rules in
notes/history.md / notes/owner-rules.md.

## The remaining problem
The 224-account selection is stored correctly. Following still shows only the first ~15 because:
- each account contributes up to **five** videos, so the first 15 accounts fill ~75 cards before a new
  account is reached;
- the player reads **all** accounts on every open, three at a time through the free reader (~20/minute),
  so 224 accounts take ~11 minutes;
- cached accounts are read again in the same A–Z order, so the same first accounts stay at the top.

## What changes
1. **One newest video per account in the first pass.** The first 15 loaded accounts produce 15 cards, not
   75; a new account appears as soon as it answers. Later videos of an account wait until every selected
   account has its first video.
2. **Rotate a batch of uncached accounts each open.** Read about **30** accounts that have no cached
   videos, starting after a saved cursor; skip accounts already cached for this open. Next open continues
   with the next 30. After ~8 opens all 224 have a cached first video; the feed stays varied meanwhile.
3. **Cache successful reads** (already done) so the next open starts with those accounts instead of
   re-reading them. A cached account is not read again in the same visit.
4. **New accounts first.** An account added later gets an added time; it is read before older uncached
   accounts, so it can appear on the next open.
5. **Built-ins stay excluded** unless ticked/saved (already fixed).
6. **Seen** works across the whole 224-account first pass (224 videos, under the 1,000 cap); watched videos
   go to the back as now.
7. **Later rounds:** after every selected account has its first video, the second, third… newest may
   append below. No account gets its second video before the first pass.

## Cost
$0. No new service or key; the batch/caching reduces reader requests.

## Researched
- `followingOrder` already builds rounds; add a `maxRounds` option so the player can ask for only round 1.
- `tiktokFollowingPlayer` already caches successful reads into local accounts and loads local videos from
  `feeds.json`; it needs a batch/cursor instead of `readAll(accounts, 3)`.
- `addTikTokAccounts` can stamp new local entries with `at: Date.now()`; old entries with `at: 0` are the
  restored pool.
- The reader allows about 20 requests/minute; 30 accounts (~90 s) is a manageable batch.

## How I’ll verify
- Unit: `nextFollowingBatch` picks the next 30 uncached accounts, wraps the cursor, prioritises newly
  added accounts, and never returns cached handles.
- Synthetic 224 accounts with 15 cached: first feed shows one card per account, new accounts append;
  the next open reads a different batch; no built-in-only account appears; watched cards move back.
- Chrome at 1440 and 390; live check with the restored 224-account profile if possible.

## Steps (tick + commit + push each)
- [ ] 1. `src/tiktok-following.js`: `maxRounds` option and `nextFollowingBatch` + tests.
- [ ] 2. `src/players.js`: first pass one per account, rotating 30-account batch, skip cached, later rounds
       after all firsts; `addTikTokAccounts` stamps new accounts.
- [ ] 3. Check synthetic 224, full tests, push, live check, notes; plan DONE.

## Gotchas
- Do not reorder cards above the one being watched; new accounts append below.
- Do not remove the five-video cache; use only the first card until the first pass is complete.
- A batch of 30 plus 3 workers still starts showing cards after the first answer; do not wait for the batch.
- `at: 0` means an old restored account; a new account gets a timestamp for priority.
- The import list stays 800; only the checked 224 are in the feed.
