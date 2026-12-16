// Fans also like (Music): artists similar to yours that you don't have yet, with their pictures and top songs.
// ListenBrainz labs (similar artists by MusicBrainz id) and Deezer's public API (pictures, fans, top songs), both
// free with no key, read through r.jina.ai. Here without the page so it can be tested.
// Plan and hand-off notes: notes/plans/fans-also-like.md.

export const READER = 'https://r.jina.ai/';
export const READER_HEADERS = { 'X-Return-Format': 'text' };
const LB_ALGORITHM = 'session_based_days_7500_session_300_contribution_5_threshold_10_limit_100_filter_True_skip_30';
export const similarUrl = (mbid) => `${READER}https://labs.api.listenbrainz.org/similar-artists/json?artist_mbids=${encodeURIComponent(mbid)}&algorithm=${LB_ALGORITHM}`;
export const deezerSearchUrl = (name) => `${READER}https://api.deezer.com/search/artist?q=${encodeURIComponent(String(name).trim())}&limit=5`;
/** Deezer's related artists (fast, and knows artists ListenBrainz has no data for). */
export const deezerRelatedUrl = (id) => `${READER}https://api.deezer.com/artist/${encodeURIComponent(id)}/related?limit=20`;
export const deezerTopUrl = (id, limit = 5) => `${READER}https://api.deezer.com/artist/${encodeURIComponent(id)}/top?limit=${limit}`;

const norm = (text) => String(text || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/&/g, ' and ').replace(/\$/g, 's').replace(/[^a-z0-9]+/g, ' ').trim();

/** The reader answers with the JSON as text: parse it, or null. */
export function readJson(text) {
  try { return JSON.parse(String(text || '').replace(/^[^[{]*/, '')); } catch { return null; }
}

/** ListenBrainz's answer → [{ mbid, name, comment, score }], best first. */
export function parseSimilar(answer) {
  return (Array.isArray(answer) ? answer : [])
    .filter((row) => row?.artist_mbid && row?.name)
    .map((row) => ({ mbid: row.artist_mbid, name: row.name, comment: row.comment || '', score: Number(row.score) || 0 }))
    .sort((a, b) => b.score - a.score);
}

/**
 * Whether an artist is one of yours: the same name, or a comment naming yours ("formerly Kanye West" for Ye).
 * `mine` is your artists' names (MUSIC folder cards, in capitals or not).
 */
export function isMine(artist, mine) {
  const names = new Set((mine || []).map(norm));
  if (names.has(norm(artist?.name))) return true;
  const former = String(artist?.comment || '').match(/(?:formerly|previously|aka|also known as)\s+([^,;()]+)/i)?.[1];
  return Boolean(former && names.has(norm(former)));
}

/** Fans also like for one artist: up to `max` similar artists that aren't yours. */
export const fansAlsoLike = (similar, mine, max = 6) => similar.filter((artist) => !isMine(artist, mine)).slice(0, max);

/**
 * For you: artists similar to several of yours. `rows` = [{ artist: your artist's name, similar: parseSimilar(...) }].
 * Ranked by how many of yours point to them, then by summed closeness. Each: { name, mbid, because: [your names] }.
 */
function rankedForYou(rows, mine) {
  const out = new Map();
  for (const { artist, similar } of rows || []) {
    const top = (similar || []).slice(0, 25);
    const best = top[0]?.score || 1;
    for (const entry of top) {
      if (isMine(entry, mine)) continue;
      const key = norm(entry.name);
      const known = out.get(key) || { name: entry.name, mbid: entry.mbid, because: [], weight: 0 };
      if (!known.because.includes(artist)) known.because.push(artist);
      known.weight += entry.score / best;
      out.set(key, known);
    }
  }
  return [...out.values()].sort((a, b) => b.because.length - a.because.length || b.weight - a.weight);
}

const forYouResult = ({ name, mbid, because }) => ({ name, mbid, because });

/**
 * For you: artists similar to several of yours, ranked by how many of yours point to them and how close they are.
 * rows = [{ artist: your artist's name, similar: parseSimilar(...) }].
 */
export function forYou(rows, mine, max = 20) {
  return rankedForYou(rows, mine).slice(0, max).map(forYouResult);
}

/** Small deterministic shuffle so the same seed gives the same picks (a day or a "New picks" turn). */
function seededShuffle(list, seed) {
  const out = list.slice();
  let state = (Number(seed) || 0) >>> 0 || 0x9e3779b9;
  const next = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(next() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * For you, refreshed: the closest `keep` picks always stay; the rest come from a seeded shuffle of the wider
 * `pool` so the list changes from day to day (and on New picks) instead of showing the same names forever.
 */
export function forYouMix(rows, mine, { max = 16, seed = 0, pool = 48, keep = 4 } = {}) {
  const ranked = rankedForYou(rows, mine);
  const leaders = ranked.slice(0, Math.min(Math.max(0, keep), Math.max(0, max)));
  const rest = ranked.slice(leaders.length, Math.max(leaders.length, pool));
  const picked = [...leaders, ...seededShuffle(rest, seed).slice(0, Math.max(0, max - leaders.length))];
  return picked.sort((a, b) => b.because.length - a.because.length || b.weight - a.weight).map(forYouResult);
}

/** Deezer's artist search → the artist with that exact name (most fans), as { id, name, picture, fans }, or null. */
export function pickDeezer(answer, name) {
  const want = norm(name);
  const hit = (answer?.data ?? []).filter((artist) => norm(artist?.name) === want).sort((a, b) => (b.nb_fan || 0) - (a.nb_fan || 0))[0];
  return hit ? { id: hit.id, name: hit.name, picture: hit.picture_big || hit.picture_medium || '', fans: Number(hit.nb_fan) || 0 } : null;
}

/** Deezer's top songs → [{ title, artist, album, cover, seconds, preview (a 30-second clip) }]. */
export function parseTop(answer) {
  return (answer?.data ?? []).filter((track) => track?.title).map((track) => ({
    title: track.title_short || track.title,
    artist: track.artist?.name || '',
    album: track.album?.title || '',
    cover: track.album?.cover_big || track.album?.cover_medium || '',
    seconds: Number(track.duration) || 0,
    preview: /^https:\/\//.test(track.preview || '') ? track.preview : '',
  }));
}

/** "4.0M fans" / "830K fans". */
export function fansText(count) {
  const n = Number(count) || 0;
  if (n >= 1e6) return `${(n / 1e6).toFixed(1)}M fans`;
  if (n >= 1e3) return `${Math.round(n / 1e3)}K fans`;
  return n ? `${n} fans` : '';
}
