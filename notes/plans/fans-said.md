# What fans said (Show hub)

Status: PLAN — waiting for the owner's go (Dec 2)

## What
In the Show hub, every episode you've watched gets **What fans said**: the top comments from the show's Reddit
"Post-Episode Discussion" thread for that episode, with a link to the thread.

- Where: in Overview's "After S8 · E9" row (a card like Behind the scenes and Talking Dead), and in each watched
  episode's ••• menu on the Episodes tab. Tap → a panel with up to 8 top comments (author, score, text), newest
  episode's thread first.
- Spoiler-safe: only the thread for that one episode; comments that mention a later season ("season 9", "S9"), a
  later episode's name, or a character you haven't met yet (the hub already knows both lists) are left out.
- Episodes with no thread found just don't show the card.

## How (owner chose Reddit's official API, Dec 2)
Reddit blocks anonymous reads, so a GitHub job reads it with a key and writes `fans.json` (job-owned, like the others).

1. **Owner (one time):** sign in to Reddit (or make an account) → https://www.reddit.com/prefs/apps → "create
   another app…" → type **script**, name "multigrid", redirect uri `http://localhost` → Create. Copy the
   **client id** (under the app name) and the **secret**.
   - Note: Reddit now reviews new API keys; if that page asks you to submit a request instead, submit it (personal,
     non-commercial, read-only) and wait for approval.
2. **Owner:** add two GitHub repo secrets (Settings → Secrets and variables → Actions): `REDDIT_CLIENT_ID`,
   `REDDIT_SECRET`. I never see them.
3. **Me:** `tools/build-fans.mjs` + `.github/workflows/fans.yml`:
   - app-only OAuth (client credentials), read-only, well under Reddit's free 100 requests/minute;
   - shows from `tools/fans-shows.json` (starts with The Walking Dead → r/thewalkingdead; I add a show when you
     ask), episode names from TVmaze;
   - finds each episode's discussion thread by searching the subreddit (title has the episode name or S08E09 and
     "Discussion"), keeps the top 8 comments, each cut to ~400 characters, plus the thread link;
   - a thread is read once and kept (old threads don't change); new episodes are checked daily.
4. **Me:** the hub reads `fans.json` and shows the card/panel; tests; check live at 1280 and 390 at S8 E10.

## Cost / limits
$0. Needs your Reddit account and the app key (your yes, Dec 2). Only short excerpts are stored, with a link to the
full thread. If Reddit doesn't approve the key, this can't be built (no other free way in).
