// Music listening history & recap helpers: pure functions over plain arrays/objects, kept on this device.

export const HISTORY_LIMIT = 1000;
export const HISTORY_DAYS = 365;
const DAY_MS = 24 * 60 * 60 * 1000;

/** Adds one play to the front of the log, dropping the oldest past the limit. */
export function addPlay(log, entry, limit = HISTORY_LIMIT) {
  const list = Array.isArray(log) ? log : [];
  return [entry, ...list].slice(0, Math.max(1, limit));
}

/** Drops entries older than a year and past the limit, and anything malformed. */
export function pruneHistory(log, now = Date.now(), limit = HISTORY_LIMIT) {
  return (Array.isArray(log) ? log : [])
    .filter((entry) => entry && typeof entry === 'object' && typeof entry.title === 'string' && Number.isFinite(Number(entry.at)) && now - Number(entry.at) <= HISTORY_DAYS * DAY_MS)
    .slice(0, Math.max(1, limit));
}

/** Recently played songs, newest first, each song once (its latest play). */
export function recentSongs(log, limit = 60) {
  const seen = new Set();
  const out = [];
  for (const entry of Array.isArray(log) ? log : []) {
    if (!entry || !entry.title) continue;
    const key = entry.id ? `id:${entry.id}` : `t:${entry.title}|${entry.artist || ''}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(entry);
    if (out.length >= limit) break;
  }
  return out;
}

const top = (map, limit) => [...map.values()].sort((a, b) => b.ms - a.ms || b.plays - a.plays || String(a.name || a.title).localeCompare(String(b.name || b.title))).slice(0, limit);

/** Total time, plays and top 5 artists, songs and albums in a time range [start, end). */
export function recapRange(log, start, end) {
  const artists = new Map();
  const songs = new Map();
  const albums = new Map();
  let ms = 0;
  let plays = 0;
  for (const entry of Array.isArray(log) ? log : []) {
    if (!entry || !Number.isFinite(Number(entry.at))) continue;
    const at = Number(entry.at);
    if (at < start || at >= end) continue;
    const played = Math.max(0, Number(entry.ms) || 0);
    plays += 1;
    ms += played;
    const artist = String(entry.artist || '').trim() || 'Unknown artist';
    const a = artists.get(artist) || { name: artist, ms: 0, plays: 0 };
    a.ms += played;
    a.plays += 1;
    artists.set(artist, a);
    const songKey = entry.id ? `id:${entry.id}` : `t:${entry.title}|${artist}`;
    const s = songs.get(songKey) || { id: entry.id || '', title: entry.title || 'Song', artist, cover: entry.cover || '', ms: 0, plays: 0 };
    if (entry.cover) s.cover = entry.cover;
    s.ms += played;
    s.plays += 1;
    songs.set(songKey, s);
    const albumName = String(entry.album || '').trim();
    if (albumName && albumName !== 'Music' && albumName !== 'Single' && albumName !== 'Singles') {
      const albumKey = `${artist}|${albumName}`;
      const al = albums.get(albumKey) || { name: albumName, artist, cover: entry.cover || '', ms: 0, plays: 0 };
      if (entry.cover) al.cover = entry.cover;
      al.ms += played;
      al.plays += 1;
      albums.set(albumKey, al);
    }
  }
  return { ms, plays, artists: top(artists, 5), songs: top(songs, 5), albums: top(albums, 5) };
}

/** Start of the local day. */
const startOfDay = (ts) => {
  const d = new Date(Number(ts) || Date.now());
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};
const shiftDays = (ts, days) => {
  const d = new Date(Number(ts) || Date.now());
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + days);
  return d.getTime();
};
/** Monday 00:00 of the week holding ts. */
const startOfWeek = (ts) => {
  const day = new Date(startOfDay(ts));
  return shiftDays(day.getTime(), -((day.getDay() + 6) % 7));
};
const startOfMonth = (ts) => {
  const d = new Date(Number(ts) || Date.now());
  return new Date(d.getFullYear(), d.getMonth(), 1).getTime();
};
const shiftMonths = (ts, months) => {
  const d = new Date(Number(ts) || Date.now());
  return new Date(d.getFullYear(), d.getMonth() + months, 1).getTime();
};

/** Calendar bounds for a period: current [start, end) and the previous period. Week starts Monday, local time. */
export function periodBounds(period, now = Date.now()) {
  if (period === 'month') {
    const start = startOfMonth(now);
    const end = shiftMonths(start, 1);
    const prevStart = shiftMonths(start, -1);
    return { period: 'month', start, end, prevStart, prevEnd: start };
  }
  if (period === 'year') {
    const year = new Date(Number(now) || Date.now()).getFullYear();
    return yearBounds(year);
  }
  const start = startOfWeek(now);
  const end = shiftDays(start, 7);
  return { period: 'week', start, end, prevStart: shiftDays(start, -7), prevEnd: start };
}

/** Year bounds [Jan 1, next Jan 1) and the year before. */
export function yearBounds(year) {
  const y = Number(year) || new Date().getFullYear();
  const start = new Date(y, 0, 1).getTime();
  return { period: 'year', start, end: new Date(y + 1, 0, 1).getTime(), prevStart: new Date(y - 1, 0, 1).getTime(), prevEnd: start };
}

/** The year's listening: total time, plays, top 5 artists, songs and albums (by time, then plays). */
export function recapOf(log, year) {
  const bounds = yearBounds(year);
  return { year: Number(year), ...recapRange(log, bounds.start, bounds.end) };
}

/** This week / this month / this year (or a chosen year via `now`) compared with the period before it. */
export function recapPeriod(log, period = 'week', now = Date.now()) {
  const key = period === 'month' || period === 'year' ? period : 'week';
  const bounds = periodBounds(key, now);
  const current = recapRange(log, bounds.start, bounds.end);
  const previous = recapRange(log, bounds.prevStart, bounds.prevEnd);
  return { ...current, period: key, start: bounds.start, end: bounds.end, previousMs: previous.ms, previousPlays: previous.plays };
}

/** Listening time for each day of the current week (Monday first): [{ label, start, ms, plays }]. */
export function weekBars(log, now = Date.now()) {
  const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const start = startOfWeek(now);
  const days = labels.map((label, index) => ({ label, start: shiftDays(start, index), ms: 0, plays: 0 }));
  const starts = days.map((day) => day.start);
  for (const entry of Array.isArray(log) ? log : []) {
    if (!entry || !Number.isFinite(Number(entry.at))) continue;
    const at = Number(entry.at);
    const index = starts.indexOf(startOfDay(at));
    if (index < 0) continue;
    days[index].ms += Math.max(0, Number(entry.ms) || 0);
    days[index].plays += 1;
  }
  return days;
}

/** How this period's listening time compares with the one before it. */
export function recapTrend(currentMs, previousMs) {
  const diff = Math.max(0, Number(currentMs) || 0) - Math.max(0, Number(previousMs) || 0);
  return { direction: diff > 0 ? 'up' : diff < 0 ? 'down' : 'same', ms: Math.abs(diff) };
}

/** Years that have plays, newest first; the current year always comes first. */
export function historyYears(log, currentYear) {
  const years = new Set([Number(currentYear)]);
  for (const entry of Array.isArray(log) ? log : []) {
    if (entry && Number.isFinite(Number(entry.at))) years.add(new Date(Number(entry.at)).getFullYear());
  }
  return [...years].sort((a, b) => b - a);
}

/** Whether a saved progress entry is worth a Continue card. */
export function worthContinuing(entry, now = Date.now(), { minPlayed = 15, minLeft = 15, maxAgeDays = 30 } = {}) {
  if (!entry || entry.finished) return false;
  if (!Array.isArray(entry.tracks) || !entry.tracks.some((track) => track && track.id)) return false;
  if (!(now - Number(entry.updatedAt || 0) <= maxAgeDays * DAY_MS)) return false;
  const at = Number(entry.at) || 0;
  if (at < minPlayed) return false;
  const length = Number(entry.length) || 0;
  if (length > 0 && length - at <= minLeft) return false;
  if (Array.isArray(entry.tracks) && entry.tracks.length > 1) {
    const index = Number(entry.index) || 0;
    if (index >= entry.tracks.length - 1 && length > 0 && length - at <= minLeft) return false;
  }
  return true;
}

/** The most recent unfinished context (album, list or single), or null. */
export function latestUnfinished(progress, now = Date.now(), options = {}) {
  const entries = Object.values(progress && typeof progress === 'object' ? progress : {})
    .filter((entry) => worthContinuing(entry, now, options))
    .sort((a, b) => (Number(b.updatedAt) || 0) - (Number(a.updatedAt) || 0));
  return entries[0] || null;
}

/** Overall progress (0–1) of a context entry, for its thin bar. */
export function progressFraction(entry) {
  if (!entry) return 0;
  const tracks = Array.isArray(entry.tracks) ? entry.tracks.length : 0;
  const at = Math.max(0, Number(entry.at) || 0);
  const length = Number(entry.length) || 0;
  if (tracks > 1) return Math.max(0, Math.min(1, ((Number(entry.index) || 0) + (length > 0 ? Math.min(1, at / length) : 0)) / tracks));
  return length > 0 ? Math.max(0, Math.min(1, at / length)) : 0;
}
