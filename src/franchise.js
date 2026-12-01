// Franchises in X-Ray: TMDB film collections, Wikidata media franchises, release/story order
// and the small verified story-order lists. Pure parsing and ordering; the page supplies the
// reader/Wikidata/TVmaze requests and the cache.

import { tmdbPosterUrl } from './series-search.js';

const clean = (value) => String(value ?? '').replace(/\s+/g, ' ').trim();
const titleKey = (value) => clean(value)
  .toLocaleLowerCase()
  .normalize('NFKD')
  .replace(/[^\p{L}\p{N}]+/gu, ' ')
  .replace(/^(?:the|a|an)\s+/, '')
  .trim();
const dateOf = (value) => {
  const match = clean(value).match(/\b(\d{4})-(\d{2})-(\d{2})\b/);
  return match ? `${match[1]}-${match[2]}-${match[3]}` : '';
};
const yearOf = (date) => Number(String(date || '').slice(0, 4)) || 0;
const earliest = (values) => values.map(clean).filter((value) => /^\d{4}-\d{2}-\d{2}/.test(value)).sort()[0] || '';

/** "Film: 1726", "show: 1396": one key for a franchise card. */
export const franchiseKey = (kind, id) => `${kind === 'show' ? 'show' : 'film'}:${clean(id)}`;

