// Music Tuner: custom radio stations built from artists you pick — familiar songs or deep cuts,
// low/medium/high artist variety — plus the saved stations list (kept on this device, newest 12).
// Pure helpers so the choices and the queue can be tested without the page.

export const TUNER_KEY = 'multigrid.tuner.v1';
export const TUNER_POOL_KEY = 'multigrid.tunerpool.v1';
export const TUNER_MAX = 12;
export const TUNER_MAX_ARTISTS = 30;
export const TUNER_TTL = 7 * 24 * 3600 * 1000;
export const POPULAR_DEPTH = 10;
export const POOL_DEPTH = 50;
export const TUNER_RESERVE_MAX = 60;

export const SONG_MODES = [
  { id: 'familiar', label: 'Familiar', note: 'Their best-known songs first.' },
  { id: 'blend', label: 'Blend', note: 'Hits with a few deeper cuts.' },
  { id: 'discover', label: 'Discover', note: 'Deeper cuts first, hits after.' },
];
export const VARIETIES = [
  { id: 'low', label: 'Low', note: 'More songs from each artist.' },
  { id: 'medium', label: 'Medium', note: 'A few songs from each artist.' },
  { id: 'high', label: 'High', note: 'One song per artist, cycling.' },
];
export const TUNER_FILTERS = [
  { id: 'popular', label: 'Popular' },
  { id: 'deep', label: 'Deep cuts' },
];
export const VARIETY_SONGS = { low: 5, medium: 3, high: 1 };

/** Defaults: Blend, Medium, Popular. Only Popular and Deep cuts exist as filters. */
export function normalizeTunerConfig(config = {}) {
  const songMode = SONG_MODES.some((mode) => mode.id === config?.songMode) ? config.songMode : 'blend';
  const variety = VARIETIES.some((item) => item.id === config?.variety) ? config.variety : 'medium';
  const order = TUNER_FILTERS.map((item) => item.id);
  const filters = [...new Set((Array.isArray(config?.filters) ? config.filters : []).filter((id) => order.includes(id)))]
    .sort((a, b) => order.indexOf(a) - order.indexOf(b));
  return { songMode, variety, filters: filters.length ? filters : ['popular'] };
}

/** "Karol G Radio", "Karol G & Drake Radio", "A, B & C Radio", "A, B +2 Radio". */
export function tunerStationName(artists) {
  const names = (Array.isArray(artists) ? artists : []).map((name) => String(name || '').trim()).filter(Boolean);
  if (!names.length) return 'My Station';
  if (names.length === 1) return `${names[0]} Radio`;
  if (names.length === 2) return `${names[0]} & ${names[1]} Radio`;
  if (names.length === 3) return `${names[0]}, ${names[1]} & ${names[2]} Radio`;
  return `${names[0]}, ${names[1]} +${names.length - 2} Radio`;
}

