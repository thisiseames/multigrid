// Reading JustWatch's popular-title answers for popular.json (see build-popular.mjs). Kept apart
// so the tests can check the parsing without the network.

import { scoresOf } from './top10-rows.mjs';

/** The seven services Atlantic shows, read from JustWatch's US catalogue. */
export const POPULAR_SERVICES = [
  { id: 'netflix', name: 'Netflix', package: 'nfx', icon: '/icon/207360008/{profile}/netflix.{format}' },
  { id: 'prime', name: 'Prime Video', package: 'amp', icon: '/icon/322992749/{profile}/amazonprime.{format}' },
  { id: 'disney', name: 'Disney+', package: 'dnp', icon: '/icon/313118777/{profile}/disneyplus.{format}' },
  { id: 'max', name: 'Max', package: 'mxx', icon: '/icon/332884837/{profile}/max.{format}' },
  { id: 'hulu', name: 'Hulu', package: 'hlu', icon: '/icon/116305230/{profile}/hulu.{format}' },
  { id: 'apple', name: 'Apple TV+', package: 'atp', icon: '/icon/357333613/{profile}/appletvplus.{format}' },
  { id: 'paramount', name: 'Paramount+', package: 'pmp', icon: '/icon/242706661/{profile}/paramountplus.{format}' },
];

export const POPULAR_QUERIES = [
  { id: 'movies', type: 'MOVIE' },
  { id: 'shows', type: 'SHOW' },
];

const justWatchImage = (raw, profile, format) => {
  if (typeof raw !== 'string' || !raw) return '';
  const url = raw.startsWith('http') ? raw : `https://images.justwatch.com${raw}`;
  return url.replace('{profile}', profile).replace('{format}', format).replace(/^http:\/\//, 'https://');
};

export const popularPoster = (raw) => justWatchImage(raw, 's332', 'jpg');
export const popularBackdrop = (raw) => justWatchImage(raw, 's1440', 'jpg');
export const popularIcon = (raw) => justWatchImage(raw, 's100', 'png');

const clean = (value) => String(value ?? '')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'").replace(/&nbsp;/g, ' ')
  .replace(/\s+/g, ' ').trim();

/** One popularTitles answer → up to 20 ranked entries for the Movies or Shows list. */
export function parsePopularAnswer(answer, kindId) {
  const edges = answer?.data?.popularTitles?.edges;
  if (!Array.isArray(edges)) return [];
  const seen = new Set();
  const out = [];
  for (const edge of edges) {
    const node = edge?.node;
    const content = node?.content ?? {};
    const title = clean(content.title);
    if (!title || seen.has(title.toLocaleLowerCase())) continue;
    const backdropRaw = (Array.isArray(content.backdrops) ? content.backdrops : []).find((one) => one?.backdropUrl)?.backdropUrl || '';
    const poster = popularPoster(content.posterUrl) || popularBackdrop(backdropRaw);
    const backdrop = popularBackdrop(backdropRaw) || poster;
    if (!poster && !backdrop) continue;
    seen.add(title.toLocaleLowerCase());
    const scores = scoresOf(content);
    out.push({
      rank: out.length + 1,
      title,
      kind: kindId === 'movies' ? 'film' : 'show',
      year: Number(content.originalReleaseYear) > 0 ? Math.round(Number(content.originalReleaseYear)) : 0,
      poster,
      backdrop,
      desc: clean(content.shortDescription),
      ...scores,
    });
    if (out.length >= 20) break;
  }
  return out;
}