/** A TMDB collection id from a movie page's HTML, or ''. */
export function collectionIdFromMovieHtml(html) {
  const text = String(html || '');
  const waypoint = text.match(/collection_waypoint[\s\S]{0,700}?['"](\d{2,})['"]/)
    || text.match(/\/collection\/\{0\}[\s\S]{0,200}?['"](\d{2,})['"]/);
  if (waypoint) return waypoint[1];
  const direct = text.match(/\/collection\/(\d+)(?:[-/]|$)/);
  return direct?.[1] || '';
}

/** The first film poster on a TMDB movie page. */
export function parseMoviePoster(markdown) {
  const text = String(markdown || '');
  const image = text.match(/!\[[^\]]*\]\((https:\/\/media\.themoviedb\.org\/t\/p\/[^)]+)\)/);
  return image ? tmdbPosterUrl(image[1].replace(/\/t\/p\/[^/]+\//, '/t/p/w342/')) : '';
}

const monthDate = (text) => {
  const found = clean(text).match(/\b(January|February|March|April|May|June|July|August|September|October|November|December)\s+(\d{1,2}),\s+(\d{4})\b/);
  if (!found) return '';
  const date = new Date(`${found[1]} ${found[2]}, ${found[3]} UTC`);
  return Number.isFinite(date.getTime()) ? date.toISOString().slice(0, 10) : '';
};

/**
 * A TMDB collection page, as Markdown, into its films in release order.
 * `markdown` is the r.jina.ai answer for https://www.themoviedb.org/collection/<id>.
 */
export function parseTmdbCollection(markdown) {
  const text = String(markdown || '');
  if (!text) return null;
  const name = clean(text.match(/^##\s*\[([^\]]+)\]\(https:\/\/www\.themoviedb\.org\/collection\//m)?.[1])
    || clean(text.match(/^Title:\s*(.+)$/m)?.[1]).replace(/\s+—\s+The Movie Database.*$/i, '');
  const entries = [];
  const seen = new Set();
  const blocks = text.matchAll(/\[?!\[(?:Image \d+: )?([^\]]*)\]\((https:\/\/media\.themoviedb\.org\/t\/p\/[^)]+)\)\]\(https:\/\/www\.themoviedb\.org\/movie\/(\d+)-[^)]+\)([\s\S]*?)(?=\n\s*\[?!\[|\n### |$)/g);
  for (const block of blocks) {
    const id = clean(block[3]);
    if (!id || seen.has(id)) continue;
    seen.add(id);
    const body = block[4] || '';
    const heading = body.match(/##\s*\[([^\]]+)\]\([^)]+\)\s*([^\n]*)/);
    const title = clean(heading?.[1] || block[1] || '');
    const release = monthDate(heading?.[2] || body.match(/\b(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2},\s+\d{4}\b/)?.[0] || '');
    if (!title) continue;
    entries.push({
      key: franchiseKey('film', id),
      kind: 'film',
      tmdb: id,
      imdb: '',
      title,
      year: yearOf(release),
      release,
      poster: tmdbPosterUrl(block[2]),
      source: 'tmdb',
    });
  }
  entries.sort((a, b) => (a.release || '9999').localeCompare(b.release || '9999') || a.title.localeCompare(b.title));
  if (!name || entries.length < 2) return null;
  return { source: 'tmdb', id: '', name, entries };
}

/** The media-franchise items that contain this film/show (by Wikidata Q id or IMDb id). */
export function franchiseCandidatesQuery({ q = '', imdb = '', tmdb = '', kind = 'film' } = {}) {
  const item = /^Q\d+$/.test(q) ? `BIND(wd:${q} AS ?current)` : /^tt\d+$/.test(imdb)
    ? `?current wdt:P345 "${imdb}".`
    : /^\d+$/.test(String(tmdb))
      ? `?current wdt:${kind === 'show' ? 'P4983' : 'P4947'} "${tmdb}".`
      : '';
  if (!item) return '';
  return `SELECT ?franchise ?franchiseLabel WHERE {
  ${item}
  # The franchise lists it as a part, or it names the franchise it belongs to (P8345, e.g. The Walking Dead).
  { ?franchise wdt:P31 wd:Q196600; wdt:P527+ ?current. } UNION { ?current wdt:P8345 ?franchise. }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "en,mul". }
} LIMIT 10`;
}

/** Every film/show below a Wikidata media franchise, with its playable TMDB id and date. */
export function franchisePartsQuery(franchise) {
  const id = /^Q\d+$/.test(String(franchise || '')) ? franchise : '';
  if (!id) return '';
  return `SELECT ?part ?partLabel ?movie ?tv ?imdb ?release ?start WHERE {
  { wd:${id} wdt:P527+ ?part. } UNION { ?part wdt:P8345 wd:${id}. }
  { ?part wdt:P4947 ?movie. } UNION { ?part wdt:P4983 ?tv. }
  OPTIONAL { ?part wdt:P577 ?release. }
  OPTIONAL { ?part wdt:P580 ?start. }
  OPTIONAL { ?part wdt:P345 ?imdb. }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "en,mul". }
} LIMIT 500`;
}

export function parseFranchiseCandidates(answer) {
  const out = new Map();
  for (const row of answer?.results?.bindings ?? []) {
    const id = String(row?.franchise?.value || '').match(/Q\d+$/)?.[0] || '';
    const name = clean(row?.franchiseLabel?.value);
    if (id && !out.has(id)) out.set(id, { id, name: name && !/^Q\d+$/.test(name) ? name : 'Franchise' });
  }
  return [...out.values()];
}

/** Pairs the dated rows of franchisePartsQuery into one entry per film/show. */
export function parseFranchiseParts(answer) {
  const found = new Map();
  for (const row of answer?.results?.bindings ?? []) {
    const film = clean(row?.movie?.value);
    const show = clean(row?.tv?.value);
    if (!film && !show) continue;
    const kind = film ? 'film' : 'show';
    const tmdb = film || show;
    const key = franchiseKey(kind, tmdb);
    const current = found.get(key) || {
      key, kind, tmdb, imdb: '', title: '', year: 0, release: '', poster: '', source: 'wikidata',
    };
    const label = clean(row?.partLabel?.value);
    if (!current.title && label && !/^Q\d+$/.test(label)) current.title = label;
    if (!current.imdb) current.imdb = clean(row?.imdb?.value).match(/^tt\d+$/)?.[0] || '';
    const date = earliest([row?.release?.value, row?.start?.value]);
    if (date && (!current.release || date < current.release)) {
      current.release = date;
      current.year = yearOf(date);
    }
    found.set(key, current);
  }
  return [...found.values()];
}

/** The small checked story orders. Titles are matched after normalising punctuation and case. */
export const STORY_ORDER = {
  // Star Wars (Q462), films only.
  Q462: [
    'Star Wars: Episode I – The Phantom Menace',
    'Star Wars: Episode II – Attack of the Clones',
    'Star Wars: Episode III – Revenge of the Sith',
    'Solo: A Star Wars Story',
    'Rogue One: A Star Wars Story',
    'Star Wars: Episode IV – A New Hope',
    'Star Wars: Episode V – The Empire Strikes Back',
    'Star Wars: Episode VI – Return of the Jedi',
    'Star Wars: Episode VII – The Force Awakens',
    'Star Wars: Episode VIII – The Last Jedi',
    'Star Wars: Episode IX – The Rise of Skywalker',
  ],
  // Marvel Cinematic Universe (Q642878), films only.
  Q642878: [
    'Captain America: The First Avenger',
    'Captain Marvel',
    'Iron Man',
    'Iron Man 2',
    'The Incredible Hulk',
    'Thor',
    'The Avengers',
    'Iron Man 3',
    'Thor: The Dark World',
    'Captain America: The Winter Soldier',
    'Guardians of the Galaxy',
    'Guardians of the Galaxy Vol. 2',
    'Avengers: Age of Ultron',
    'Ant-Man',
    'Captain America: Civil War',
    'Black Widow',
    'Black Panther',
    'Spider-Man: Homecoming',
    'Doctor Strange',
    'Thor: Ragnarok',
    'Ant-Man and the Wasp',
    'Avengers: Infinity War',
    'Avengers: Endgame',
    'Spider-Man: Far From Home',
    'Shang-Chi and the Legend of the Ten Rings',
    'Eternals',
    'Spider-Man: No Way Home',
    'Doctor Strange in the Multiverse of Madness',
    'Thor: Love and Thunder',
    'Black Panther: Wakanda Forever',
    'Ant-Man and the Wasp: Quantumania',
    'Guardians of the Galaxy Vol. 3',
    'The Marvels',
    'Deadpool & Wolverine',
    'Captain America: Brave New World',
    'Thunderbolts*',
    'The Fantastic Four: First Steps',
    'Spider-Man: Brand New Day',
  ],
  // Fast & Furious (Q1576873), films only.
  Q1576873: [
    'The Fast and the Furious',
    '2 Fast 2 Furious',
    'The Fast and the Furious: Tokyo Drift',
    'Fast & Furious',
    'Fast Five',
    'Fast & Furious 6',
    'Furious 7',
    'The Fate of the Furious',
    'F9',
    'Fast X',
  ],
  // Breaking Bad (Q113461786), the mixed series/film franchise.
  Q113461786: [
    'Slippin\' Jimmy',
    'Better Call Saul',
    'Breaking Bad',
    'El Camino: A Breaking Bad Movie',
  ],
};

const ALIASES = {
  'star wars': 'star wars episode iv a new hope',
  'star wars episode iv a new hope': 'star wars episode iv a new hope',
  'f9 the fast saga': 'f9',
  'fast furious 6': 'fast furious 6',
  'furious 6': 'fast furious 6',
  'the fast and the furious tokyo drift': 'the fast and the furious tokyo drift',
  'tokyo drift': 'the fast and the furious tokyo drift',
};

const keyOfTitle = (title) => {
  const key = titleKey(title);
  return ALIASES[key] || key;
};

/**
 * The entry list in the selected order, or null when the story list is incomplete.
 * Future entries follow the checked list in release order, so a new film never invents an order.
 */
export function orderFranchise(entries, franchiseId, mode = 'release') {
  const list = [...(Array.isArray(entries) ? entries : [])];
  list.sort((a, b) => (a.release || '9999').localeCompare(b.release || '9999') || a.title.localeCompare(b.title));
  if (mode !== 'story') return list;
  const order = STORY_ORDER[franchiseId];
  if (!Array.isArray(order) || !order.length) return null;
  const byTitle = new Map();
  for (const entry of list) {
    const key = keyOfTitle(entry.title);
    if (key && !byTitle.has(key)) byTitle.set(key, entry);
  }
  const story = [];
  const used = new Set();
  for (const title of order) {
    const entry = byTitle.get(keyOfTitle(title));
    if (!entry || used.has(entry.key)) continue;
    story.push(entry);
    used.add(entry.key);
  }
  const released = list.filter((entry) => !isFuture(entry));
  if (released.some((entry) => !used.has(entry.key))) return null;
  const future = list.filter((entry) => isFuture(entry));
  return [...story, ...future];
}

export function hasStoryOrder(franchiseId, entries = []) {
  return Boolean(orderFranchise(entries, franchiseId, 'story'));
}

export const isFuture = (entry) => {
  const date = entry?.release;
  return Boolean(date && date > new Date().toISOString().slice(0, 10));
};

export function nextEntry(entries, key) {
  const at = (Array.isArray(entries) ? entries : []).findIndex((entry) => entry.key === key);
  return at >= 0 ? entries[at + 1] || null : null;
}

/** A card's visible state; the page supplies the current key and the stored progress text. */
export function franchiseState(entry, { currentKey = '', progress = '', watched = false } = {}) {
  if (!entry) return '';
  if (entry.key === currentKey) return 'This one';
  if (isFuture(entry)) return `Coming ${shortDate(entry.release)}`;
  if (watched) return 'Watched';
  return progress || 'Not started';
}

export function shortDate(date) {
  const value = String(date || '');
  if (!/^\d{4}-\d{2}-\d{2}/.test(value)) return '';
  return new Date(`${value.slice(0, 10)}T12:00:00`).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });
}
