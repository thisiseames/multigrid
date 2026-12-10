// Film hub: one page for a film — before you press play (no spoilers), after you watch (ending explained,
// podcasts, behind the scenes, music), cast and its universe. Here without the page so it can be tested.
// Plan: notes/plans/film-hub.md.

const NUMBERS = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, ii: 2, iii: 3, iv: 4 };
// "Part Two" and "Part 2" (and "Part II") read the same.
const numerals = (text) => String(text || '').replace(/\b(part|chapter|volume|vol\.?)\s+(one|two|three|four|five|six|seven|eight|nine|ten|ii|iii|iv)\b/gi, (all, word, n) => `${word} ${NUMBERS[n.toLowerCase()]}`);
const squash = (text) => numerals(text).toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '');
/** Words for matching a title inside a longer one: "Dune: Part Two" → "duneparttwo". */
const nameKey = (name) => squash(String(name || '').replace(/\(\d{4}[^)]*\)/g, ''));

export const FINISHED_AT = 0.9;

/**
 * Where you are with a film: 'new', 'partway' or 'watched'.
 * place = { at, length } (seconds) or null; played/marked = finished here or marked in the hub.
 */
export function filmWatchState({ place = null, played = false, marked = false } = {}) {
  if (marked || played) return { state: 'watched', at: 0, length: 0 };
  if (place && place.length > 0 && place.at > 0) {
    if (place.at >= place.length * FINISHED_AT) return { state: 'watched', at: 0, length: 0 };
    return { state: 'partway', at: place.at, length: place.length };
  }
  return { state: 'new', at: 0, length: 0 };
}

/** "42 min in · 1 h 6 min left". */
export function partwayText(at, length) {
  const mins = (seconds) => Math.max(0, Math.round(seconds / 60));
  const span = (minutes) => (minutes >= 60 ? `${Math.floor(minutes / 60)} h${minutes % 60 ? ` ${minutes % 60} min` : ''}` : `${minutes} min`);
  return `${span(mins(at))} in · ${span(mins(length - at))} left`;
}

/** The films of a franchise in release order, released ones only (a sequel's recap needs a film that's out). */
const filmsInOrder = (entries) => (entries || [])
  .filter((entry) => entry?.kind === 'film')
  .slice()
  .sort((a, b) => (a.release || '9999').localeCompare(b.release || '9999'));

/** The film before this one in its franchise, or null. */
export function previousFilm(entries, currentKey) {
  const films = filmsInOrder(entries);
  const at = films.findIndex((entry) => entry.key === currentKey);
  return at > 0 ? films[at - 1] : null;
}

/** The film after this one (out or announced), or null. */
export function nextFilm(entries, currentKey) {
  const films = filmsInOrder(entries);
  const at = films.findIndex((entry) => entry.key === currentKey);
  return at >= 0 ? films[at + 1] || null : null;
}

export const recapQuery = (name, year = 0) => `${name}${year ? ` ${year}` : ''} recap`;
export const endingQuery = (name, year = 0) => `${name}${year ? ` ${year}` : ''} ending explained`;

