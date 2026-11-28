// Episodes in X-Ray: every season and episode of the series a tile plays, from TVmaze, and the
// address of any episode on the same site. Here without the page so it can be tested.
// Plan and hand-off notes: notes/plans/episodes.md.

const TVMAZE = 'https://api.tvmaze.com';
export const episodesUrl = (showId) => `${TVMAZE}/shows/${showId}/episodes`;
export const lookupImdbUrl = (imdb) => `${TVMAZE}/lookup/shows?imdb=${encodeURIComponent(imdb)}`;
/** The same answer as X-Ray's name search (cast, next and previous episode embedded), by TVmaze id. */
export const showByIdUrl = (id) => `${TVMAZE}/shows/${id}?embed[]=cast&embed[]=nextepisode&embed[]=previousepisode`;
/** A show's IMDb id from its TMDB TV number (Atlantic's), through Wikidata. */
export const imdbByTmdbTvQuery = (tmdb) => `SELECT ?imdb WHERE { ?s wdt:P4983 "${String(tmdb).replace(/\D/g, '')}"; wdt:P345 ?imdb. } LIMIT 1`;
export const parseImdb = (answer) => answer?.results?.bindings?.[0]?.imdb?.value?.match(/^tt\d+$/)?.[0] || '';

const plain = (html) => String(html || '').replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();

/** TVmaze's episode list → [{ season, episodes: [{ season, number, name, airdate, airstamp, image, summary, runtime }] }]. Specials left out. */
export function parseEpisodes(answer) {
  const seasons = new Map();
  for (const ep of Array.isArray(answer) ? answer : []) {
    if (!Number.isInteger(ep?.season) || ep.season < 1 || !Number.isInteger(ep?.number) || ep.number < 1) continue;
    const list = seasons.get(ep.season) ?? [];
    list.push({
      season: ep.season,
      number: ep.number,
      name: ep.name || `Episode ${ep.number}`,
      airdate: ep.airdate || '',
      airstamp: ep.airstamp || '',
      image: ep.image?.medium || ep.image?.original || '',
      summary: plain(ep.summary),
      runtime: Number(ep.runtime) || 0,
    });
    seasons.set(ep.season, list);
  }
  return [...seasons.entries()].sort((a, b) => a[0] - b[0])
    .map(([season, episodes]) => ({ season, episodes: episodes.sort((a, b) => a.number - b.number) }));
}

/**
 * How an episode shows, given the one the tile is on: 'watching', 'watched' (before it), 'upcoming'
 * (not aired yet: can't be opened) or ''.
 */
export function markOf(ep, current, now = Date.now()) {
  const aired = ep.airstamp ? Date.parse(ep.airstamp) <= now : ep.airdate ? Date.parse(`${ep.airdate}T23:59:59`) <= now : true;
  if (!aired) return 'upcoming';
  if (!current) return '';
  if (ep.season === current.season && ep.number === current.episode) return 'watching';
  if (ep.season < current.season || (ep.season === current.season && ep.number < current.episode)) return 'watched';
  return '';
}

/**
 * The same site's address for another episode, from the address of the one playing: Atlantic's
 * /watch/<id>/<season>/<episode>, ?season=&episode= (or ?s=&e=), and S01E02 in the path. '' when the
 * address doesn't say which episode it is (that site can't be switched).
 */
export function episodeLink(address, season, number) {
  let url;
  try { url = new URL(address); } catch { return ''; }
  const path = url.pathname.match(/^(.*\/(?:watch|tv|embed\/tv)\/\d+)\/(\d{1,3})\/(\d{1,4})(\/?)$/);
  if (path) { url.pathname = `${path[1]}/${season}/${number}${path[4]}`; return url.href; }
  for (const [s, e] of [['season', 'episode'], ['s', 'e']]) {
    if (url.searchParams.has(s) && url.searchParams.has(e)) {
      url.searchParams.set(s, String(season));
      url.searchParams.set(e, String(number));
      return url.href;
    }
  }
  const code = url.pathname.match(/s(\d{1,2})([ ._-]?)e(\d{1,3})(?!\d)/i);
  if (code) {
    const pad = (n, like) => String(n).padStart(like.length, '0');
    url.pathname = url.pathname.replace(code[0], `${code[0][0]}${pad(season, code[1])}${code[2]}${code[0][code[1].length + 1 + code[2].length]}${pad(number, code[3])}`);
    return url.href;
  }
  return '';
}

/** "Thu, Dec 5" (or "Dec 5, 2024" for another year). */
export function airText(airdate, now = new Date()) {
  if (!airdate) return '';
  const day = new Date(`${airdate}T12:00`);
  if (Number.isNaN(day.getTime())) return '';
  return day.getFullYear() === now.getFullYear()
    ? day.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
    : day.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}
