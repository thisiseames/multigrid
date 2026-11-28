// Lyrics for the Music player, from LRCLIB (lrclib.net): free, no key, open to browsers.
// Here without the page so it can be tested: cleaning a YouTube song title, reading LRC (timed
// lyrics), which line is current, and the LRCLIB addresses and answers. The page draws the view.
// Plan and hand-off notes: notes/plans/lyrics.md.

export const LRCLIB = 'https://lrclib.net/api';
/** LRCLIB asks apps to name themselves; browsers can't set User-Agent, so this header instead. */
export const LRCLIB_HEADERS = { 'Lrclib-Client': 'MULTIGRID (https://multigrid.club)' };
/** A video this much longer or shorter than the song isn't the song alone (intro, skit): no timing. */
export const LENGTH_SLACK = 3;

/**
 * A song title as LRCLIB knows it: "Eminem - Without Me (Official Music Video)" → "Without Me".
 * Drops the artist in front, bracketed video words, "ft./feat." parts and trailing "| Label" bits.
 */
export function cleanTitle(title, artist = '') {
  let text = String(title || '').trim();
  // "Artist - Song" (or "Artist – Song"): keep the song when the front part is the artist.
  const dash = text.match(/^(.+?)\s+[-–—]\s+(.+)$/);
  if (dash && (!artist || norm(dash[1]).includes(norm(artist)) || norm(artist).includes(norm(dash[1])))) text = dash[2];
  text = text.split(/\s+\|\s+/)[0];
  text = text.replace(/\s*[([](?:[^)\]]*\b(?:official|video|audio|lyrics?|lyric video|visuali[sz]er|hd|hq|4k|remaster(?:ed)?|explicit|clean|dirty|music video|from .*|prod\.? .*)\b[^)\]]*)[)\]]/gi, '');
  text = text.replace(/\s*[([]?\s*\b(?:ft|feat|featuring)\.?\s+[^)\]]*[)\]]?/gi, '');
  return text.replace(/\s{2,}/g, ' ').replace(/[\s\-–—|]+$/, '').trim();
}

const norm = (text) => String(text || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

/** The exact lookup: title, artist, album and the song's length in seconds. */
export function getUrl({ title, artist, album = '', length = 0 }) {
  const params = new URLSearchParams({ track_name: title, artist_name: artist });
  if (album) params.set('album_name', album);
  if (length >= 1 && length <= 3600) params.set('duration', String(Math.round(length)));
  return `${LRCLIB}/get?${params}`;
}

/** The fallback: a search by title and artist (no length needed). */
export const searchUrl = ({ title, artist }) => `${LRCLIB}/search?${new URLSearchParams({ track_name: title, artist_name: artist })}`;

/** From a search answer: the record closest to the playing length that has lyrics, or null. */
export function bestMatch(records, { length = 0 } = {}) {
  const usable = (Array.isArray(records) ? records : []).filter((record) => record && (record.syncedLyrics || record.plainLyrics || record.instrumental));
  if (!usable.length) return null;
  if (!length) return usable.find((record) => record.syncedLyrics) || usable[0];
  return usable.slice().sort((a, b) => Math.abs((a.duration || 0) - length) - Math.abs((b.duration || 0) - length)
    || Number(Boolean(b.syncedLyrics)) - Number(Boolean(a.syncedLyrics)))[0];
}

/** LRC text → [{ at: seconds, text }], in time order. Handles several stamps on a line and [offset:]. */
export function parseLrc(lrc) {
  const lines = [];
  let offset = 0;
  for (const raw of String(lrc || '').split(/\r?\n/)) {
    const shift = raw.match(/^\[offset:\s*([+-]?\d+)\s*\]/i);
    if (shift) { offset = Number(shift[1]) / 1000; continue; }
    const stamps = [...raw.matchAll(/\[(\d{1,3}):(\d{1,2}(?:[.:]\d{1,3})?)\]/g)];
    if (!stamps.length) continue;
    const text = raw.replace(/\[[^\]]*\]/g, '').trim();
    for (const [, min, sec] of stamps) lines.push({ at: Math.max(0, Number(min) * 60 + Number(sec.replace(':', '.')) - offset), text });
  }
  return lines.sort((a, b) => a.at - b.at);
}

/** Which line is current at a time: the last line that has started, or -1 before the first. */
export function currentLine(lines, at) {
  let low = 0;
  let high = lines.length - 1;
  let found = -1;
  while (low <= high) {
    const mid = (low + high) >> 1;
    if (lines[mid].at <= at + 0.15) { found = mid; low = mid + 1; } else high = mid - 1;
  }
  return found;
}

/**
 * What the view shows for an LRCLIB record and the playing length: { kind: 'synced', lines } when
 * timing can be trusted, else { kind: 'plain', text }, { kind: 'instrumental' }, or null.
 */
export function lyricsFor(record, { length = 0 } = {}) {
  if (!record) return null;
  if (record.instrumental) return { kind: 'instrumental' };
  const timed = parseLrc(record.syncedLyrics);
  const fits = !length || !record.duration || Math.abs(record.duration - length) <= LENGTH_SLACK;
  if (timed.length && fits) return { kind: 'synced', lines: timed };
  const text = String(record.plainLyrics || timed.map((line) => line.text).join('\n')).trim();
  return text ? { kind: 'plain', text } : null;
}

/** How long LRCLIB said to wait (Retry-After seconds, plus up to 30% jitter), in ms; at least 2 s. */
export function retryDelay(header, random = Math.random()) {
  const seconds = Number(header);
  const base = Number.isFinite(seconds) && seconds > 0 ? seconds : 2;
  return Math.round(base * (1 + 0.3 * random) * 1000);
}
