// On Screen: the films, series, documentaries and concert films an artist appears in, from the
// TMDB person page already used by Find a person. Pure parsing and matching; the page supplies
// the HTML and decides how to play or find a title.
//
// The TMDB page's "Known For" shelf is curated, so it has posters and avoids talk-show noise.
// Its acting credits table supplies the year and role for the same movie/TV id.

export const READER = 'https://r.jina.ai/';
export const CREDITS_TTL = 7 * 24 * 60 * 60 * 1000;
export const PERSON_TTL = 90 * 24 * 60 * 60 * 1000;

// Known solo artists whose TMDB page is under a real name or whose name is ambiguous. One-time
// picks for anyone else are stored by the page.
export const ON_SCREEN_IDS = {
  weeknd: 1549008,
  'childish gambino': 119589,
  drake: 197315,
  'bad bunny': 2550161,
  'michael jackson': 82702,
  'lil wayne': 95353,
  akon: 214839,
  'tory lanez': 2526131,
  'yung bleu': 4407751,
  vegedream: 3552085,
  'morgan wallen': 2190465,
  'young dolph': 3859479,
};

// Bands with no single TMDB person. Never show a member as if they were the band.
export const ON_SCREEN_BANDS = new Set(['fall out boy', 'nickelback']);

const clean = (value) => String(value ?? '').replace(/\s+/g, ' ').trim();
const plain = (value) => clean(String(value || '')
  .replace(/<[^>]+>/g, ' ')
  .replace(/\s+([,.;:!?])/g, '$1')
  .replace(/&amp;/g, '&')
  .replace(/&#39;|&apos;/g, "'")
  .replace(/&quot;/g, '"')
  .replace(/&nbsp;/g, ' ')
  .replace(/&lt;/g, '<')
  .replace(/&gt;/g, '>'));
const keyOf = (value) => clean(value).toLocaleLowerCase()
  .normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
  .replace(/&/g, ' and ')
  .replace(/^the /, '')
  .replace(/[^a-z0-9]+/g, ' ')
  .trim();

export const onScreenKey = (name) => keyOf(name);
export const personPageUrl = (id) => `${READER}https://www.themoviedb.org/person/${id}`;

const posterUrl = (url) => String(url || '')
  .replace(/\/t\/p\/w\d+_and_h\d+(?:_face)?\//, '/t/p/w300_and_h450_face/');

const typeOf = (path) => (path === 'tv' ? 'show' : 'film');

/** The curated Known For shelf: [{ id, type: 'film'|'show', title, poster }]. */
export function parseKnownFor(html) {
  const text = String(html || '');
  const start = text.search(/<div[^>]+id="known_for"/i);
  if (start < 0) return [];
  const section = text.slice(start);
  const scroller = section.search(/<div[^>]+id="known_for_scroller"/i);
  const body = scroller >= 0 ? section.slice(scroller) : section;
  const items = [];
  const seen = new Set();
  for (const chunk of body.split(/<li\b/i).slice(1)) {
    const link = chunk.match(/href="\/(movie|tv)\/(\d+)-/i);
    if (!link) continue;
    const type = typeOf(link[1].toLowerCase());
    const id = Number(link[2]);
    if (!Number.isInteger(id) || id <= 0 || seen.has(`${type}:${id}`)) continue;
    const title = plain(chunk.match(/<bdi>([\s\S]*?)<\/bdi>/i)?.[1] || '')
      || plain(chunk.match(/<img[^>]+alt="([^"]+)"/i)?.[1] || '');
    if (!title) continue;
    const poster = posterUrl(chunk.match(/<img[^>]+src="([^"]+)"/i)?.[1] || '');
    seen.add(`${type}:${id}`);
    items.push({ id, type, title, poster });
    if (items.length >= 8) break;
  }
  return items;
}

/** The acting credits table: a map of "type:id" to the year and role. */
export function parseActingCredits(html) {
  const text = String(html || '');
  const map = new Map();
  // The acting table nests a credit_group table inside each year row, so a plain non-greedy
  // </table> would stop after the first group. Walk the outer table's nesting to its real end.
  for (const marker of text.matchAll(/data-department="Acting"/gi)) {
    const open = text.lastIndexOf('<table', marker.index);
    const start = open >= 0 ? open : marker.index;
    let depth = 0;
    let end = text.length;
    for (const tag of text.slice(start).matchAll(/<\/?table\b[^>]*>/gi)) {
      if (tag[0][1] === '/') depth -= 1;
      else depth += 1;
      if (depth === 0) { end = start + tag.index + tag[0].length; break; }
    }
    const block = text.slice(start, end);
    for (const row of block.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)) {
      const line = row[1];
      const link = line.match(/href="\/(movie|tv)\/(\d+)-/i);
      if (!link) continue;
      const yearMatch = line.match(/<td[^>]*class="year"[^>]*>([\s\S]*?)<\/td>/i);
      const year = Number(plain(yearMatch?.[1] || '').replace(/[^\d]/g, '')) || 0;
      const role = plain(line.match(/<span[^>]*class="character"[^>]*>([\s\S]*?)<\/span>/i)?.[1] || '');
      const key = `${typeOf(link[1].toLowerCase())}:${Number(link[2])}`;
      if (!map.has(key)) map.set(key, { year, role });
    }
  }
  return map;
}

/** Known For with the credits table's year/role merged in. No Known For means no section. */
export function onScreenCredits(html) {
  const known = parseKnownFor(html);
  if (!known.length) return [];
  const credits = parseActingCredits(html);
  return known.map((item) => {
    const found = credits.get(`${item.type}:${item.id}`) || {};
    return { ...item, year: Number(found.year) || 0, role: found.role || '' };
  });
}

/**
 * The person for an artist from TMDB people results. One exact name is automatic; several exact
 * names, or no exact name, need the one-time picker.
 */
export function pickArtistPerson(candidates = [], artist = '') {
  const want = onScreenKey(artist);
  const exact = (Array.isArray(candidates) ? candidates : []).filter((person) => onScreenKey(person.name) === want);
  if (exact.length === 1) return { person: exact[0] };
  const pool = exact.length > 1 ? exact : (Array.isArray(candidates) ? candidates : []);
  return pool.length ? { candidates: pool.slice(0, 3) } : null;
}

/** What a card should do. A saved title plays; an unknown trailer becomes Trailer and falls back to Find. */
export function creditAction({ saved = false, trailer = null } = {}) {
  if (saved) return 'play';
  if (trailer === false) return 'find';
  return 'trailer';
}

export const trailerSearchUrl = (credit) => `${READER}https://www.youtube.com/results?search_query=${encodeURIComponent(`${credit.title}${credit.year ? ` ${credit.year}` : ''} official trailer`)}`;

const words = (value) => keyOf(value).split(' ').filter((word) => word.length > 1);
const NOT_TRAILER = /\b(review|reaction|reacts?|explained|ending|theory|theories|recap|breakdown|easter eggs?|honest|pitch meeting|parody|fan ?made|edit|tiktok|shorts?|full movie|clip)\b/i;

/** The first official trailer/teaser in a YouTube search page whose title names this credit. */
export function pickTrailer(text, credit) {
  const want = words(credit.title);
  const year = String(credit.year || '');
  const seen = new Set();
  const fits = [];
  for (const match of String(text || '').matchAll(/\[([^\]]{3,180})\]\(https:\/\/www\.youtube\.com\/watch\?v=([A-Za-z0-9_-]{11})/g)) {
    const label = match[1];
    const id = match[2];
    if (seen.has(id) || NOT_TRAILER.test(label) || !/\b(trailer|teaser)\b/i.test(label)) continue;
    const have = new Set(words(label));
    if (!want.length || !want.every((word) => have.has(word))) continue;
    if (year && !label.includes(year) && !/\bofficial\b/i.test(label)) continue;
    seen.add(id);
    fits.push({ id, official: /\bofficial\b/i.test(label) });
  }
  return (fits.find((fit) => fit.official) || fits[0])?.id || '';
}
