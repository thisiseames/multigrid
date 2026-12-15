// Reading YouTube Data API rows for the Trending on YouTube home row. Kept separate so the
// parsing and Shorts filter can be tested without the network.

/** The categories the row can show. Film & Animation and Education are deliberately absent.
    YouTube's Movies (30) and Shows (43) categories are non-assignable store categories with no
    supported chart, so those two tabs come from YouTube search for videos about movies and shows. */
export const YOUTUBE_CATEGORIES = [
  { id: 'all', name: 'All', api: '' },
  { id: 'music', name: 'Music', api: '10' },
  { id: 'sports', name: 'Sports', api: '17' },
  { id: 'comedy', name: 'Comedy', api: '23' },
  { id: 'entertainment', name: 'Entertainment', api: '24' },
  { id: 'news', name: 'News & Politics', api: '25' },
  { id: 'science', name: 'Science & Technology', api: '28' },
  { id: 'movies', name: 'Movies', api: '', searchOnly: true, queries: ['movie recap', 'film analysis'] },
  { id: 'shows', name: 'Shows', api: '', searchOnly: true, queries: ['tv show review', 'tv show recap'] },
];

/** Long-form first: YouTube Shorts now run to three minutes, so keep anything comfortably longer. */
export const MIN_SECONDS = 181;

/** "PT1H2M3S" → 3723. "P0D" and anything malformed → 0. */
export function durationSeconds(value) {
  const found = String(value || '').match(/^P(?:(\d+)D)?T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/);
  if (!found) return 0;
  return (Number(found[1]) || 0) * 86400
    + (Number(found[2]) || 0) * 3600
    + (Number(found[3]) || 0) * 60
    + (Number(found[4]) || 0);
}

const decode = (value) => String(value || '')
  .replace(/&amp;/g, '&')
  .replace(/&quot;/g, '"')
  .replace(/&#39;/g, "'")
  .replace(/&lt;/g, '<')
  .replace(/&gt;/g, '>')
  .trim();

const thumb = (snippet) => {
  const images = snippet?.thumbnails ?? {};
  const url = images.maxres?.url || images.standard?.url || images.high?.url || images.medium?.url || images.default?.url || '';
  return /^https:\/\//.test(url) ? url : '';
};

/** One API video as a home card, or null for a Short, live/upcoming item, or bad row. */
export function videoRow(item) {
  const id = String(item?.id || '');
  const title = decode(item?.snippet?.title);
  if (!/^[\w-]{11}$/.test(id) || !title) return null;
  const duration = durationSeconds(item?.contentDetails?.duration);
  if (duration < MIN_SECONDS) return null;
  const live = item?.snippet?.liveBroadcastContent;
  if (live === 'live' || live === 'upcoming') return null;
  return {
    id,
    title,
    channel: decode(item?.snippet?.channelTitle),
    views: Number(item?.statistics?.viewCount) || 0,
    published: String(item?.snippet?.publishedAt || ''),
    thumbnail: thumb(item?.snippet),
    duration,
    language: String(item?.snippet?.defaultAudioLanguage || item?.snippet?.defaultLanguage || '').toLowerCase(),
  };
}

/** English metadata or no language metadata, and no non-Latin script in the title/channel. */
const NON_LATIN = /[^\p{Script=Latin}\p{Number}\p{Punctuation}\p{Symbol}\p{Separator}\p{Mark}]/u;
const ENGLISH = /^(en|en-(us|gb|ca|au|ie|nz))$/i;
const isEnglish = (row) => (!row.language || ENGLISH.test(row.language))
  && !NON_LATIN.test(row.title) && !NON_LATIN.test(row.channel);

/** The best rows from one mostPopular answer, Shorts and live items removed. */
export function categoryRows(items, limit = 12, { englishOnly = false } = {}) {
  const seen = new Set();
  const rows = [];
  for (const item of Array.isArray(items) ? items : []) {
    const row = videoRow(item);
    if (!row || seen.has(row.id) || (englishOnly && !isEnglish(row))) continue;
    seen.add(row.id);
    rows.push(row);
    if (rows.length >= limit) break;
  }
  return rows;
}

/** Chart rows first, then the search fallback, without duplicates. */
export function mergeRows(primary, extra, limit = 12) {
  const seen = new Set();
  const rows = [];
  for (const row of [...(primary ?? []), ...(extra ?? [])]) {
    if (!row?.id || seen.has(row.id)) continue;
    seen.add(row.id);
    rows.push(row);
    if (rows.length >= limit) break;
  }
  return rows;
}

/** Interleave search lists, dropping repeats and capping one channel so a tab stays varied. */
export function mixRows(lists, limit = 12, perChannel = 3) {
  const seen = new Set();
  const used = new Map();
  const rows = [];
  const sources = (lists ?? []).filter(Array.isArray);
  const depth = Math.max(0, ...sources.map((list) => list.length));
  for (let at = 0; at < depth && rows.length < limit; at++) {
    for (const list of sources) {
      const row = list[at];
      if (!row?.id || seen.has(row.id)) continue;
      const channel = String(row.channel || '').toLocaleLowerCase();
      const count = used.get(channel) || 0;
      if (channel && count >= perChannel) continue;
      seen.add(row.id);
      if (channel) used.set(channel, count + 1);
      rows.push(row);
      if (rows.length >= limit) break;
    }
  }
  return rows;
}
