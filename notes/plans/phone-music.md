# Music plays on the iPhone — DONE (Nov 29; live — owner to confirm on his iPhone)

Any agent can pick this up: do the steps in order, tick each box, commit + push after each step
(push loop: notes/history.md; rules: notes/owner-rules.md, AGENTS.md). Owner's devices: MacBook (Chrome) + iPhone (Chrome).

## The report (Nov 29)
"None of the music plays on the phone." (Music player: tap a song, nothing plays.)

## Why (found in the code, Nov 29)
1. **The iPhone blocks it.** Chrome on the iPhone is Safari's engine underneath. It won't start a video *with sound*
   unless the start happens inside your tap. `beginMusic` (app.js) makes a new YouTube player on the tap, but that
   player loads a second or two later and asks to autoplay unmuted (`muted: false, autoplay: true`) — by then the tap
   is over, so the iPhone refuses. Grid tiles don't hit this because they start muted (allowed) and get sound later.
   The laptop allows unmuted autoplay, which is why it works there. Earlier phone checks ran in Chrome's phone
   emulation on the test machine, which doesn't have this rule, so they passed.
2. **The dock then shows the wrong button.** `beginMusic` sets `musicPaused = false` straight away, so the dock shows
   Pause even though nothing is playing. Your first tap on it *pauses* (does nothing); only a second tap would try
   to play.

## Running cost: $0 a month (no new services)

## My defaults (each: change it?)
1. **One music player, made ahead of time.** On the phone, the Music player's YouTube player is created (silent,
   not playing) when the Music sheet opens. Tapping a song then tells that ready player to load the song and play
   with sound *inside the tap*, which the iPhone allows. Laptop keeps working as it does today.
2. **Honest dock button.** The dock shows Play until YouTube says the song is actually playing; then Pause.
3. **If the iPhone still refuses** (e.g. the first song after opening the app), the dock's Play starts it with one
   tap — no second tap, no "nothing happened".
4. Same fix for every place that starts music on the phone: songs, albums, singles, New releases, For you, Charts' Watch.

## How I'll verify
- Unit tests for the dock state (Pause only after YouTube reports playing).
- Test machine (Chrome, phone size) with the autoplay-with-sound rule switched on in Chrome
  (`--autoplay-policy=user-gesture-required`), which mimics the iPhone: tap a song → it plays; dock shows the right
  button; next/previous; laptop unchanged at 1280.
- Not possible here: a real iPhone. The owner checks on his iPhone after it's live.

## Steps (tick + commit + push each)
- [x] 1. Dock state: Play until YouTube reports playing (`musicPaused` true on start; onPlayState sets it).
- [x] 2. Phone: ready-made music player when the Music sheet opens; song taps load + unmute + play inside the tap.
- [x] 3. Check with the user-gesture autoplay rule at 390 and 1280, push, verify live, notes, plan DONE.

## Gotchas found while building
- Built (steps 1–2): app.js `beginMusic` starts with `musicPaused = true` (onPlayState flips it); `musicPause` always
  tells the player (a song still starting counts as paused); podcast start pauses music whenever musicState exists.
  players.js youtubePlayer `ready()` + `loadNow({id,list,index},{muted,volume})` (sound set first, then
  loadPlaylist/loadVideoById, then playVideo). app.js `makeMusicPlayer` (describe reads musicState), `warmMusicPlayer`
  (phone only: silent, no autoplay, made inside the dock's .music-video slot while the dock stays hidden — moving an
  iframe reloads it), called when the Music sheet opens (both openMusicMenu and the #music-button click handler) and
  after restoreMusic. On the phone `beginMusic` reuses it when ready; `musicToggle` sets volume/mute before play.
- Unit tests: none added — the dock state lives in app.js; covered by the browser test instead.
- Test: scratchpad phmusic.mjs, a stand-in YouTube API with the iPhone rule (sound only inside a tap; unmuting
  outside a tap pauses). On the old live site it reproduced the bug exactly ("REFUSED autoplay", dock showed Pause,
  first tap paused). Chrome's `--autoplay-policy` flag wasn't usable: the real YouTube can't load here.
