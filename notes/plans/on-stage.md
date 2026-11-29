# MULTIGRID On Stage — plan (Nov 29, 2026)

Owner said **plan**. No code until go. This adds the live performances/concerts/sessions an artist
has on YouTube to the same artist page as On Screen.

## 1. Running cost
$0/month. No new service, key, account or job.
- One YouTube search through the existing r.jina.ai reader per artist (`<artist> live concert session`),
  only when the artist page is opened. The current 14 artists are 14 reads on first use; one at a time, within the reader's
  usual ~20/minute.
- Results are cached for seven days in `multigrid.onstage.v1`; a failed search is not cached and
  tries again on the next open.
- Thumbnails come from `i.ytimg.com`; no extra request beyond the image.
- No trailer lookup, no schedule, no tickets.

## 2. My defaults (each: change it?)
1. **Where:** an **On Stage** section on the artist page in the Music menu and the Add stream
   artist dialog, immediately after **On Screen**. Not a new tab and not a Home row.
2. **What:** up to six YouTube performances whose title names the artist and says live / concert /
   session / festival / halftime / Tiny Desk / COLORS / KEXP / en vivo / live at / live from.
   Full concerts, Tiny Desk and festival sets rank above one-song live clips. Normally a live
   version should not be an official studio video, lyric video, cover, reaction, interview or
   trailer.
3. **What it isn't:** not the rejected “See it live” / Ticketmaster idea. Nothing upcoming and
   nothing to buy; every card opens a video now. YouTube may still refuse to embed a particular
   official video (the Super Bowl halftime did); the existing tile error state offers Fix stream /
   Open on its site. Tiny Desk is ranked first and played.
4. **Look:** compact 16:9 rows using the existing Music artist row (`music-artist-pick`) with the
   thumbnail on the left, title, and **Live · YouTube**; a play mark on the right. No new visual
   language, no periwinkle.
5. **Play:** opens the video in a tile with the sound (the existing `playExtra` path), closes the
   Music menu first. On the phone it uses the existing sheet. No link out.
6. **Empty/failure:** no matching performances, a blocked search or an artist with no results
   hides the section. No error banner, no invented videos.
7. **Bands:** On Stage works for Fall Out Boy and Nickelback even when On Screen hides. No TMDB
   person is needed.
8. **Duplicate safety:** one card per YouTube id; the same full concert and its individual clips
   are not allowed to fill the row with six copies of one show.
9. **Phone:** same section in the Music sheet; rows stack; no new bottom tab.

## 3. Researched
- `buildMusicMenu()` has the artist mode and `openMusicArtist()` has the Add stream artist dialog;
  both already share `onScreenSection()`. On Stage is the same pattern after it.
- `music-artist-pick` rows are the existing 72×44 thumbnail + title + icon rows used for albums,
  singles and the On Screen person picker. A 16:9 YouTube thumbnail fits that shape.
- `playExtra()` already plays a YouTube clip in a tile with the sound on laptop and in the sheet on
  phone; `closePopovers()` closes the Music menu first.
- YouTube search through r.jina.ai is already used by Music in this episode, New releases and film
  extras. A live search for “Bad Bunny live concert” returned the Apple Music Super Bowl halftime
  show, NPR Tiny Desk, an Amazon Prime live set, full concerts and individual live songs. It also
  returned Shorts, so the parser must ignore `/shorts/` links.
- The search page can return a “401 Unauthorized” warning and still contain the results; the app
  must read the content, not fail on that line.
- No new key or API: the same free reader is the route.

## 4. What he sees
**Bad Bunny:** On Screen (films), then **On Stage** with the Super Bowl halftime show, Tiny Desk,
the Amazon Prime live set and full concerts. Tap one; the Music menu closes and the video plays in
a tile with the sound.

**The Weeknd:** the Super Bowl halftime show, the SoFi Stadium film/live set and other live
performances.

**Fall Out Boy / Nickelback:** On Stage still appears even though On Screen is hidden.

**An artist with no live results:** no On Stage section.

## 5. Exceptions
- Search has no result after filtering: hide.
- Only Shorts/reactions/covers/trailers: hide; never fill the row with them.
- Duplicate video id or the same concert repeated: keep one.
- r.jina.ai fails or is rate-limited: hide; retry next open; do not cache the failure.
- Video removed after caching: Play shows the existing “couldn't play” state; the next open can
  refresh after the seven days.
- Music menu/Add stream closed before the search returns: drop the update; no error.
- No change to On Screen, New releases, Charts, the Music player or the rest of the artist page.

## 6. How I'll verify
- Pure fixture: a saved YouTube search page with a full concert, Tiny Desk, a live single, a
  Short, a reaction, a lyric video, a trailer and a duplicate; only the live performances survive,
  full sets rank first, six max.
- Real Chrome 1440: Music → Bad Bunny, The Weeknd, Childish Gambino, Fall Out Boy, Michael
  Jackson; cards appear, Play closes the menu and plays in a tile; cache makes the second open
  instant; an artist with none hides.
- Phone 390: same rows in the Music sheet; play opens the sheet.
- `node --test tests/*.test.mjs`; add `src/on-stage.js` to the index.html file list and update the
  CSP hash; no console errors; no periwinkle.

## 7. Build steps
1. `src/on-stage.js`: search URL, title matching, live/concert filter, short/reaction/trailer
   exclusion, full-set ranking, id dedupe, six max; fixtures and tests.
2. `ON_STAGE_KEY` cache and lazy loader in `app.js`; one search per artist; no load until the
   artist page opens.
3. `onStageSection(group)` using the existing `music-artist-pick` row; add it after On Screen in
   both artist surfaces.
4. Play path: close the Music menu, then `playExtra`; phone sheet.
5. Local 1440/390 checks, cache/reload, full tests, notes/history; deploy and live-check the same
   artists.

## 8. Status
DONE, live Nov 29. Bad Bunny shows On Screen (8) and On Stage (6); the first On Stage card is Tiny Desk and plays in a tile with the Music menu closed. 1440 and 390 checked live. 601 tests.
