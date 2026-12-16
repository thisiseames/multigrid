// "Popular on [service]" for the Home row: JustWatch's popular titles in the US for each
// streaming service, split into Movies and Shows. The daily catalog job writes popular.json;
// the page reads it without talking to JustWatch itself.

export const POPULAR_PATH = 'popular.json';
export const POPULAR_DEFAULT = { provider: 'netflix', kind: 'movies' };
export const POPULAR_STALE_MS = 48 * 60 * 60 * 1000;
export const POPULAR_KINDS = [
  { id: 'movies', label: 'Movies' },
  { id: 'shows', label: 'Shows' },
];
export const POPULAR_PROVIDER_IDS = ['netflix', 'prime', 'disney', 'max', 'hulu', 'apple', 'paramount', 'peacock', 'crunchyroll', 'starz', 'amc', 'mgm', 'discovery', 'shudder', 'britbox', 'roku', 'tubi', 'pluto'];
export const POPULAR_LIMIT = 20;

let popularCache = null;

const secureUrl = (value) => {
  if (typeof value !== 'string' || !value) return '';
  const clean = value.trim();
  return /^https:\/\//.test(clean) ? clean : '';
};

function cleanEntry(entry, index, listKind) {
  const title = String(entry?.title ?? '').trim();
  if (!title) return null;
  const rank = Number(entry?.rank);
  const year = Number(entry?.year);
  const imdb = Number(entry?.imdb);
  const rt = Number(entry?.rt);
  const votes = Number(entry?.imdbVotes);
  return {
    rank: Number.isFinite(rank) && rank > 0 ? Math.floor(rank) : index + 1,
    title,
    kind: entry?.kind === 'film' ? 'film' : entry?.kind === 'show' ? 'show' : listKind === 'movies' ? 'film' : 'show',
    year: Number.isFinite(year) && year > 0 ? Math.round(year) : 0,
    poster: secureUrl(entry?.poster),
    backdrop: secureUrl(entry?.backdrop),
    desc: String(entry?.desc ?? '').trim(),
    ...(Number.isFinite(imdb) && imdb > 0 && imdb <= 10 ? { imdb: Math.round(imdb * 10) / 10 } : {}),
    ...(Number.isFinite(votes) && votes > 0 ? { imdbVotes: votes } : {}),
    ...(Number.isInteger(rt) && rt >= 0 && rt <= 100 ? { rt } : {}),
    ...(entry?.fresh === true ? { fresh: true } : {}),
  };
}

/** Validate the job-written popular.json; missing, malformed or 48-hour-old gives null. */
export function readPopular(data, { now = Date.now() } = {}) {
  const raw = Number(data?.updated);
  const updated = raw > 0 && raw < 1e12 ? raw * 1000 : raw;
  if (!Number.isFinite(updated) || updated <= 0 || now - updated > POPULAR_STALE_MS) return null;
  const order = new Map(POPULAR_PROVIDER_IDS.map((id, index) => [id, index]));
  const providers = (Array.isArray(data?.providers) ? data.providers : [])
    .map((provider) => {
      const id = String(provider?.id ?? '').trim();
      const name = String(provider?.name ?? '').trim();
      if (!id || !name) return null;
      const movies = (Array.isArray(provider?.movies) ? provider.movies : [])
        .map((entry, index) => cleanEntry(entry, index, 'movies'))
        .filter(Boolean)
        .sort((a, b) => a.rank - b.rank)
        .slice(0, POPULAR_LIMIT);
      const shows = (Array.isArray(provider?.shows) ? provider.shows : [])
        .map((entry, index) => cleanEntry(entry, index, 'shows'))
        .filter(Boolean)
        .sort((a, b) => a.rank - b.rank)
        .slice(0, POPULAR_LIMIT);
      if (!movies.length && !shows.length) return null;
      return { id, name, icon: secureUrl(provider?.icon), movies, shows };
    })
    .filter(Boolean)
    .sort((a, b) => (order.get(a.id) ?? 99) - (order.get(b.id) ?? 99));
  if (!providers.length) return null;
  return { updated, country: String(data?.country || 'us').toLowerCase(), providers };
}

/** The titles for one service and Movies/Shows kind (empty when absent). */
export function popularList(data, providerId, kind) {
  const provider = (data?.providers ?? []).find((item) => item.id === providerId);
  if (!provider || (kind !== 'movies' && kind !== 'shows')) return [];
  return provider[kind] ?? [];
}

/** The saved service and Movies/Shows choice, made safe. */
export function popularChoice(saved) {
  const provider = POPULAR_PROVIDER_IDS.includes(saved?.provider) ? saved.provider : POPULAR_DEFAULT.provider;
  const kind = saved?.kind === 'shows' || saved?.kind === 'movies' ? saved.kind : POPULAR_DEFAULT.kind;
  return { provider, kind };
}

/** Read popular.json once per ten minutes; a missing file is retried after a minute. */
export async function loadPopular({ fetchImpl = fetch, now = Date.now(), force = false, signal } = {}) {
  const ttl = popularCache?.value ? 10 * 60 * 1000 : 60 * 1000;
  if (!force && popularCache && now - popularCache.at < ttl) return popularCache.value;
  try {
    const response = await fetchImpl(POPULAR_PATH, { cache: 'no-cache', signal });
    if (!response.ok) {
      popularCache = { at: now, value: null };
      return null;
    }
    const value = readPopular(await response.json(), { now });
    popularCache = { at: now, value };
    return value;
  } catch {
    popularCache = { at: now, value: null };
    return null;
  }
}

export function clearPopularCache() {
  popularCache = null;
}
