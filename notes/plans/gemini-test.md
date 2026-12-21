# Gemini Neon side-by-side test (setup plan)

Status: WAITING FOR GO (Dec 21). Nothing pushed to a `gemini-test` branch yet.

## 1. Running cost
- **Gemini side:** Gemini 4 Neon needs a paid Google plan. Cheapest: **Google AI Pro, $19.99/month** (Neon is Antigravity's default model there). Free, Google AI Plus and the normal Pro trial do not include Neon. At the limit, Antigravity stops Neon turns until the quota resets, or you buy Google AI credits. Formula: $19.99 × months kept. Cancel after the test to stay at one month.
- Pay-as-you-go API instead: $3 per million input tokens, $15 per million output (thinking counts as output). One task like this is roughly 1–3 million tokens in, 0.1–0.3 million out, so about **$5–15**, but the API's free tier has no Neon and it needs a billing account. I recommend the Pro plan route; it's a flat number.
- **MULTIGRID side:** $0. Nothing deploys; GitHub branches are free; no new jobs, keys or services.

## 2. My defaults (change any)
- I decided the test task is **Clean file names on tiles** (from notes/todo.md, the "clean file names" half of the Modern top bar item). Change it?
- I decided Gemini works in **Google Antigravity on the Mac**, in a fresh clone at `~/multigrid-gemini`, on branch `gemini-test`. Change it?
- I decided Gemini follows the same workflow as Claude: write a plan in notes/plans/, stop for your "Go", build, test, report. Change it?
- I decided nothing gets merged or deployed. You compare its branch to what Claude would do, then decide.
- I decided Claude does **not** do this task during the test, so there's no answer for Gemini to copy.

## 3. Researched
- Neon access and prices: [enjoy.dev comparison, checked Dec 2](https://enjoy.dev/blog/cheapest-gemini-4-neon/), [Neon in Antigravity](https://thepracticalbot.com/gemini-4-neon-in-antigravity/).
- Antigravity install, sign-in, Add Folder, model picker: [Google codelab](https://codelabs.developers.google.com/getting-started-google-antigravity).
- The task is real: `parseLocal` in src/sources.js labels a file tile with its raw file name (e.g. `Silo.S03E08.1080p.WEB.h264-GRP.mkv`), and `labelOf` in src/app.js shows that label. src/library.js already has `parseLibraryFile`, `cleanShowName`, `parseMovieFile` that Gemini can reuse.
- The live site deploys from `main`, so a branch can't be checked on multigrid.club. Gemini tests on the local server (`node tests/serve.mjs`, port 5190) in Chrome, with your real video files through Add stream.

## 4. How it will be verified
- `npm test` passes (856 tests today) plus Gemini's new tests.
- Screenshots at 1280 px and 390 px of a real episode file and a real movie file playing, showing the tile label and sound row.
- You open the branch yourself and compare: plan quality, did it stop for Go, diff size, tests, screenshots, rule-following (see the scorecard in the brief).
- Clean-up: delete the `gemini-test` branch and `~/multigrid-gemini` when done. No live data is touched.

## Steps
1. [x] Read rules, passed ideas, todo, plans; pick the task.
2. [ ] Eames confirms the task.
3. [ ] Create `gemini-test` from `main` with `notes/gemini-test.md` (the brief).
4. [ ] Eames runs Gemini with the steps given in the thread.
5. [ ] Eames (or Claude, if asked) scores the branch against the scorecard.
