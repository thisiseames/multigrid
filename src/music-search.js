// Music search: matching the local library and reading YouTube song, Deezer artist and
// MusicBrainz album answers. Pure helpers; the network lives in app.js. Free, no keys.

export const MUSIC_SEARCH_TTL = 10 * 60 * 1000;
export const MB = 'https://musicbrainz.org/ws/2';
export const READER = 'https://r.jina.ai/';

/** Case, accents and punctuation aside: "Beyoncé" → "beyonce". */
export const normSearch = (text) => String(text ?? '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

/**
 * How well one piece of text matches the query: 4 exact, 3 starts with it, 2 a word starts
 * with it, 1 only contains it partway in, 0 not at all.
 */
export function matchScore(text, query) {
  const t = normSearch(text);
  const q = normSearch(query);
  if (!t || !q) return 0;
  if (t === q) return 4;
  if (t.startsWith(q)) return 3;
  if (t.split(' ').some((word) => word.startsWith(q))) return 2;
  if (t.includes(q)) return 1;
  return 0;
}

const bestScore = (texts, query) => Math.max(0, ...texts.map((text) => matchScore(text, query)));

/** Items that match, best first (ties keep their order), at most `limit`. `textOf` may return one string or a list. */
export function rankMatches(items, query, textOf = (item) => item?.title, limit = 12) {
  const list = Array.isArray(items) ? items : [];
  const out = [];
  for (let index = 0; index < list.length; index += 1) {
    const item = list[index];
    const raw = textOf(item);
    const texts = (Array.isArray(raw) ? raw : [raw]).map((text) => String(text ?? ''));
    const score = bestScore(texts, query);
    if (score > 0) out.push({ item, index, score });
  }
  return out.sort((a, b) => b.score - a.score || a.index - b.index).slice(0, Math.max(0, limit)).map((entry) => entry.item);
}

/**
 * Your library for a query: artists by name; albums and saved songs by title or artist,
 * plus the whole "artist title" phrase so a typed name finds them too.
 */
export function searchLocal({ artists = [], albums = [], songs = [] } = {}, query, { limit = 12 } = {}) {
  return {
    artists: rankMatches(artists, query, (item) => [item?.name], limit),
    albums: rankMatches(albums, query, (item) => {
      const artist = item?.artist || '';
      const title = item?.title || '';
      return [title, artist, `${artist} ${title}`];
    }, limit),
    songs: rankMatches(songs, query, (item) => {
      const artist = item?.artist || '';
      const title = item?.title || '';
      return [title, artist, `${artist} ${title}`];
    }, limit),
  };
}

/** Deezer's artist search (read through r.jina.ai; answers JSON as text). */
export const deezerArtistSearchUrl = (query, limit = 12) => `${READER}https://api.deezer.com/search/artist?q=${encodeURIComponent(String(query || '').trim())}&limit=${limit}`;

/** Deezer artist search → [{ id, name, picture, fans }] in relevance order. */
export function parseArtistSearch(answer, max = 12) {
  const seen = new Set();
  const out = [];
  for (const artist of Array.isArray(answer?.data) ? answer.data : []) {
    const id = artist?.id;
    const name = String(artist?.name || '').trim();
    if (!id || !name || seen.has(id)) continue;
    seen.add(id);
    out.push({
      id,
      name,
      picture: String(artist.picture_big || artist.picture_medium || artist.picture || ''),
      fans: Number(artist.nb_fan) || 0,
    });
    if (out.length >= max) break;
  }
  return out;
}

/** MusicBrainz release-group search (direct; no key). */
export const mbAlbumSearchUrl = (query, limit = 24) => `${MB}/release-group?query=${encodeURIComponent(String(query || '').trim())}&fmt=json&limit=${limit}`;

const KINDS = { Album: 'Album', EP: 'EP', Single: 'Single' };
// Live albums, compilations, remixes, DJ mixes… are not the studio album someone is looking for.
const SECONDARY = /live|compilation|remix|mixtape|dj-mix|soundtrack|demo|interview|spokenword|audiobook/i;

/**
 * MusicBrainz release-group search results → [{ id, title, artist, kind, date, yearOnly }]
 * in MusicBrainz's relevance order, without duplicates. Padded date (YYYY → YYYY-01-01) so it sorts;
 * `yearOnly` says the answer only gave a year.
 */
export function parseAlbumSearch(answer, max = 12) {
  const list = Array.isArray(answer?.['release-groups']) ? answer['release-groups'] : [];
  const seen = new Set();
  const out = [];
  for (const group of list) {
    const id = String(group?.id || '');
    const title = String(group?.title || '').trim();
    const kind = KINDS[group?.['primary-type']] || '';
    if (!id || !title || !kind || seen.has(id)) continue;
    if ((group['secondary-types'] || []).some((type) => SECONDARY.test(String(type)))) continue;
    const credit = Array.isArray(group['artist-credit']) ? group['artist-credit'] : [];
    const artist = credit.map((part) => `${part?.name || part?.artist?.name || ''}${part?.joinphrase || ''}`).join('').trim();
    if (!artist) continue;
    const key = `${normSearch(title)}|${normSearch(artist)}`;
    if (seen.has(key)) continue;
    seen.add(id);
    seen.add(key);
    const raw = String(group['first-release-date'] || '');
    const date = raw.match(/^(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?$/);
    out.push({
      id,
      title,
      artist,
      kind,
      date: date ? `${date[1]}-${date[2] || '01'}-${date[3] || '01'}` : '',
      yearOnly: Boolean(date && !date[3]),
    });
    if (out.length >= max) break;
  }
  return out;
}

/** YouTube search results → playable songs: proper video ids, titled, each once, at most `max`. */
export function youtubeSongs(videos, max = 20) {
  const seen = new Set();
  const out = [];
  for (const video of Array.isArray(videos) ? videos : []) {
    const id = String(video?.id || '').trim();
    const title = String(video?.title || '').trim();
    if (!/^[\w-]{11}$/.test(id) || !title || seen.has(id)) continue;
    seen.add(id);
    out.push({
      id,
      title,
      channel: String(video.channel || '').trim(),
      cover: String(video.cover || ''),
      duration: String(video.duration || '').trim(),
    });
    if (out.length >= max) break;
  }
  return out;
}
