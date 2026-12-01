# The Real Story in X-Ray — plan — DONE, live Dec 1

Any agent can pick this up: do the steps in order, tick each box, commit + push after each step
(push loop: notes/history.md; rules: notes/owner-rules.md, AGENTS.md).

## What it is
Film and series X-Ray already says what the title is about. **The Real Story** adds where it came from
and what really happened:
- **Based on** — the book, play, article, game or earlier film, with its cover/picture, creator, year
  and a short Wikipedia summary.
- **The real story** — the real people or events the title is about, with photos, one-line descriptions
  and short sourced summaries.
- **Key dates** — a short list of dated facts (published, born, died, event date) when at least two
  are known.

The section appears after the story/episode block and before Extras. A novel adaptation says **Based on**,
not “true story.” A wholly made-up film shows nothing. No new tab, page or button.

## Running cost: $0
- Wikidata's public `based on` (P144) and `main subject` (P921) links, then Wikipedia summaries and
  pictures. Both are free with no key and are already used by X-Ray.
- One Wikidata query per title; one Wikipedia summary per source/person/event, at most six; cached seven
  days with the rest of X-Ray. Nothing new to run or pay for.

## My defaults (each: change it?)
1. **Where:** film and series X-Ray only. A live TV listing keeps the current panel; a saved film or show
   gets the section. It sits right after The story (or after This episode/Previously on for a series),
   before Extras.
2. **Section title:** **The Real Story** when real people/events exist; just **Based on** when the only
   link is a source work. No “true story” claim from a novel/game adaptation alone.
3. **What is shown:** up to 3 sources and 3 real subjects, each with a picture, name, Wikidata
   description, and a Wikipedia summary of about two sentences. Real people get their photo; books get
   their cover. Missing pictures are omitted.
4. **Key dates:** only dated facts belonging to those sources/subjects — publication, birth, death or a
   recorded event date. Show 2–5, oldest first. No guessed or “then and now” dates. I am not making a
   fake film-still/historical-photo pair; the real photos are labelled for who or what they are.
5. **Failure:** any missing query, summary, picture or date hides only that piece. If there is no source
   and no real subject, the section is removed, never shown empty.
6. **Order:** sources first, then real people/events, then the dates. Matches X-Ray’s current identity →
   story → context → extras order.

## Researched (Nov 30)
- `src/films.js` already gets a film's Wikidata item (`film.id`), English Wikipedia page, poster, summary
  and cast. `src/trivia.js` already finds a series' Wikipedia page from its IMDb id (`articleQuery` /
  `articleOf`).
- Wikidata stores the source work on **P144 (based on)** and the real subject on **P921 (main subject)**.
  It can return the item label, description, image (P18), English Wikipedia article, publication date
  (P577), author (P50), birth/death (P569/P570) and event date (P585).
- `filmSummary` (app.js) already reads a Wikipedia page summary and picture, cached seven days.
  `wikiImagesUrl`/`parseWikiImages` can fill a missing picture in one request for several pages.
- X-Ray already has background sections that fill in after the panel draws (Trivia, Franchise, Music in
  this film). The Real Story will use the same pattern, so it never delays the hero, scores or story.
- A series from TVmaze carries its IMDb id but not always a Wikidata Q id; the query can start from the
  IMDb id, so no extra lookup is needed.

## How I'll verify
- Unit tests with saved Wikidata answers:
  - *Dune: Part Two* → Based on *Dune* (novel), Frank Herbert, publication year and cover; no real-story
    heading.
  - *Oppenheimer* → Based on *American Prometheus* and real subjects J. Robert Oppenheimer / the
    Manhattan Project; dates include publication, birth and death; no duplicate cards.
  - *The Last of Us* → Based on the game, no invented real people.
  - A wholly fictional film → no section.
  - Missing labels, Q-number-only labels, non-https pictures and empty answers are dropped.
- Real Chrome at 1440 and 390, locally then on multigrid.club:
  - Open each title's X-Ray; the section appears after the story without holding up the rest.
  - Check the phone sheet scrolls to the last card, cards do not overflow, no periwinkle.
  - A title with no data hides the section; a title with only a source says **Based on**, not **The Real
    Story**.
- Run the full test suite.

## Steps (tick + commit + push each)
- [x] 1. `src/real-story.js`: `realStoryQuery` (P144/P921 + labels, descriptions, images, dates,
       authors, Wikipedia pages), `parseRealStory`, `realStoryTimeline`; fixtures and tests.
- [x] 2. `src/app.js`: `realStorySection(item, imdb)` with the background fill, inserted after the
       story/episode block in `xrayFilm` and `xrayShow`; `styles.css` cards, photos and dates.
- [x] 3. Check 1440 + 390, full tests, push, verify live, notes (history, product-map), plan DONE.

## Gotchas found while building
- P144/P921 are sparse and sometimes point to a franchise, edition or broad topic. Show the real label
  and description, skip Q-number-only items, and cap the list; never invent a relationship.
- A film can have both a source book and a real subject (*Oppenheimer*); a novel adaptation has only the
  source. Use the right heading for each case.
- Wikipedia's summary API can rate-limit; use the existing seven-day cache and hide a card rather than
  showing an error.
- Some real people have no free photo; show no picture rather than a placeholder face.
- Do not turn the source's publication date and a person's birth/death into a narrative “timeline” beyond
  those facts. If fewer than two dates survive, hide the dates.
- A series' X-Ray may be on a live TV listing; keep the section off listings so it stays about the show,
  not the channel's current programme.

## Verified live (multigrid.club, Dec 1, 1440 + 390)
- *Dune: Part Two* opens its live film X-Ray and shows **Based on** with the novel, Frank Herbert and the
  1965 date after the rest of the panel finishes loading. The section is hidden immediately when Wikidata
  has no source; the local fixtures cover *Oppenheimer* and *The Last of Us*.
- 719 tests pass. Live at `e9b72ef2`.
