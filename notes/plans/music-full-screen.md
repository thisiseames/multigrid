# Full-screen Now Playing (Music)

**Status:** DONE, live Dec 15, 2026 (code `d09fdfee`).

## The report

Owner: “Music player doesn’t have a full screen on both mobile and desktop… [e.g. Charts → BbY WOW
by Karol G] it’s playing on the music player like it’s supposed to be there should be an option to
make big like Apple Music has that option on the tv, also I can see that it’s a music video so should
be able to enlarge that.” Picked **Full-screen Now Playing**: an expand button opens an in-app
full-screen player on desktop and phone, showing the video when there is one, otherwise large cover
art, with title, play/pause, prev/next, seek, volume, lyrics/radio and collapse.

## Running cost

$0/month. No new service, key or dependency. The existing YouTube Music iframe supplies the video
and audio; no API or job changes.

## What was found

- The dock was 60 px tall on desktop / 64 px on phone with a 64×36 video slot (56×32 on phone).
- There was no expand/full-screen button in the dock, Music menu now-playing bar or phone Music sheet.
- The existing **Watch big** button was hidden unless the queue came from a Music videos shelf / New
  music videos / Play all videos (`musicState.videos`); Charts, radio, albums and singles all set
  `videos: false`, so BbY WOW showed a tiny video with no way to enlarge it. Watch big also moved the
  video into a wall tile (desktop) or main stream (phone), not a full-screen player.
- No full-screen now-playing view existed for audio/cover songs either; More → Fullscreen only hides
  the app bars.

## What was built

- **The dock becomes the full-screen view.** `#music-dock.is-big` is fixed over the page (z-index
  160, 100dvh, safe-area padding, body class `music-big-open`). The YouTube iframe stays inside its
  `.music-video` slot; CSS resizes it instead of moving it, so it keeps playing at the same second.
  In the browser checks the iframe DOM node was identical before/after expanding/collapsing and the
  player time kept advancing.
- **Visual:** black/near-black `#070709` with the cover blurred at low opacity behind, “Now playing”
  kicker top-left, collapse button top-right. When `has-video`, the 16:9 video stage fills the middle
  (up to 1180 px wide, sized from viewport height). When no player exists yet (e.g. restored paused
  song on desktop before Play), large cover art (44–46dvh, max 420 px; phone 64vw/42dvh) is shown
  instead. Below: title, artist, cleaned album/station meta, seek bar + time, then controls.
- **Controls:** prev, play/pause (large white pill), next, mute + inline volume slider, lyrics, radio,
  and collapse (top-right). Open music, Close and Watch big are hidden inside the full-screen view.
  Next/previous keep the full-screen view open (desktop rebuilds the iframe; phone reuses its
  ready-made player). Clicking lyrics uses the existing Lyrics open/closed toggle.
- **Expand button everywhere:** `.music-now-expand` is in `musicControls()` so it appears in the dock
  and the Music menu footer (desktop popover and phone sheet). Icon `expand`/`collapse`, tooltip/aria
  “Full screen”/“Exit full screen”, `aria-expanded`. Opening calls `closePopovers()` first (important
  on the phone sheet), focuses the collapse button; collapsing/Esc focuses the dock expand button.
  Esc closes full screen via capture keydown before popovers.
- **Clean exit paths:** `closeMusic`, opening a podcast, starting a tile in the Audio Dock, and
  Watch big all leave/reset full screen without focus jumps.
- **Dock layout fixes:** explicit grid placement for the video/art, text, controls and seek line fixes
  the old paused-restore desktop dock growing to 112 px; `#music-dock:not(.has-video) .music-video`
  is hidden so the cover is not offset. The Music menu footer (`.music-now.is-menu`) puts its controls
  on a full-width second row (seek line third), giving the title room on desktop and phone.
- **Phone:** the mini dock keeps prev, play, next, Watch big (only for video queues), full screen and
  close. Volume, lyrics, radio and Open music are hidden in the mini dock (still present in full
  screen and the Music sheet), so the 390 px dock fits without horizontal overflow (previously it
  overflowed at 415 px with lyrics visible). Full-screen phone controls use two rows: prev/play/next,
  then mute + volume slider + lyrics + radio. Landscape phone (max-height 500 px) switches to one
  compact control row and fits 844×390 without scrolling.
- **Watch big preserved:** still available in the dock for Music videos / New music videos queues;
  its icon is now `tiles` (“Watch big”) so it is distinct from the new expand icon. `musicState.videos`
  is no longer required for enlarging; every song gets the full-screen expand button.

## Verified

