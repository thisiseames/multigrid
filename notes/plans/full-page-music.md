# Full-page Music app + Add song

**Status:** DONE, live Dec 16, 2026 (code `4a8da012`).

## The report

Owner: “Let’s also build a full page music app. The music section is currently growing out of
just being a thin drop panel.” While planning that, the owner also asked: “I’m in the afrobeats
station, I don’t see how to add the song that’s playing.” Picked **Player button, all songs** for
Add song and **include it in the full-page build**.

## Running cost

$0/month. No new service, account, key or job. The page reuses the existing YouTube player,
existing Music lookups (YouTube search/oEmbed, Deezer, MusicBrainz through the free readers),
existing `MUSIC` favorites/localStorage, and the same GitHub Pages hosting. Limit: playback and
lookups behave exactly as before.

## Approved design

- Music **replaces the popup and phone sheet everywhere**. Desktop opens over the wall below the
  top bar with the dock staying above the page; the top-bar Music button toggles it, plus Close and
  Esc. Phone opens between the top bar and bottom tabs with the mini player staying; tapping Music
  again or Close returns, and the Music tab stays lit while open. No bottom sheet for Music.
- Desktop navigation is a **left sidebar** (Artists, New releases with count, For you, Charts) with
  full-width content; phone uses a **horizontal tab strip** under the page header.
- **Artist and album pages open in place** in the main area with Back.
- Music **remembers the last section and page** during the session: first open lands on Artists,
  starting a station switches to Charts, closing/reopening returns to what was open.
- **Up next stays inside the relevant section** (Charts for stations, Artists for radio); no new
  queue column and no new search/recommendation/paid features. Everything already in Music moves
  over in the same black MULTIGRID style.
- The **dock and full-screen Now Playing remain the only player controls**; the old popup footer
  now-playing bar retires.
- **Add song** sits on the dock (desktop + phone) and full-screen Now Playing. It saves the playing
  song as a single under its artist (`ARTIST · TITLE`, its video + cover) and shows **Added**. If
  that artist is not in Music yet, it also adds their YouTube channel using the existing add-artist
  lookup so the song appears under their Singles. If the channel lookup fails, it still saves the
  single to MUSIC and says so.

## What was built

