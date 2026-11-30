# Music artist photos — plan — WAITING FOR GO

Any agent can pick this up after the owner says go. Steps are ticked and committed as they land
(push loop: notes/history.md; rules: notes/owner-rules.md, AGENTS.md).

## What it is
Artists added with **Find new artists** have no saved portrait, so their Music cards fall back to a YouTube
video still. This gives each of those artists their real Deezer portrait instead:
- Music menu → Artists row and artist page.
- MUSIC folder artist cards and the Add stream artist shelf.
- The current video still stays while the portrait loads, and remains if Deezer has no picture.
- **+ Add** saves the portrait with the artist's channel, so the next add is immediate.
- Artists that already have a saved picture (the Music pack, for example) keep it. Album covers do not change.

No new screen, control, section or shape change.

## Running cost: $0
- The existing Deezer artist search through r.jina.ai, already used by Find new artists and Fans also like.
- One search per artist, cached for a week in the existing `multigrid.fans.v1` cache.
- No key, account, extra service or paid plan.

## My defaults (each: change it?)
1. **Who gets a new photo:** a MUSIC folder channel favourite with no saved `poster`. That covers the artists
   already added with Find new artists and future adds. Artists with a saved picture are untouched.
2. **Where it shows:** every place that draws a MUSIC artist channel with `favoriteArt` — Music menu Artists,
   artist page hero, MUSIC folder cards and the Add stream artist shelf. One change, no copies.
3. **Loading:** the current video still or icon shows first; the Deezer portrait replaces it only after it loads.
   If Deezer fails or has no picture, nothing changes.
4. **Saving:** **+ Add** stores the Deezer portrait on the artist's channel favourite as its poster. Existing
   artists without a poster use the cached portrait without rewriting their saved favourites.
5. **No layout change:** the same card sizes and shapes, so Music looks as it does now.

## Researched (Nov 29)
- `src/app.js` `favoriteArt` already shows `item.poster` when present. Music pack artists have one (their
  YouTube channel avatar); artists added with Find new artists are saved without one, so the YouTube branch
  uses the newest upload's thumbnail.
- `src/app.js` `falDeezer(name)` returns the existing Deezer search result with `picture_big` or
  `picture_medium`, cached a week via `falAsk('dz:…')`. Find new artists already uses it for its cards.
- `pickAddArtist` already asks Deezer for the artist's top songs; the same answer carries the portrait.
- MUSIC channel favourites are grouped by `music.js`; the channel is a YouTube `/channel/…/videos` favourite.

## How I'll verify
- Unit test: a pure helper recognises only a MUSIC channel favourite with no poster; music pack artists,
  album/single favourites and non-MUSIC channels are left alone.
- Real Chrome at 1440 and 390, locally then on multigrid.club:
  - On a throwaway profile, Find new artists → + Add an artist with no picture → the Music menu row, MUSIC
    folder card and artist page show the Deezer portrait. Reload; it still shows from the saved/cached answer.
  - An artist with an existing picture (Music pack) is unchanged; album covers are unchanged.
  - Simulate no Deezer answer: the video still/icon remains, with no blank card or error.
  - Run the full test suite; check the phone sheet and laptop cards for overflow.

## Steps (tick + commit + push each)
- [ ] 1. `src/music.js`: helper for "MUSIC channel artist with no portrait" + tests.
- [ ] 2. `src/app.js` `favoriteArt`: use the cached Deezer portrait for those artists, with the current art as
       fallback.
- [ ] 3. `src/app.js` `pickAddArtist`: save the Deezer portrait as the new artist channel's poster.
- [ ] 4. Check at 1440 and 390 locally; full tests; push; verify live; notes (history, product-map); plan DONE.
