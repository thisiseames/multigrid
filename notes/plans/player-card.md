# Player card (Nov 29, 2026)

**What it is:** tap any player in a line-up or the Team desk and a black player sheet opens.
It shows the player behind the shirt: photo, position, this match's rating and stats, their
season, recent Premier League form and contract; United players get the full card, opponents
get the match card. No new tab and no new paid service.

## 1. Running cost
$0/month. No new key, account or paid service.
- The app already loads `team.json` for the Team desk and the match's ESPN/SofaScore/FotMob
  data for the Matchday. The player card reads those, not a new feed.
- The existing Reader job (`tools/build-team.mjs`) adds one FPL `element-summary` read per
  United player, about 30 reads an hour, for the last five league games. FPL is free; the job
  and GitHub Actions already run. No new workflow.
- A failed form read keeps the previous form or hides the strip; no error banner and no retry
  storm.
- No browser-side FPL request (the FPL API has no CORS header).

## 2. My defaults (each: change it?)
1. **Where:** a new black player sheet in the same style as the line-up board and X-Ray, not a
   new tab. It opens over the line-up board or Team desk; close/back returns to what was open.
2. **Who can be tapped:** every starter and substitute on a line-up board, and every Team desk
   squad row and Team news card. Both teams in a line-up.
3. **United players** get the full card: season, form, contract, value, next match and this
   match. **Opponent players** get identity and this match only. Getting last-five form for all
   20 PL clubs would be about 600 FPL reads an hour; not in this build.
4. **Form:** the last five finished Premier League gameweeks from FPL, with opponent, home/away,
   minutes, goals/assists and points. A zero-minute game shows **DNP**. The form strip fills in
   after the next hourly team-job run; until then the card still works without it.
5. **This match:** the rating and the stats SofaScore already sends in the line-up payload
   (minutes, goals, assists, shots, passes, duels; only the fields present). FotMob is the
   fallback. If only the rating is available, show the rating.
6. **No new video action.** The card is information; it does not add a tile or start playback.
7. **No all-PL form**, no transfer news feed, no new player search. The card is only for a
   player you can already see in a line-up or the United squad.
8. **No new asset:** FPL/ESPN photos, the team crest, and initials when a photo is missing.

## 3. Researched
- `parseLineups` in `src/matches.js` already keeps ESPN rosters with name, short name, shirt,
  position, formation place and subbed on/off. It drops the athlete id and headshot; those can
  be added.
- `team.json` already has the United squad with age, position, contract, Transfermarkt value,
  FPL photo, availability, minutes, goals, assists and points. It has no FPL id, shirt number or
  recent-game history.
- `tools/build-team.mjs` already fetches the FPL bootstrap once an hour in the Reader workflow.
  FPL's `element-summary/<id>` gives finished-game history with opponent team id, home/away,
  minutes, goals, assists, points, bonus and kick-off time. The job can map `teams` ids to
  short names and store the last five finished games.
- SofaScore's Matchday lineups already carry each player's `statistics.rating`; the same payload
  carries the other match stats. `src/sofascore.js` only parses the rating today. FotMob's
  line-up payload is already fetched as the fallback.
- `openDialog` stacks over the line-up dialog; the Team desk is a popover. A player sheet can
  open over either and closing it returns to the screen underneath.
- The Team desk's `loadTeam()` is cached for five minutes; a card opened from a line-up can use
  it without a new service.

## 4. What he sees — first frame, sequence, landing
**From a line-up**
- The line-up board is unchanged. Tapping a player (starter, substitute, either side) opens the
  player sheet over it. The sheet scrolls if needed; the line-up stays behind.
- Top: photo (or initials), name, shirt, position, team crest/name and availability.
- **This match:** rating, minutes, goals, assists, shots, passes and duels where the feed has
  them; starting/sub status. If the player has not come on, the sheet says **Sub** / **Not on
  yet** rather than inventing empty stats.
- **Season** (United): minutes, goals, assists, points; contract and approximate value. Then
  **Last five** with five compact chips: opponent, H/A, minutes, G/A, points; DNP is explicit.
- **Next** (United): the next match, when known.
- Close/back returns to the same line-up, same team tab and scroll position.

**From the Team desk**
- Tapping a squad row or a Team news card opens the same sheet over the desk. There is no
  current match block; season, form, contract, value and next match are shown. Close returns to
  the same Team desk tab.