/** One saved station in the shape the list expects, or null when it has no artists. */
export function cleanTunerStation(station) {
  if (!station || typeof station !== 'object') return null;
  const artists = [...new Set((Array.isArray(station.artists) ? station.artists : []).map((name) => String(name || '').trim()).filter(Boolean))]
    .slice(0, TUNER_MAX_ARTISTS);
  if (!artists.length) return null;
  const id = String(station.id || '').trim() || `tuner-${artists[0].toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
  return {
    id,
    name: String(station.name || '').trim() || tunerStationName(artists),
    artists,
    config: normalizeTunerConfig(station.config),
    at: Number(station.at) || 0,
  };
}

export function readTunerStations(raw) {
  return (Array.isArray(raw) ? raw : []).map(cleanTunerStation).filter(Boolean).slice(0, TUNER_MAX);
}

const tunerRecipe = (station) => `${station.artists.map((name) => name.toLowerCase()).sort().join('|')}|${station.config.songMode}|${station.config.variety}|${station.config.filters.join(',')}`;

/** Newest first, at most `max`. Same recipe replaces its older copy instead of repeating it. */
export function saveTunerStation(list, station, max = TUNER_MAX) {
  const clean = cleanTunerStation(station);
  const stations = (Array.isArray(list) ? list : []).map(cleanTunerStation).filter(Boolean);
  if (!clean) return stations.slice(0, max);
  const recipe = tunerRecipe(clean);
  const rest = stations.filter((other) => other.id !== clean.id && tunerRecipe(other) !== recipe);
  return [clean, ...rest].slice(0, max);
}

export function removeTunerStation(list, id) {
  return (Array.isArray(list) ? list : []).filter((station) => station && station.id !== id);
}

function interleave(a, b) {
  const out = [];
  const length = Math.max(a.length, b.length);
  for (let index = 0; index < length; index += 1) {
    if (index < a.length) out.push(a[index]);
    if (index < b.length) out.push(b[index]);
  }
  return out;
}

function acrossArtists(lists) {
  const out = [];
  const longest = Math.max(0, ...lists.map((list) => list.length));
  for (let index = 0; index < longest; index += 1) {
    for (const list of lists) if (index < list.length) out.push(list[index]);
  }
  return out;
}

const cleanSong = (song) => ({
  title: String(song?.title || '').trim(),
  artist: String(song?.artist || '').trim(),
  album: String(song?.album || '').trim(),
  cover: String(song?.cover || '').trim(),
  seconds: Math.max(0, Number(song?.seconds) || 0),
});

/** Songs for one artist in play order: popular (first 10) and deep cuts (after that) mixed by the settings. */
export function tunerArtistOrder(songs, config = {}) {
  const { songMode, filters } = normalizeTunerConfig(config);
  const seen = new Set();
  const clean = [];
  for (const song of Array.isArray(songs) ? songs : []) {
    const item = cleanSong(song);
    const key = `${item.title.toLowerCase()}|${item.artist.toLowerCase()}`;
    if (!item.title || seen.has(key)) continue;
    seen.add(key);
    clean.push(item);
    if (clean.length >= POOL_DEPTH) break;
  }
  const popular = clean.slice(0, POPULAR_DEPTH);
  const popularTitles = new Set(popular.map((song) => song.title.toLowerCase()));
  const deep = clean.slice(POPULAR_DEPTH).filter((song) => !popularTitles.has(song.title.toLowerCase()));
  const usePopular = filters.includes('popular');
  const useDeep = filters.includes('deep');
  if (songMode === 'familiar') {
    if (usePopular && useDeep) return [...popular, ...deep];
    return usePopular ? popular : deep;
  }
  if (songMode === 'discover') {
    if (useDeep && usePopular) return [...deep, ...popular];
    if (useDeep) return deep;
    // No deep cuts allowed: start a little further down the popular list instead of the very top.
    return [...popular.slice(3), ...popular.slice(0, 3)];
  }
  // Blend
  if (usePopular && useDeep) return interleave(popular, deep);
  return usePopular ? popular : deep;
}

/**
 * The station's first songs (`picks`) and the songs kept back to refill it (`reserve`), from the
 * selected artists' song lists in selection order. Both are round-robin across artists so no one
 * artist runs the station; artists with no songs in the chosen filters simply sit this station out.
 */
export function pickTunerStation(pools, config = {}) {
  const normalized = normalizeTunerConfig(config);
  const perArtist = VARIETY_SONGS[normalized.variety] || VARIETY_SONGS.medium;
  const picks = [];
  const reserve = [];
  for (const pool of Array.isArray(pools) ? pools : []) {
    const order = tunerArtistOrder(pool?.songs, normalized);
    if (!order.length) continue;
    picks.push(order.slice(0, perArtist));
    reserve.push(order.slice(perArtist));
  }
  return { picks: acrossArtists(picks), reserve: acrossArtists(reserve).slice(0, TUNER_RESERVE_MAX) };
}

/** Song key used to avoid adding the same song twice when a station grows. */
export const tunerSongKey = (song) => `${String(song?.artist || '').toLowerCase().trim()}|${String(song?.title || '').toLowerCase().trim()}`;