- **HTML/CSS (`index.html`, `styles.css`):** `#music-page` now lives inside `.stage-row` as a
  full-page section (`position:absolute; inset:0; z-index:30`); `.stage-row` is `position:relative`.
  Desktop: `.music-side` 224 px sidebar (#08080a, right border), `.music-main` with 32 px padded
  header + scrolling `.music-body` `.music-content` (max-width 1320 px). Phone (`body.is-phone`):
  sidebar hidden, header 44 px buttons, horizontal `.music-mobile-tabs`, 16 px body padding, full
  width. Grids fill the page: artist/album/single/station/Fans cards `auto-fill minmax(280/300px)`,
  On Screen 148 px cards, Music videos horizontal 190 px cards (150 phone), New releases 300 px
  cards, radio rows 300 px. Header title 26–30 px, subtitle muted, Back/Close buttons 38 px (44
  phone). No `.popover` or `.is-sheet` Music rules apply to the page anymore.
  - Desktop page with Lyrics open: `body.music-page-lyrics #music-page { right: 360px; }` keeps the
    normal Lyrics column visible beside the page (existing `#lyrics` column stays in stage-row); full
    screen still uses the fixed `body.music-big-lyrics` panel from `564a2b00`.
  - `#music-button.is-on` style while the page is open.
- **App state (`src/app.js`):** `musicPageOpen`; `buildMusicPage({ keepScroll })` draws sidebar,
  mobile tabs, header, content and wraps sections in `.music-stack`/`.music-content`; artist/album/
  single/song/station/Fans/On Screen/On Stage/Music videos/New releases/For You builders unchanged.
  Header title is the section name at root (Artists/New releases/For you/Charts) and the artist or
  album name inside pages; sidebar has the Music / Your library header. `setMusicPageOpen`,
  `openMusicPage`, `closeMusicPage`, `toggleMusicPage` replace `togglePopover` on `#music-page`.
  Top-bar Music button toggles the page; `#topbar` capture click closes the page when another
  top-bar control is clicked; `#tabbar` capture click closes it when another phone tab is clicked.
  `Escape` (capture handler) lets a dialog close first, then collapses full screen, then closes any
  open popover, then closes the Music page and focuses `#music-button` on desktop. Close button in
  the page header calls `closeMusicPage({ focus: true })`. On Screen/On Stage play, Watch big,
  podcasts, Audio Dock and closeMusic all leave/reset full screen and/or Music page as needed.
  `paintRadio`/`checkNewVideos`/`checkNewForYou`/`nrRepaint`/hydrate paths rebuild the open page;
  session state stays in `musicMenuView`/`musicRootTab` so reopening remembers the view.
- **Phone (`src/phone.js`):** `music-menu` removed from sheet TITLES/TAB_OF and `music-sheet`
  class; listening for `multigrid:music-page` events keeps the Music tab lit while the page is open
  and returns to Watch when it closes. `OPEN.music` still calls `closePopovers()` and
  `$('music-button').click()`, which now toggles the page; the bottom Music tab can open/close it.
- **Dock/full-screen controls:** `musicControls()` now includes `.music-now-add` (plus icon / check
  when added) and a hidden `.music-controls-break` span. `paintMusic` updates Add state from
  `playingMusicSong()` and `savedSingleFor()`: disabled with no song, busy while adding, `is-added`
  + check + title/aria “Added to Music” once saved, otherwise “Add song to Music”. Full-screen
  desktop places Add in the control row; phone full screen uses a flex-wrap row with the break
  forcing prev/play/next on row 1 and volume/lyrics/radio/add on row 2; landscape phone keeps one
  compact row with all 8 controls inside the screen. Phone mini dock now shows prev, play, next,
  Add, Watch big (video queues only), full screen and close — no horizontal overflow (390 px =
  390 px); desktop dock has all 10 controls in one row.
- **Add song logic (`src/app.js`):** `playingMusicSong()` reads current queue track or player info
  (11-character YouTube ID, title, artist, cover); `savedSingleFor(song)` checks MUSIC favorites
  for the same video ID; `libraryArtistForSong(song)` matches existing library channels by song
  artist, `leadArtist`, `creditLead`, or current state artist using `artistKey`;
  `artistChannelForSong(artistName, song)` finds a missing artist's channel from the playing video's
  oEmbed answer (direct `/channel/UC…` or handle → `loadYouTubeChannel`), then falls back to their
  Deezer top songs like `pickAddArtist`. `addPlayingSongToMusic()` saves the channel favorite
  (`/channel/<id>/videos`, artist name uppercase, MUSIC) when new, saves the single favorite
  (`watch?v=<id>`, `ARTIST · TITLE` uppercase, folder name from the library group or MUSIC, poster =
  song cover), refreshes favorites, rebuilds the page keeping scroll, toasts `Added <song> to
  <artist> in Music.` (or appends a channel-not-found note), and prevents duplicates. Busy state
  ignores repeat taps; saved state is a check and clicking says it is already in Music.
- **Retired:** popup/sheet markup `#music-menu` (now `#music-page`), footer `musicNowBar()` usage
  (function unused), popover/sheet wiring in phone.js, `#music-button` `aria-haspopup` (now
  `aria-controls="music-page"`).

## Verified

- Node tests: 799 pass (no new pure helper; UI checked in browser).
- Local WebKit with YouTube/iframe + oEmbed stand-ins, 1440×900 desktop and 390×844 phone:
  - Desktop: Music button opens page at x0 y44 1440×856 (sidebar flex, no mobile tabs, no old menu),
    toggle closes, Esc closes with focus on `#music-button`; Charts → Afrobeats station gives page at
    y110 1440×790 with dock y44–110 above it, Up next 10 rows, station card Playing, dock Add button
    enabled. Add from dock saves channel `UCzzz…` (DJ GOJA) and single `DJ GOJA · MI CHICO`
    (`6Db-cEgbmC4`, cover), toast `Added Mi Chico to DJ GOJA in Music.`, Add becomes check/Added, a
    second click says already in Music with no duplicate. Full screen Add visible and Added. Artists
    → DJ GOJA page shows Singles `MI CHICO`; closing/reopening restores the artist page; Back
    restores Artists; Today top-bar click closes the page (`todayOpen: true`); reload keeps DJ GOJA
    `1 single` and the single under Singles.
  - Desktop existing artist: Latin station → Next to BbY WOW → full screen Add saves
    `Karol G · BBY WOW` under the existing Karol G channel (no second channel), toast `Added BbY WOW
    to Karol G in Music.`; full screen with Lyrics open shows 400 px panel x=1040, controls right
    1011, Add inside and Added; dock Lyrics on the full page gives `.music-page-lyrics`, page
    1080 px wide, Lyrics column x=1080 width 360 static/visible, closing restores page width 1440.
  - Phone: Music tab opens page y52 390×736 (sidebar none, tabs flex, Music tab lit), tapping Music
    again closes (`watchOn: true`); Charts → Afrobeats station gives dock y52–121 390×69 with
    scrollW 390/clientW 390 and visible buttons prev/play/next/add/expand/close all inside; full
    screen 390×844 has Add visible and all 8 controls inside (44 px, play 58, expand top-right
    44), Add in full screen saves DJ GOJA + MI CHICO, button check/Added; collapse restores dock Add
    Added; Music tab closes and reopens on Charts with Afrobeats station and Up next; Artists → DJ
    GOJA page shows `MI CHICO` single, Back returns Artists, Close button closes with Watch active;
    Reader tab from Music closes page first and lights Reader; no errors.
  - Re-ran full-screen extra checks after Add song: landscape phone 844×390 fits all 8 controls
    inside 390 px (`scroll = 844×390`), desktop/phone Next/Prev inside full screen keep the overlay
    open with one iframe.
- Live https://multigrid.club, 1440×900 and 390×844 (isolated contexts, seeded favorites; Afrobeats
  station real charts):
  - Desktop: page opened y44 1440×856; Charts → Afrobeats station real dock 66 px above page 790 px,
    Up next 10, dock Add inside; Add click toast `Added Mi Chico to DJ GOJA in Music.`, favorites got
    real channel `UCe3yZzUwpmy2eKKmF9svX0Q` (DJ GOJA) and single `DJ GOJA · MI CHICO`
    (`6Db-cEgbmC4`, real cover), Add check/Added; Music button closed (`expanded: false`) and
    reopened on Charts with Afrobeats station/Up next; Artists → DJ GOJA page shows `MI CHICO`
    single; full screen 1440×900 shows Added check in controls (inside); no page errors.
  - Phone: Music tab opened y52 390×736, Charts → Afrobeats station played (real YouTube autoplay
    worked: `playing: true`), dock 390×69 no overflow with Add inside; full screen 390×844 all 8
    controls inside, Add click saved real DJ GOJA channel + MI CHICO single, toast `Added Mi Chico
    to DJ GOJA in Music.`, check/Added; collapse kept Added in dock; Music tab closed
    (`watchOn: true`) and reopened on Charts with Afrobeats station/Up next; Artists → DJ GOJA
    shows `MI CHICO`; Close button returned Watch; no page errors.
