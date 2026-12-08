# The Walking Dead: Quiz — plan — SAMPLE REVIEW

Owner decisions:
- **Where:** a new **Quiz** tab inside The Walking Dead Show hub.
- **Modes:** solo and in-person 1v1 on one device (hot-seat).
- **Match:** 10 questions, four choices, 15 seconds each; 100 points per correct answer plus up to 50 for speed.
- **1v1:** Player 1 answers, handoff screen, Player 2 answers, then reveal both. Highest score wins; sudden death on a tie.
- **Spoiler ceiling:** the **last completed season** from the Show hub, or one completed season. No episode-level filtering. A guest's ceiling is set by lowering it before the match.
- **Content:** hand-written, events in the show only. No filming, cast or production facts.
- **Bank:** 10 questions per completed season. Based on the last Show hub check (S8 E10), the first bank covers Seasons 1–7.
- **Cost:** $0. Local JSON and localStorage; no server, account, key or new service.

## Sample gate

Step 1 is 10 Season 1 questions for owner review. If they match the tone and difficulty, write Seasons 2–7 the same way.

## Build steps

1. Write 10 Season 1 questions; tag season, episode, choices, correct answer and a one-line explanation.
2. Add `src/twd-quiz.js`: safe-season filter, seeded 10-question draw, scoring, winner and sudden death; tests.
3. Add the Quiz tab and setup screen in the Show hub; solo mode.
4. Add in-person 1v1 handoff, reveal and tiebreak.
5. Write Seasons 2–7; audit every question for spoilers.
6. Check 1440 and 390, full tests, notes/product-map/history, ship and live-check.

## Rules

- Never show an episode title or spoilery picture before the answer.
- Do not use questions whose choices reveal events after the ceiling.
- Each season needs at least 10 usable questions so a season-only match can fill 10.
- Sudden death draws from the same safe pool and does not repeat a question already used.
- If no season is completed, the Quiz tab explains that a season must be finished first.
- Solo best score/streak stays on the device.

## Status

WAITING FOR SAMPLE REVIEW.