**Phone**
- The same player sheet over the line-up sheet or Team desk; close/back returns. No new bottom
  tab and no new top-bar button.

## 5. Assets and controls
- No new image file. Use the FPL player photo where known, the ESPN line-up headshot otherwise,
  the team crest, and initials on a dark circle when neither exists.
- One control: tapping a player. The sheet has a close × and a back control; Escape/phone back
  closes it. No switches inside the card.
- The line-up pitch's player tap targets stay the existing shirt circles; the Team desk row is
  the whole row. Both must remain keyboard reachable.

## 6. Exceptions
- Player not in the United squad (opponent or unknown): show the match block and identity only;
  omit season, form, contract, value and next match.
- No SofaScore/FotMob stats: show the rating if present, otherwise only the line-up identity and
  starter/sub state. Never invent a stat.
- No FPL form (job hasn't run, player has no minutes, or the summary failed): hide the Last five
  strip; no error.
- No photo: initials.
- No line-up (pre-match): no player tap.
- Team desk data unavailable: a United line-up card still shows this match; season/form blocks
  hide quietly.
- Player sheet open while the line-up refreshes: the sheet stays on its player; close/reopen for
  fresh data.
- Phone: the sheet scrolls; closing returns to the lineup/Team desk, not the wall.

## 7. What stays unchanged
- The line-up pitch, team tabs, substitutes and formation; the Team desk table, contracts,
  availability, news and loans; the Matchday match centre and its ratings.
- The FPL/Transfermarkt job's existing fields; it only gains the FPL id, shirt and recent form.
- No new tile, no new top-level tab, no new paid service, no new CSP source.
- YouTube, TikTok, Reader, Music and the film/series X-Ray are untouched.

## 8. How I'll verify
- Pure tests:
  - FPL history fixture → last five finished games only, opponent short names, home/away,
    minutes, G/A, points, DNP; future/unfinished game excluded; missing history empty.
  - SofaScore line-up fixture → player map with rating and the stats present; missing stats
    omitted.
  - FotMob fallback fixture → ratings/stats map.
  - Name matching between ESPN line-up names and `team.json`; an opponent name never picks a
    United player.
- Job: run `FORCE_TEAM=1 node tools/build-team.mjs` against a local copy/fixture, inspect
  `team.json` for `recent` and shirt; discard the job-owned output after the test. The live
  Reader job fills the real form on its next run.
- Real Chrome 1440: open a Man Utd Matchday line-up; tap a starter and a substitute; card shows
  this-match rating/stats and the United season/form; tap an opponent; match-only card; close
  returns to the line-up. Open Team desk; tap a squad row; season/form/contract; close returns.
  Check the no-form fallback (before the job) and the populated form (after the job).
- Phone 390: line-up sheet → player sheet, and Team desk row → player sheet; close/back.
- No console/CSP errors; full tests; no new key.

## 9. Build steps
1. `src/team.js`: add FPL id/shirt and `recent` to the squad shape; add a pure `parseFplRecent`
   (last five finished games, opponent names, DNP); tests. `tools/build-team.mjs`: fetch the
   element summaries for United players, preserve previous form on failure, write the new
   fields. No new workflow.
2. `src/matches.js`: keep the ESPN athlete id and headshot and the subbed on/off state in the
   line-up player shape; tests.
3. `src/sofascore.js` and `src/fotmob.js`: parse the per-player match stats already returned
   with the line-up payload; tests.
4. App: add the player sheet (new dialog/sheet, no new module), make lineup players/subs and
   Team desk rows/news cards open it, build the hero/match/season/form/next sections, and add
   CSS that matches the line-up board and phone sheets.
5. Local 1440/390 checks, full tests, job form check; deploy and live-check a real United
   line-up and the Team desk; notes/history.

## 10. Status
LIVE Nov 29, 2026 at 41fe492. A face on either line-up board, a substitute, a Team desk row or
a Team news card opens the player sheet. United players get this match’s rating/stats, season,
contract/value, last five FPL games and the next match; opponents get the match card only. The
hourly team job now keeps FPL ids, shirts and five finished games (failed reads keep last hour’s
form). 647 tests; 1440 and 390 checked locally with the real Brentford match and live with the
Team desk. The popover guard in `src/ui.js` keeps the Team desk under a modal card, and the
Transfermarkt merge now matches `B.Fernandes` to Bruno Fernandes without guessing a shared
surname.
