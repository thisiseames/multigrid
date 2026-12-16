// Music queue helpers: the songs you chose with Play next / Add to queue, kept separately from
// what is already playing (an album, a single, a radio station or a list of songs). Pure functions.

export const QUEUE_LIMIT = 100;

/** One queued song in the shape the Music player uses, or null when it has no YouTube video id. */
export function cleanTrack(track) {
  const id = String(track?.id || '').trim();
  if (!/^[\w-]{11}$/.test(id)) return null;
  return {
    id,
    url: /^https:\/\//.test(track?.url || '') ? track.url : `https://www.youtube.com/watch?v=${id}`,
    title: String(track?.title || 'Song').trim() || 'Song',
    artist: String(track?.artist || '').trim(),
    album: String(track?.album || '').trim(),
    cover: /^https:\/\//.test(track?.cover || '') ? track.cover : `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
  };
}

/** Adds songs to the queue: next = the front (plays after the current song), else the end. */
export function addTracks(queue, tracks, { next = false } = {}) {
  const list = (Array.isArray(tracks) ? tracks : [tracks]).map(cleanTrack).filter(Boolean);
  const current = Array.isArray(queue) ? queue.slice() : [];
  if (!list.length) return current;
  const joined = next ? [...list, ...current] : [...current, ...list];
  // Full queue: Play next drops the last song; Add to queue drops the oldest.
  return next ? joined.slice(0, QUEUE_LIMIT) : joined.slice(-QUEUE_LIMIT);
}

export function removeAt(queue, index) {
  if (!Array.isArray(queue) || index < 0 || index >= queue.length) return Array.isArray(queue) ? queue.slice() : [];
  return queue.filter((_, at) => at !== index);
}

/** Moves a queued song; positions past either end stop at that end. */
export function moveItem(queue, from, to) {
  if (!Array.isArray(queue) || from < 0 || from >= queue.length) return Array.isArray(queue) ? queue.slice() : [];
  const out = queue.slice();
  const [item] = out.splice(from, 1);
  out.splice(Math.max(0, Math.min(out.length, to)), 0, item);
  return out;
}

/** The first queued song and what is left after it. */
export function takeNext(queue) {
  const list = Array.isArray(queue) ? queue : [];
  return { track: list[0] || null, rest: list.slice(1) };
}

/** A saved queue restored from storage, with anything malformed dropped. */
export function readQueue(saved) {
  if (!Array.isArray(saved)) return [];
  return saved.map(cleanTrack).filter(Boolean).slice(0, QUEUE_LIMIT);
}

/** How far a drag handle moved (pixels) maps to a queue position, and the new order. */
export function dragMove(queue, from, deltaY, rowHeight) {
  if (!Array.isArray(queue) || from < 0 || from >= queue.length) return { to: from, queue: Array.isArray(queue) ? queue.slice() : [] };
  const step = Math.max(1, Number(rowHeight) || 56);
  const to = Math.max(0, Math.min(queue.length - 1, from + Math.round((Number(deltaY) || 0) / step)));
  return { to, queue: moveItem(queue, from, to) };
}
