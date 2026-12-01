# Listen to a Reader story — plan — DONE, live Dec 1

Any agent can pick this up: do the steps in order, tick each box, commit + push after each step
(push loop: notes/history.md; rules: notes/owner-rules.md, AGENTS.md).

## What it is
A **Listen** button inside a Reader story reads the article aloud with the browser's own voice.
- Works in the Reader tile and the Desk Reader panel.
- Reads the decrypted full text when the device is unlocked; reads the summary and says **Summary** when
  only the fallback is available.
- A small player gives Play/Pause, back/forward one sentence, speed and Stop.
- The paragraph being read is highlighted; the exact current sentence is shown in the player.
- Tap a paragraph to start there.

One story at a time. Closing the story, switching stories or hiding the Reader stops the voice.

## Running cost: $0
- The browser's built-in speech synthesis on the device. No service, key, account, upload or AI voice.
- The article text never leaves the browser. Nothing new to run or pay for.

## My defaults (each: change it?)
1. **Where:** a **Listen** pill at the top of the story, above the title. When playing it becomes a small
   sticky player bar. No new tab or section.
2. **What is read:** the story title, then each heading, paragraph, quote and list item in order. Images,
   captions, the source/time line, the Watch-the-story block and the "unlock" notes are skipped.
3. **Summary stories:** read the title and summary; the player says **Summary**, so it never pretends to
   be the full article.
4. **Sentence by sentence:** the voice speaks one sentence at a time, which avoids Chrome cutting off long
   articles. Back/forward moves one sentence. Speed cycles 1×, 1.25×, 1.5× and 2×; changing speed restarts
   the current sentence at the new speed.
5. **Highlighting:** the current paragraph gets a subtle white edge and background. The player shows the
   exact sentence in one line. I am not wrapping every sentence inside the article because that would break
   links, emphasis and list markup; the paragraph highlight plus the sentence line is the reliable version.
6. **Tap to start:** tapping a paragraph starts at its first sentence. Links and buttons inside the article
   keep working and do not start the voice.
7. **One at a time:** starting another story stops the first. Closing the tile, closing the Desk story,
   switching Reader tabs, hiding the panel or leaving the page stops it. No queue, no background audio.
8. **Voice:** the browser's default voice for the page language; no voice picker in the first version. If
   no English voice is available, use the browser default. If speech synthesis is unsupported, hide Listen.
9. **Phone:** Chrome on the iPhone can stop speech when the screen locks or the app goes to the background.
   The button and controls work, but the laptop is the reliable listening device. No promise of background
   playback.

## Researched (Nov 30)
- `src/players.js` `readerStoryPage()` builds one shared article for both the Reader tile (`readerPlayer`)
  and the Desk panel (`openDeskReaderStory` in `src/app.js`). The story text is already decrypted into
  `.reader-body`; a summary-only story uses `.reader-summary`.
- The page is an ordinary DOM tree, so a `SpeechSynthesisUtterance` can read text without fetching anything.
- Chrome can cut off very long utterances; speaking one sentence per utterance is the reliable pattern.
- `speechSynthesis.cancel()` fires end/error events, so a generation token is needed to ignore stale events.
- On the iPhone, speech needs the user's tap to start and may stop when the page is backgrounded. The browser
  cannot keep it alive like the audio dock.
- The Reader panel can be hidden without calling a close function, so the player needs a small watchdog:
  if the story page is detached or has no layout box, stop.

## How I'll verify
- Unit tests for the sentence splitter: abbreviations (Dr., U.S., e.g.), decimals, newlines, empty text and
  a long paragraph. Test that only one controller can be active and that stopping clears its state.
- Real Chrome at 1440 and 390, locally then on multigrid.club:
  - Open a full Reader story, press Listen, hear it start, pause/resume, back/forward one sentence, change
    speed, tap a paragraph to jump, and Stop.
  - Open a summary-only story; the player says Summary.
  - Switch stories, close the Desk story, close the tile and hide the Reader; speech stops each time.
  - Check the sticky player does not cover the article controls, no overflow, no periwinkle.
- The test machine may not produce audible sound; verify `speechSynthesis.speaking`/events and the visible
  controls, and say plainly that the real voice check is on the owner's device.

## Steps (tick + commit + push each)
- [x] 1. `src/reader-speech.js`: pure sentence splitter; `src/reader-listen.js`: block collection, speech
       controller, player DOM and stop/watchdog; tests.
- [x] 2. `src/players.js`: add the control to `readerStoryPage`; `src/app.js`: stop on Desk open/close and
       Reader panel hiding; `styles.css`: Listen pill, sticky player, paragraph highlight, phone sizes.
- [x] 3. Check 1440 + 390, full tests, push, verify live; notes (history, product-map); plan DONE.

## Gotchas found while building
- Do not read the "This device isn't unlocked" or "still being collected" note as if it were the article.
- Keep the summary label visible so a short read is not mistaken for the whole story.
- `getVoices()` can be empty until the browser fires `voiceschanged`; use the default and do not block.
- On pause, `speechSynthesis.paused` can be true after the page is hidden; reset the controls when stopping.
- Starting the next sentence while paused needs `resume()` after `cancel()`, or Chrome can reject the new utterance
  and the player closes itself.
- The pure sentence splitter lives in `reader-speech.js` so Node tests do not import the browser UI module.
- The Desk bar is already sticky; the player must sit below it without covering Back / Open page.
- No queue and no automatic next story.

## Verified live (multigrid.club, Dec 1, 1440 + 390)
- Listen appears at the top of a Reader story in both widths. The browser voice starts, the **Summary** tag
  shows on a locked device, and Pause/Resume, Next, speed and Stop work. Next while paused keeps the player
  open (the `resume()` fix); Stop now sits in the control row, not under the sentence line.
- The sentence line and paragraph highlight follow the voice; the player does not overflow the story.
- 719 tests pass. Live at `e9b72ef2`.
