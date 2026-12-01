# Show hub extras: Talking Dead, Did you know?, behind the scenes everywhere — DONE (Dec 1; live)

Any agent can pick this up: do the steps in order, tick each box, commit + push after each step
(push loop: notes/history.md; rules: notes/owner-rules.md, AGENTS.md). Owner's devices: MacBook (Chrome) + iPhone (Chrome).

## What it is
Owner (Dec 1), on the Show hub (notes/plans/show-hub.md): "Atlantic has Talking Dead (atlantic.bz/title/tv/42021),
how can we add that to the hub · Did you know episode trivia can be added · Behind the scenes can be added · Recaps
are good but should be optional, not a 'before you press play'."

## Running cost: $0 a month (TVmaze, the show's Fandom wiki, YouTube search through r.jina.ai — all already used)

## Researched (Dec 1)
- TVmaze Talking Dead (id 272, 228 episodes): each episode is named after the TWD episode it discusses and aired the
  same night — Talking Dead 3×7 "Dead Weight" 2013-11-24 = TWD S4 E7 "Dead Weight" 2013-11-24. So TWD episode →
  Talking Dead episode by airdate (+ name check). Atlantic plays it at /watch/42021/<season>/<episode> using TMDB's
  numbering, which can differ from TVmaze's: the TMDB season page (episode names + air dates) gives Atlantic's
  numbers.
- The wiki's episode pages have a ==Trivia== list ("The title refers to Pete's corpse…", "First appearance of …",
  "Last appearance of …" — the last kind reveals a death, so it's spoiler).
- AMC's "Inside Episode 406" / "Making of Episode 407" videos: one YouTube search per episode (already used for the
  episode you just watched).

## My defaults (each: change it?)
1. **Talking Dead:** in After you watch, a card "Talking Dead · Dead Weight" with **Watch** — plays it on Atlantic
   (a tile on the laptop, as Continue does on the phone). Also a small "Talking Dead" mark on each watched episode in
   the Episodes list. Only for episodes you've watched; Talking Dead started in TWD Season 2, so S1 has none. Note:
   Talking Dead usually ends with a sneak peek of the next episode — fine for the next one, never further.
   Any show with an after-show on TVmaze + Atlantic could get the same (Talking Dead first; also "Fear" episodes).
2. **Did you know?:** in After you watch, 3–5 facts from that episode's wiki Trivia. Left out: "last appearance",
   "final", "death", "dies", anything naming a later season/episode, and "first appearance" lines for characters you
   haven't met. Each line plain text, wiki links removed.
3. **Behind the scenes everywhere:** every watched episode in the Episodes list gets a small ▶ "Behind the scenes"
   (looked up when you tap it, not for all at once); hidden if that episode has none.
4. **Recap:** stays as built (owner, Dec 1: "leave the recap section as originally designed, if I don't like it we
   can change later") — the Before you press play card (written summary; the season recap video only when tapped).

## How I'll verify
- Unit tests: TWD episode → Talking Dead episode (airdate + name), Atlantic numbering from a TMDB season page; trivia
  lines kept/dropped (spoiler words, later seasons, unmet characters).
- Real Chrome at 1280 and 390, locally and on multigrid.club: TWD at S4 E7 → Talking Dead "Live Bait" card plays
  /watch/42021/… for the right episode; Did you know? shows S4 E6 facts with no "last appearance"; ▶ Behind the
  scenes on S4 E1 plays "Inside Episode 401"; nothing about S4 E8+ anywhere.

## Steps (tick + commit + push each)
- [x] 1. src/show-hub.js: Talking Dead matching + Atlantic numbering, trivia filtering + tests.
- [x] 2. Hub: Talking Dead card + marks, Did you know?, Behind the scenes per episode.
- [x] 3. Check at 1280 + 390 locally, push, verify live, notes (history, product-map), plan DONE.

## Gotchas found while building
- show-hub.js AFTER_SHOWS (TWD / Fear → Talking Dead: TVmaze 272, TMDB 42021), afterShowEpisode (same airdate, name
  first), parseTmdbSeason (data-episode-number + "<span class=date>"), atlanticAfterEpisode, episodeTrivia. Tests in
  tests/show-hub.test.mjs. app.js hubAfterShowLink (cached per episode), hubTrivia (the episode page; "met" = the
  characters-you've-met ask), hubInside (per episode, on tap). Checked at S4 E7: Talking Dead "Live Bait" →
  /watch/42021/3/6; S4 E1 Behind the scenes → "Inside Episode 401". Test: scratchpad hubtest2.mjs.
