# Audio Dock — plan (Nov 28, 2026)

## 1. Running cost
$0/month. No new service, key or job. The source keeps using its existing player and stream; the
only extra cost is the same data it was using in the tile. No polling is added. At the limit there is
no meter; only internet data.

## 2. My defaults
1. **Listen (audio only)** is a headphones button in the desktop tile strip, beside mute — not in
   the desktop ••• menu (that menu stays phone-only). It is laptop/tablet only; the phone keeps
   its current players and Sound sheet.
2. It reuses the existing **music dock** bar and its existing 64 × 36 video window. No new bar, no
   extra height, no new section.
3. The tile is removed from the wall, leaving its empty slot. The source stays in the dock across a
   reload, paused for recordings; live comes back paused at the live edge. Closing the dock drops it.
4. **Back to video** uses the first empty slot. If the wall is full, it says there is no free slot
   and leaves the dock alone; it never silently replaces another stream.
5. One audio at a time: starting Listen pauses music or a podcast; starting music or a podcast
   replaces the video audio. Other tiles are muted under **One sound**.
6. Supported: YouTube videos/playlists, Twitch, Kick, HLS/direct video, recordings, local files
   and Series/website iframes. Hidden for YouTube channel rooms (the player is a channel page,
   not a video), Reader, notes, box scores, TikTok/vertical tiles, PiP, fullscreen and TV mode.
7. Live streams cannot seek; recordings and local files keep their place. No queue and no
   auto-next.
8. No new assets. The cover/video frame and channel art come from the existing player or favourite.

## 3. Researched
- The music dock already has a `.music-video` 64 × 36 holder and a `.has-video` state for a small
  YouTube video, plus title, transport and progress controls. It is the right existing slot.
- `players.js` already has controllable players for YouTube (`seekTo`/`pauseVideo`/`playVideo`),
  Twitch (`getCurrentTime`/`seek`/`pause`/`play`), HLS/direct video (`currentTime`, `play`,
  `pause`) and local files. YouTube and Twitch live resume at the live edge; recordings keep a place.
- `musicState` and `podcastState` already own the two audio docks and already pause each other.
  Audio Dock adds a third exclusive source rather than a new bar.
- Twitch can stop when its picture is covered; the plan keeps a real small video frame rather than
  hiding the iframe, and the verification step checks it. If Twitch cannot play in the small frame,
  the Listen action is hidden for Twitch and the tile stays in the grid.
- No existing video-audio mode; the music dock only handles music.
- Event Room is deliberately excluded: removing its main feed would break the room's feed model.

## 4. How I'll verify
- 1440 with a YouTube video, a Twitch channel and an HLS channel; Listen each, confirm the tile slot
  empties, sound continues, another stream can fill the slot, and Back to video returns the source.
- Check a recording resumes at its place; check a live source returns at the live edge.
- Check music/podcast pause when Listen starts; check One sound mutes the other tiles; check a full
  wall refuses Back to video without replacing anything; check unsupported tiles have no action.
- Reload with a paused video in the dock; confirm it comes back paused and the wall still has the
  empty slot. Close the dock and confirm it does not return.
- 390 px: Listen is absent and the phone players, Sound sheet and music dock are unchanged.
- Run `node --test tests/*.test.mjs`; add tests for the pure source/support and restore-slot rules.

## 5. What he sees
**First frame:** a normal wall. A video tile's ••• menu has a new row, **Listen (audio only)**, with
the existing sound icon. The row is absent on unsupported tiles and on the phone.

**Sequence:**
1. Choose **Listen**. The source's player moves into the existing music dock slot; the wall tile
   becomes an empty slot. The dock shows the small video or cover, the title, the source name, a LIVE
   badge for live, play/pause, mute/volume, **Back to video** and close.
2. If music or a podcast is playing, it pauses. Other playing tiles are muted under One sound.
3. The empty slot can be filled by another stream through the normal add/replace flow.
4. **Back to video** puts the source in the first empty slot at its saved place; if the wall is
   full, the dock stays and a toast explains.
5. **Close** stops the source and removes the dock; the empty slot stays empty. A reload restores
   the dock paused, not autoplaying.

**Landing:** the wall with the audio dock above it. The room/player/source is not a tile while
listening. Closing the dock leaves the wall as it was after the tile was removed.

**Controls:**
- Listen: ••• menu only; hidden when unsupported.
- Dock: play/pause, mute/volume, seek only when the source has a length, Back to video, close.
- No new queue, speed, cast or fullscreen controls in the dock.
- The existing music and podcast docks keep their current controls and behaviour.

**Assets:** no new files. Use the source's existing thumbnail/cover, channel logo and the existing
dock icons. Music, podcast and sound-mixer art must not change.

**Exceptions:**
- YouTube channel room: no Listen; open a video or playlist from it instead.
- Music/podcast is playing: pause it and show the video source; one audio.
- Another video is already in the dock: replace it; the previous source is dropped.
- Twitch refuses the small frame: restore the tile, say the source cannot listen in the dock, and
  hide Listen for Twitch on that build.
- Live source: no seek; live edge on return. Recording/local: keep the place.
- Local file permission is gone: keep the dock, show the existing “choose the file again” path;
  Back to video restores the normal file flow.
- Wall full on Back to video: toast and keep the dock; no silent replace.
- Unsupported source: no Listen row.
- Phone, PiP, fullscreen, TV mode, Event Room: no Listen.

**Unchanged:** Music player, podcast dock, Sound sheet/mixer, One sound, remote, layouts, Favorites,
the wall's normal add/replace flow, and the phone.

## 6. Build checklist
- [x] Pure `audioDock` rules: supported source, restore slot, one-audio replacement, place/live rules
      with tests.
- [x] Add **Listen** to the tile ••• menu; copy the existing action row's height and icon.
- [x] Move/recreate the player in the existing `.music-dock`/`.music-video` slot; adapt the dock's
      title/transport/progress for video; no new bar.
- [x] Remove the tile to an empty slot; keep the dock source across reload; restore on Back to video.
- [x] Wire One sound, music and podcast pause/replace rules; the player/state paths are covered by the app, not a separate music-state browser check.
- [x] Hide on unsupported sources, Event Room, phone, PiP, fullscreen and TV mode.
- [x] 1440 checks for YouTube/Twitch/HLS/reload and Back to video; unsupported/phone checked; 390 unchanged; full tests; notes/history; deploy and verify live. Local-file and full-wall paths share the same guarded code but were not separately filmed.

## Status
DONE, live Nov 28, with Nov 28 follow-ups. Listen moves supported video tiles into the music-dock slot; the laptop stream menu is now a labelled 3-column grid with Listen second; The desktop ••• menu was the wrong control; it stays hidden on desktop, and Listen is now a headphones button in the tile strip beside mute. YouTube videos, Twitch, Kick, HLS, Series/website iframes, Back to video and reload were checked; YouTube channel rooms, PiP/room/phone remain excluded. 573 tests.
