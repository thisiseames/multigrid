// Audio Dock: the small rules, kept separate from the page so they can be tested. The player
// itself lives in app.js and reuses the music dock slot.

/** Sources whose player can be recreated in the dock. Plain website iframes are left alone. */
export const AUDIO_DOCK_KINDS = new Set(['youtube', 'twitch', 'kick', 'hls', 'iframe', 'file']);

/** Whether Listen belongs on this tile right now. */
export function canListen(source, {
  phone = false, room = false, pip = false, tv = false, fullscreen = false,
} = {}) {
  return Boolean(source?.kind)
    && AUDIO_DOCK_KINDS.has(source.kind)
    && !phone && !room && !pip && !tv && !fullscreen;
}

/** The place to resume: live starts at the edge, recordings keep their time. */
export function dockPlace(info = {}) {
  const at = Number(info.at) || 0;
  const length = Number(info.length);
  const live = info.live === true || !Number.isFinite(length) || length <= 0;
  return { live, at: live ? 0 : Math.max(0, at) };
}
