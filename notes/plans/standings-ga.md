# Standings: G+A leaders and a Top 5 leagues G+A table — plan — WAITING FOR GO

Owner: "a third one … the combined GA … for each of the leagues. Then … a different table that is a
GA table of the top 5 leagues put together."

## 1. G+A column in each league

- Every soccer Standings page's **Goals & Assists** panel gets a third list, **G+A**, next to Goals
  and Assists. **All three lists show the top 20** (owner: "Make each list top 20"; was five), with rank, crest, player, club and the total. Each row shows the split
  underneath, e.g. `9 · 5G 4A`.
- Desktop: three columns. Phone: stacked, same as now.

## 2. Top 5 leagues G+A table

- A new **Top 5 G+A** tab at the end of the Standings league tabs (after the soccer leagues).
- It shows one table with the top **20** players across the Premier League, LaLiga, Bundesliga,
  Serie A and Ligue 1, ranked by G+A, with columns: rank, player, club crest, league, G, A and G+A.
  On the phone the columns are G, A and G+A only (no league name), so nothing scrolls sideways.
- Ties: more goals first, then fewer matches.

## Data (checked)

ESPN's free `…/soccer/<league>/statistics` (already used for Goals and Assists) gives the top 50
scorers and top 50 assisters. Every entry carries **both** numbers (e.g. Bruno Fernandes
`M: 13, G: 5: A: 4`), so G+A is exact. Joining both lists by player gives the G+A ranking.

A player missing from both lists has fewer goals than the 50th scorer *and* fewer assists than the
50th assister, so he cannot reach the top. The code checks this and only shows rows it can prove
Checked Dec 10 for top 20: every league's 20th G+A is above its safety line (PL 6 vs 5, LaLiga 8 vs 5,
Bundesliga 6 vs 4, Serie A 6 vs 5, Ligue 1 6 vs 4), so all 20 rows are exact. If a list ever can't
prove 20, it shows fewer rather than a wrong rank.

Same five reads for the combined table (one per league, fetched in parallel and cached 10 minutes).

## Cost

$0. No new service, key, account or job.

## Steps

- [ ] 1. `src/standings.js`: keep both numbers per entry; `gaLeaders(data)` (join, rank, tie
      rule, safety check); `loadTopFiveGA()`; tests.
- [ ] 2. G+A list in the league panel; Top 5 G+A tab and table; CSS.
- [ ] 3. Check 1440 and 390 live with real data, full tests, notes, push; plan DONE.