- Node tests: 799 pass (no new pure helper; UI checked in browser).
- Local WebKit with a YouTube IFrame API stand-in (real iframe parked in the dock, mock player API):
  - Desktop 1440×900 seeded: paused dock 66 px with cover; expand with no player shows 414×414
    cover in a 1440×900 overlay; collapse returns to dock; Play creates the frame while staying in
    the overlay; expand shows 889×500 16:9 video, same iframe node and time continues; pause/play,
    seek to 90 s, volume 42 all drive the player; Esc collapses and returns focus to the dock expand
    button; Music menu footer title width 256 px, controls own row, expand from menu closes the
    popover and opens full screen.
  - Desktop Charts → Latin station → Next to **BbY WOW** (Karol G With Judeline & rusowsky): expand
    visible, overlay 1440×900, title/artist/Latin · Station meta, 889×500 video; Next/Prev inside
    full screen change titles and keep the overlay open.
  - Phone 390×844: dock 69 px, no horizontal overflow (scrollW = clientW = 390), title width 85 px,
    visible buttons prev/play/next/expand/close; overlay 390×844, video 358×201 at 2:3-ish 16:9, all
    seven controls in-viewport, volume slider drives volume 30; collapse returns to dock. Music sheet
    footer 128 px high with title 308 px, controls full width, expand closes sheet + scrim and opens
    390×844 overlay; no errors.
  - Phone Charts → Latin → Next to BbY WOW: same overlay with real chart video id `fRIhCiUVaKs`.
  - Phone landscape 844×390: video 280×158, text/line/controls all inside 390 px, no scroll
    (`scrollHeight = clientHeight = 390`).
- Live https://multigrid.club:
  - Desktop 1440×900: seeded paused BbY WOW — dock 66 px, expand overlay 1440×900 with 414×414
    cover, all controls in viewport, inline volume visible, Esc collapse + focus; Music footer title
    256 px, expand opens overlay and hides menu; real YouTube iframe starts and fills 889×500 on
    expand.
  - Live Charts → Charts tab → Latin station → Next to BbY WOW: dock shows BbY WOW, expand opens
    1440×900 overlay with real YouTube video frame (real title “KAROL G, Judeline, rusowsky - BbY
    WOW (Visualizer)” loaded; paused in headless WebKit) and “Latin · Station” meta.
  - Phone 390×844: dock 69 px with no overflow, expand opens 390×844 overlay, video stage 358×201,
    all controls in viewport, volume visible, collapse returns to dock; Music sheet footer 128 px,
    expand closes sheet/scrim and opens overlay; no page errors.


## Follow-up (Dec 16): desktop full-screen Lyrics

Owner: “in the full screen desktop you can’t see the lyrics.” The existing desktop Lyrics column opened in the
normal stage-row layout, so the fixed full-screen overlay (z-index 160) covered it. Now `syncMusicBig()` toggles
`body.music-big-lyrics` whenever full screen is open on desktop with `lyr.open` true, and `closeLyrics()` calls
`syncMusicBig()` so closing via the panel’s own × also clears it. CSS: the existing `#lyrics` column becomes fixed
right at `clamp(280px, 31vw, 400px)` wide, z-index 161, over the overlay, with its tabs/close/live line follow and
tap-to-seek intact; `#music-dock.is-big` gets matching right padding (panel + gap) so the video, title, seek line
and controls move left and never sit under the panel; the collapse button’s fixed right offset matches the content
edge; controls get `flex-wrap: wrap` for narrow windows. Closing lyrics removes the class and re-centers the
overlay; expanding while lyrics are already open applies it automatically; Esc collapses the overlay and leaves
lyrics visible in the normal stage-row column. Phone still uses `#lyrics-box`.

Verified local WebKit 1440×900, 1280×800 and 1024×768 with mocked LRCLIB: panel fixed at right (400/397/317 px),
`videoClearOfLyrics`, `controlsClearOfLyrics`, `expandClearOfLyrics` all true, close × visible, no horizontal
overflow; line click seeked to ~8 s; close lyrics restored video x=276 and expand right=1376; open-from-column then
expand applied the class; Esc returned `lyricsPosition: static` with lyrics open. Live multigrid.club 1440×900:
Charts → Latin → BbY WOW → full screen → Lyrics showed the fixed 400 px panel (x=1040, zIndex 161) with tabs,
song, close × and “Finding the lyrics…”, video x=93–982 / expand right=1011 clear of it; closing re-centered video
to x=276 and expand right to 1376; no page errors. Code `564a2b00`; 799 tests.