/** Titles longer than `name` that contain it ("Dune" → "Dune: Part Two"): a video naming one is about that film. */
const longerNames = (name, others) => {
  const key = nameKey(name);
  return (others || []).map(nameKey).filter((other) => other && other !== key && other.includes(key));
};
const namesFilm = (title, name, others) => {
  const text = squash(title);
  const key = nameKey(name);
  if (!key || !text.includes(key)) return false;
  // "Dune" in "Dune Part Two Ending Explained" is the sequel, not Dune.
  return !longerNames(name, others).some((longer) => text.includes(longer));
};
/** "1:02:03" / "12:34" → seconds; 0 when unknown. */
export const durationSeconds = (text) => String(text || '').split(':').reduce((total, part) => (/^\d+$/.test(part) ? total * 60 + Number(part) : NaN), 0) || 0;
const lengthOf = (video) => Number(video?.seconds) || durationSeconds(video?.duration);
const JUNK = /\bfull (?:movie|film|story)\b|\bmovie (?:explained|recap) in \w+\b|\b(?:hindi|tamil|telugu|urdu)\b|\b(trailer|teaser|reaction|reacts?|first time watching|review|clip|scene|shorts?|#shorts|tiktok)\b/i;

/**
 * A recap of the previous film from a YouTube search ([{ id, title, channel, seconds }]): its name in the title,
 * a recap word, not a trailer or reaction, and not a recap of a later film. 3–40 minutes when the length is known.
 */
export function pickRecap(results, prev, others = []) {
  if (!prev?.title) return null;
  const words = /\b(recap|story so far|summary|summari[sz]ed|explained in \d+|catch up|before you watch)\b/i;
  const fits = (results || []).filter((video) => video?.id && video.title && words.test(video.title)
    && !/\b(trailer|teaser|reaction|reacts?)\b/i.test(video.title)
    && namesFilm(video.title, prev.title, others)
    && (!lengthOf(video) || (lengthOf(video) >= 180 && lengthOf(video) <= 2400)));
  return fits[0] || null;
}

/**
 * Ending explained / breakdown videos for this film: its name (not a sequel's) in the title, an ending or
 * breakdown word, no trailers, reactions or reviews. One per channel, up to `max`.
 */
export function pickEndings(results, film, others = [], max = 3) {
  const words = /\b(ending|explained|explain|breakdown|easter eggs|analysis|things you missed)\b/i;
  const out = [];
  const channels = new Set();
  for (const video of results || []) {
    if (!video?.id || !video.title || !words.test(video.title) || JUNK.test(video.title)) continue;
    if (!namesFilm(video.title, film.name, others)) continue;
    if (lengthOf(video) && lengthOf(video) < 120) continue;
    const channel = squash(video.channel);
    if (channel && channels.has(channel)) continue;
    channels.add(channel);
    out.push(video);
    if (out.length >= max) break;
  }
  return out;
}

export const filmPodcastQuery = (name, year = 0) => `${name}${year ? ` ${year}` : ''} movie`;

/**
 * Podcast episodes about the film (normalizeEpisode results): the film's name (not a sequel's) in the title,
 * published on or after its release (minus a week for early screenings), one per show, up to `max`.
 */
export function pickFilmPodcasts(episodes, film, { release = '', others = [], max = 3 } = {}) {
  const from = (Date.parse(release || '') || Date.UTC(Number(film.year) || 1900, 0, 1)) - 7 * 86400000;
  const out = [];
  const shows = new Set();
  for (const ep of episodes || []) {
    if (!ep?.title || !ep.audio) continue;
    if (!namesFilm(ep.title, film.name, others)) continue;
    if (ep.time && ep.time < from) continue;
    if (/\b(trailer|teaser|preview|patreon)\b/i.test(ep.title)) continue;
    // One per show, and the same episode in two feeds once.
    if (shows.has(ep.source) || shows.has(squash(ep.title))) continue;
    shows.add(ep.source);
    shows.add(squash(ep.title));
    out.push(ep);
    if (out.length >= max) break;
  }
  return out;
}

/** The set-up for "Before you press play": the summary up to its plot-giving part, about two sentences. */
export function setupText(summary, max = 360) {
  const sentences = String(summary || '').replace(/\s+/g, ' ').match(/[^.!?]+[.!?]+(\s|$)/g) || [];
  let out = '';
  for (const sentence of sentences) {
    if (out && out.length + sentence.length > max) break;
    out += sentence;
  }
  return out.trim();
}

/* Marked as watched in the hub, kept on this device: { [filmKey]: savedAt }. */
const MARK_KEY = 'multigrid.filmhub.v1';
const readMarks = () => {
  try { const all = JSON.parse(localStorage.getItem(MARK_KEY) || '{}'); return all && typeof all === 'object' ? all : {}; } catch { return {}; }
};
export const isMarkedWatched = (key) => Boolean(key && readMarks()[key]);
export function markWatched(key, on = true) {
  if (!key) return;
  const all = readMarks();
  if (on) all[key] = Date.now(); else delete all[key];
  try { localStorage.setItem(MARK_KEY, JSON.stringify(all)); } catch { /* not kept */ }
}
