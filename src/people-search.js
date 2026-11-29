// Find an actor, director or creator by name. TMDB's public people search is read through the
// same r.jina.ai reader the title search uses; the existing X-Ray person page then loads the
// profile from Wikidata/Wikipedia. No key, account or server.

const READER = 'https://r.jina.ai/';
const SEARCH = 'https://www.themoviedb.org/search/person?query=';
const TTL = 10 * 60 * 1000;
const cache = new Map();
const inflight = new Map();

const clean = (value) => String(value || '')
  .replace(/\[!\[[^\]]*\]\([^)]*\)\]\([^)]*\)/g, ' ')
  .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
  .replace(/\s+/g, ' ')
  .replace(/"\)$/, '')
  .trim();

const cleanHtml = (value) => clean(String(value || '')
  .replace(/<[^>]+>/g, ' ')
  .replace(/\s+([,.;:!?])/g, '$1')
  .replace(/&amp;/g, '&')
  .replace(/&#39;|&apos;/g, "'")
  .replace(/&quot;/g, '"')
  .replace(/&nbsp;/g, ' ')
  .replace(/&lt;/g, '<')
  .replace(/&gt;/g, '>'));

const faceUrl = (url) => String(url || '').replace(/\/t\/p\/w90_and_h90_face\//, '/t/p/w185_and_h185_face/');

/** People in a TMDB people search page, in the order TMDB ranks them. */
export function parseTmdbPeople(markdown) {
  const text = String(markdown || '');
  if (!text) return [];
  const photos = new Map();
  for (const match of text.matchAll(/\[!\[[^\]]*\]\(([^)]+)\)\]\(https:\/\/www\.themoviedb\.org\/person\/(\d+)-[^)]+\)/g)) {
    const id = Number(match[2]);
    if (Number.isInteger(id) && !photos.has(id)) photos.set(id, faceUrl(match[1]));
  }
  const links = [...text.matchAll(/^\[([^\]]+)\]\(https:\/\/www\.themoviedb\.org\/person\/(\d+)-[^)]*\)/gm)];
  const items = [];
  const seen = new Set();
  for (let index = 0; index < links.length; index += 1) {
    const match = links[index];
    const id = Number(match[2]);
    if (!Number.isInteger(id) || id <= 0 || seen.has(id)) continue;
    const next = links[index + 1]?.index ?? text.length;
    const tail = text.slice(match.index + match[0].length, next);
    const line = tail.match(/^\s*([A-Za-z ]+) •\s*(.*)$/m);
    const name = clean(match[1]);
    if (!name) continue;
    seen.add(id);
    items.push({
      id,
      name,
      photo: photos.get(id) || '',
      department: clean(line?.[1] || ''),
      knownFor: clean(line?.[2] || '').slice(0, 180),
    });
    if (items.length >= 8) break;
  }
  return items;
}

/** People in TMDB's person-search HTML, which is the reliable route: the Markdown reader
    can drop the People section and keep only the TV/film cards. */
export function parseTmdbPeopleHtml(html) {
  const text = String(html || '');
  const start = text.search(/<div[^>]+id="person_results"/i);
  if (start < 0) return [];
  const section = text.slice(start);
  const chunks = section.split(/<div class="item profile list_item">/i).slice(1);
  const items = [];
  const seen = new Set();
  for (const chunk of chunks) {
    const href = chunk.match(/href="\/person\/(\d+)-[^"]*"/i);
    if (!href) continue;
    const id = Number(href[1]);
    if (!Number.isInteger(id) || id <= 0 || seen.has(id)) continue;
    const nameHtml = chunk.match(/<p class="name">[\s\S]*?<a[^>]*>([\s\S]*?)<\/a>/i)?.[1]
      ?? chunk.match(/\btitle="([^"]+)"/i)?.[1];
    const name = cleanHtml(nameHtml);
    if (!name) continue;
    const photo = faceUrl(chunk.match(/<img[^>]+src="([^"]+)"/i)?.[1] || '');
    const sub = cleanHtml(chunk.match(/<p class="sub">([\s\S]*?)<\/p>/i)?.[1] || '');
    const [department = '', ...known] = sub.split('•').map((part) => part.trim());
    seen.add(id);
    items.push({
      id,
      name,
      photo,
      department,
      knownFor: known.join(' • ').slice(0, 180),
    });
    if (items.length >= 8) break;
  }
  return items;
}

export async function searchTmdbPeople(query, { fetchImpl = fetch } = {}) {
  const text = String(query || '').trim();
  if (text.length < 2) return { items: [], failed: false };
  const key = text.toLocaleLowerCase();
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < TTL) return { items: hit.items.map((item) => ({ ...item })), failed: false };
  if (inflight.has(key)) return inflight.get(key);
  const asked = (async () => {
    const url = `${READER}${SEARCH}${encodeURIComponent(text)}`;
    let items = [];
    let answered = false;
    // Ask for the HTML first. The Markdown reader can leave out the People section and
    // return only the TV/film cards, which is why established names came back empty.
    for (const html of [true, false]) {
      try {
        const response = await fetchImpl(url, {
          cache: 'no-store',
          ...(html ? { headers: { 'x-respond-with': 'html' } } : {}),
        });
        if (!response.ok) continue;
        answered = true;
        const page = await response.text();
        items = html ? parseTmdbPeopleHtml(page) : parseTmdbPeople(page);
        if (items.length) break;
      } catch {
        // Try the other route before giving up.
      }
    }
    if (!answered) return { items: [], failed: true };
    cache.set(key, { at: Date.now(), items });
    return { items: items.map((item) => ({ ...item })), failed: false };
  })().finally(() => inflight.delete(key));
  inflight.set(key, asked);
  return asked;
}
