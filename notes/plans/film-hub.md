# Film hub — plan — DONE, live Dec 10

Owner picked **Film hub** from the Dec 10 brainstorm ("1."). "You know them from…" was not picked.
Parity with the Show hub (notes/plans/show-hub.md, hub-design.md): one page per film, spoiler-safe
until you've watched it. No code until the owner says go.

## 1. Ways in

- **Film hub** button in the film X-Ray hero (same spot as Show hub for series).
- The ••• menu on a film favorite card (built). Top 10 / Ten / Movies this week cards have no ••• menu; they reach it through the film's X-Ray.
- The Home banner for a film in Continue watching (second button, like series).
- Laptop: a full page under the top bar over the wall, which keeps playing. Phone: full screen. × or Esc closes.

## 2. The page

**Top** (same look as the Show hub): blurred poster art, poster, title, year · runtime · director,
IMDb / RT scores, and where you are: "Not started", "42 min in · 1 h 6 min left" or "Watched".
One white button: **Play** / **Continue** / **Watch again**.

**Tabs:** Overview · Cast · Universe (Universe only when the film is part of a franchise).

### Overview, before you've watched it

- **Before you press play**
  - The story set-up: the first paragraph of Wikipedia's plot-free summary.
  - **For a sequel:** "Catch up on <previous film>" — a recap video of the film before it in the
    franchise, plus a "You watched it" mark if it's in your history.
  - The trailer.
- **After you watch** is locked: "Ending explained, podcasts and more unlock when you finish. Show now"
  (a tap reveals it, as Show everything does in the Show hub).

### Overview, after you've watched it (90% or more, or marked watched)

- **After you watch:**
  - **Ending explained**: up to 3 breakdown or ending videos for that film.
  - **Behind the scenes**: the featurettes and interviews film X-Ray already finds.
  - **Podcasts**: up to 3 podcast episodes about the film, playing in the podcast dock.
  - **Music in this film**: the songs, with Play.
- **Did you know?** fact cards (the existing trivia).
- **What's next**: the next film in the franchise (or "Coming Jul 2027" when not out yet), then More like this.

### Cast

One card per actor with photo, actor and character name; a tap opens the existing person page.

### Universe

The franchise in release order (story order where it exists), with posters, which ones you've
watched, and the one you're on marked. Uses the existing franchise data.

## 3. Sources (all free, no key, no account): $0 a month

- **Film details, cast, characters**: Wikidata (already used by film X-Ray).
- **Story set-up and poster**: the Wikipedia summary (already used).
- **Previous / next film and Universe**: the existing TMDB collection reads via r.jina.ai (franchise.js).
- **Recap of the previous film and Ending explained videos**: one YouTube search each through
  r.jina.ai, the same way film-extras does. Picks need the film's name in the title and no other film
  of the franchise named. Ending explained must say "ending" / "explained" / "breakdown".
- **Podcasts**: Apple's podcast episode search (the same one the Show hub uses), dated after release.
- **Watched state**: Continue watching progress on this device and in sync, and the hub's
  "Mark as watched".

## 4. Spoiler rules

- Before you've watched it: no ending videos, no podcasts, no full plot, and no later franchise
  entries' descriptions.
- A recap of the *previous* film is fine (you're about to watch its sequel).
- "Show now" reveals everything for this visit only.

## 5. Steps

- [x] 1. `src/film-hub.js`: watched state, previous/next in franchise, recap and ending-explained picks,
      podcast picks with the release-date rule; tests.
- [x] 2. The page shell (reuse Show hub styles), top area, Play/Continue, tabs; ways in.
- [x] 3. Overview before/after, Cast, Universe; lock and Show now.
- [x] 4. Check on 3 films live at 1280 and 390: a sequel not started (e.g. Dune: Part Two), a
      film you're partway through, a finished standalone film. Full tests, notes, push; plan DONE.

## Status

LIVE Dec 10. Checked at 1280 and 390: Dune: Part Two (not started: set-up, "Catch up on Dune" recap, trailer,
After you watch locked; Universe tab), Oppenheimer (42 min in · 2 h 18 min left, Continue), The Social Network
(marked watched: ending explained, 4 behind the scenes, 3 podcasts, 9 songs, Did you know?, What's next = The Social
Reckoning 2026, More like this). Also fixed: Wikidata durations in seconds (Oppenheimer showed "180 hr 9 min", in
X-Ray too) and one retry when Wikidata answers 429. 753 tests.
