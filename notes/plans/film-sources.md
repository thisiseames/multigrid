# Films, every source (Nov 29, 2026)

**What it is:** films get the same three-source switch series already have. A film can be added
from Atlantic, 1Flex or Cinejoy (where available), switched in place and repaired from Fix stream.

## Running cost
$0/month. No new key, account or service. The three sites are already used for series; this only
adds their film links for the same TMDB number.

## Researched
- `1flex.org/play?id=693134&type=movie` answers 200.
- `cinejoy.pk/watch/movie/693134` answers 200.
- Atlantic films already use `atlantic.bz/watch/<tmdb>`.
- `src/series-sources.js` already builds the series links and reads them.
- `src/app.js` already has the series “This series” rows in Fix stream and the source-chipped
  Find a show search. Films only use Atlantic.
- The `src/films.js` parser reads Atlantic film links; it needs to recognise the other two movie
  links for film X-Ray, franchises and “saved title” matching.

## Defaults
- Atlantic stays the first/default source.
- Find a movie gets Atlantic / 1Flex / Cinejoy. Cinejoy is shown only on laptop Chrome with
  MULTIGRID Sound; the phone gets Atlantic / 1Flex.
- A film tile’s Fix stream gets **This movie**: the other available sources, with 1Flex/Cinejoy
  labelled “Laptop Chrome” where relevant.
- Local files and existing film favourites are unchanged.
- A source that does not answer is not offered as a dead button.

## Checklist
- [x] `src/series-sources.js`: `movieLink`, `movieUrl`, `flexMovieUrl`, `cinejoyMovieUrl`; tests.
- [x] `src/app.js`: recognise film links in `titleFavoriteInfo`, film X-Ray, MOVIES overlay,
  `streamCard`, `playTitle`.
- [x] Find a movie: source chips and add from the chosen source.
- [x] Fix stream: This movie row for films, in place and keeping the star.
- [x] Notes/product map/history. Full tests and 1440/390 checks; push, live check.

## Gotchas
- An Atlantic film is `/watch/<tmdb>` (two parts); a series is `/watch/<tmdb>/<season>/<episode>`.
- Cinejoy film is `/watch/movie/<tmdb>`, 1Flex film is `?type=movie`.
- Keep the series source row untouched.


## Status
LIVE Nov 29, 2026 at ee88086. Find a movie offers Atlantic, 1Flex and Cinejoy (Cinejoy only with the laptop extension); a film tile’s Fix stream switches the same TMDB film between sources in place. 670 tests; 1440 and 390 checked locally and live.
