# Show hub: character bios — DONE (Dec 1; live)

Any agent can pick this up: do the steps in order, tick each box, commit + push after each step
(push loop: notes/history.md; rules: notes/owner-rules.md, AGENTS.md). Owner's devices: MacBook (Chrome) + iPhone (Chrome).

## What it is
Owner (Dec 1): "Characters you've met should have bios." Tap a character in the hub's Characters tab → their story
so far, never past what you've watched.

## Running cost: $0 a month (the show's Fandom wiki API — already used by the hub)

## Researched (Dec 1)
- walkingdead.fandom.com character pages are split by season: "Daryl Dixon (TV Universe)" has == Overview ==,
  == Pre-Apocalypse == (backstory), == Post-Apocalypse == → === TV Series === → ==== Season 1 … Season 11 ====, then
  spin-off sections (Fear, Daryl Dixon, The Ones Who Live…), Killed Victims, Relationships, Trivia.
- The pages are big (Daryl's is ~600 KB), but the wiki API can return one section at a time (the section list first,
  then only the sections needed).
- Overview, Killed Victims, Relationships, the infobox (status: alive/deceased) and spin-off sections cover the whole
  story — spoilers.

## My defaults (each: change it?)
1. **Where:** tap a character → a panel opens over the Characters tab (phone: a sheet): big photo, name, "Played by
   Norman Reedus", the episodes you've seen them in, and the bio.
2. **The bio:** **Before the outbreak** (the Pre-Apocalypse section, first paragraph) and **Season by season** — one
   short paragraph (the first 2–3 sentences) for each season you've **finished** in which they appear.
3. **Your current season is left out** until you finish it (its section covers the whole season), with a line
   "Season 8 · added when you finish the season". At S8 E10 that means Seasons 1–7 for Daryl.
4. **Never shown:** the Overview, status (alive/deceased), killed victims, relationships and anything from spin-offs —
   unless Show everything is on, which shows the Overview too.
5. **Loading:** looked up when you tap (two small asks to the wiki), kept on this device for a week.
6. **Any show:** works where the show's wiki has season sections on character pages; otherwise the panel shows only
   the photo, actor and episodes.

## How I'll verify
- Unit tests: picking sections (Pre-Apocalypse + finished seasons only; current season, Overview, spin-offs, victims
  left out), wiki text → plain paragraphs.
- Real Chrome at 1280 and 390, locally and on multigrid.club, TWD at S8 E10: Daryl, Rick, Carl, Negan, Morgan bios
  show Seasons up to 7 only; nothing from S8+ or spin-offs; the panel closes and reopens; a show without season
  sections shows the plain panel.

## Steps (tick + commit + push each)
- [x] 1. src/show-hub.js: section picking + wiki text to paragraphs + tests.
- [x] 2. The character panel (laptop + phone), wiki asks, cache.
- [x] 3. Check at 1280 + 390 locally, push, verify live, notes (history, product-map), plan DONE.

## Gotchas found while building
- show-hub.js plainWiki (templates/refs/files with nested links/tables out), firstSentences, bioPlan (backstory +
  main-show "Season N" sections under "TV Series" up to your season; overview only with Show everything),
  seasonParts (per-episode parts), buildBio (your season only up to the episodes before yours). Tests in
  show-hub.test.mjs. app.js hubBioFor (section list + rvsection asks, cache multigrid.hubbio.v1), hubBioPanel (right
  panel on the laptop, full sheet on the phone; newest season first and open; "Before it all" last).
- Change from the plan: the season you're on is included up to the last episode you watched (the wiki writes it
  episode by episode), instead of being left out. charactersUpTo no longer counts the episode you're on.
- Checked at S8 E10 (1280 + 390, local + live): Daryl S1–S7 + S8 up to Honor; Negan S6–S8 up to Honor; Morgan; no
  Season 9+, Fear, Whisperers/Commonwealth. Test: scratchpad biotest.mjs.
