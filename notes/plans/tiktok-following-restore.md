# TikTok Following: restore the pre-Select-all list — plan — DONE, live Dec 2

Any agent can pick this up after the owner says go. Tick and commit each step; push loop and rules in
notes/history.md / notes/owner-rules.md.

## Why the owner saw the same ~15 accounts
- Following used `tiktokMenuAccounts()`, which added **every built-in feed** (22 in `feeds.json`) even when
  those accounts were not ticked, then all locally selected accounts.
- The built-ins have immediate job lists (10 videos each), so 15–22 built-ins filled the first ~150–220
  cards. The selected accounts were read afterwards, three at a time through the free reader (~20 requests
  a minute), and never surfaced before the built-ins.
- Select all added 610 more local accounts, but the built-ins still came first. The old selection was not
  saved as a separate 190 list; only the 800 local accounts and favorites remained. The old 190 are the
  **first** entries in the local-account order because new names were appended.

## What this changes
1. **Following uses only the accounts you ticked or saved as TikTok favourites.** Built-ins stay in the
   TikTok menu; they join Following only if ticked or saved.
2. **The Following picker gets a restore row:** a count (default 190), **Restore previous**, and **Undo
   last restore**. It keeps the first count local accounts, removes the extras from the TikTok folder, and
   leaves the imported 800-name list in the picker so more can be ticked later.
3. **Full backup before restore:** the current local accounts and all favorites are saved in
   `multigrid.tiktok.restore.v1`; Undo puts both back.
4. **Five newest videos per account** in Following (was up to ten), so 190 accounts cannot bury new names
   under 1,900 cards; the watched cap (1,000) now covers the whole pool.
5. **Cache the account's newest videos** after a successful read, so the next open starts with that
   account instead of re-reading it.

## Running cost: $0
- No new service or key. The reader requests are the same; caching and the smaller selection reduce them.

## Defaults (each: change it?)
- Restore keeps **190** saved accounts by default; the number can be changed in the picker before pressing
  Restore. The old count was approximate, so the owner can set the exact number.
- Only favorites in the **TikTok folder** are removed with the dropped accounts. Favorites in other folders
  and the imported following list stay.
- Built-in feeds remain in the TikTok menu; they do not join Following unless selected.
- Five newest videos per account in Following; the account feed opened directly still reads its normal
  recent list.

## How I'll verify
- Unit: `restoreSelection` keeps the first N and drops the rest; existing Following ordering/growth tests;
  full suite.
- Synthetic browser profile with 800 local accounts, 800 TikTok favourites and an 800-name import:
  the picker shows 190 by default; Restore leaves 190 local + 190 TikTok favourites, 190 checked, and the
  import still 800; Undo returns 800.
- Live check with the real 1440 page if possible; the owner's actual 800 list is on his browser.

## Steps (tick + commit + push each)
- [x] 1. `src/tiktok-following.js`: restoreSelection + tests.
- [x] 2. `src/players.js`: local account snapshot/replace, cache successful reads, five videos per account.
- [x] 3. `src/app.js` + `styles.css`: Following excludes built-in-only accounts; restore row with count,
       backup and Undo; picker remains for adding more.
- [x] 4. Check synthetic 800 → 190 and Undo, full tests, push, verify live, notes; plan DONE.
       Live synthetic 1440 check: 800 local/favorites/imported; picker default 190; restore → 190 local,
       190 TikTok favorites, 190 checked, import still 800; Undo → 800. 730 tests.

## Gotchas found while building
- The old 190 is not a stored snapshot; it is the first 190 in local-account insertion order. The count
  input exists because it is approximate. The backup/Undo covers a wrong count.
- Favorites were added with `unshift`, so the new 610 are at the front and the old 190 at the back. The
  restore removes by account name, not by position in the favorites list.
- `tiktokMenuAccounts()` must skip `!account.local` built-ins, but it still includes built-ins explicitly
  saved as favourites.
- Saving a cached account must not reorder local accounts; `saveAccount` replaces the existing key or
  appends a new one.
- Following is capped at five videos per account; the watched list stays 1,000.

## Verified live (multigrid.club, Dec 2, 1440)
- Synthetic 800 local accounts, 800 TikTok favourites and an 800-name import: the Following picker showed
  **190** by default; **Restore previous** left 190 local accounts, 190 TikTok favourites and 190 checked,
  while the imported list stayed 800. **Undo last restore** returned all 800. 730 tests.
- The owner's real list uses the same control; the count can be adjusted from 190 before restoring.
