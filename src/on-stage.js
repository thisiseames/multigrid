// On Stage: the live performances, concerts and sessions an artist has on YouTube. One search
// through the existing r.jina.ai reader; the page supplies the search text and plays the result.
// The YouTube page warns with a 401 line even when results are present, so callers read the body.

export const READER = 'https://r.jina.ai/';
export const onStageSearchUrl = (artist) => `${READER}https://www.youtube.com/results?search_query=${encodeURIComponent(`${artist} live concert session`)}`;

const clean = (value) => String(value ?? '').replace(/\s+/g, ' ').trim();
const words = (value) => clean(value).toLocaleLowerCase().normalize('NFKD')
  .replace(/[\u0300-\u036f]/g, '').replace(/&/g, ' and ')
  .replace(/[^a-z0-9]+/g, ' ').split(' ').filter((word) => word.length > 1);

const LIVE = /\b(live|concert|concierto|session|festival|halftime|tiny desk|colors|kexp|en vivo|live at|live from|world tour|tour|performing|performance)\b/i;
const FULL = /\b(full concert|full show|full set|tiny desk|halftime|festival|en vivo|concert|concierto|session)\b/i;
const OFFICIAL = /\b(official|npr|colors|kexp|apple music|amazon prime|coachella|glastonbury|bbc|mtv)\b/i;
// These channels/series are usually full sets and usually allow embedding; put them first.
const FRIENDLY = /\b(tiny desk|npr|colors|kexp|live from|coachella|glastonbury|bbc|jools holland)\b/i;
const NOT = /\b(trailer|teaser|reaction|reacts?|cover|lyrics?|interview|behind the scenes|making of|review|explained|parody|remix|music video|official video|audio|shorts?|tiktok)\b/i;

/**
 * Live performances from a YouTube search page: [{ id, title }], full sets first, six at most.
 * A Short (/shorts/) is not a watch link; a reaction, cover, lyric video, interview, trailer or
 * studio video is filtered out. The artist's words must appear in the title.
 */
export function pickLivePerformances(text, artist, max = 6) {
  const want = words(artist);
  const seenIds = new Set();
  const seenTitles = new Set();
  const found = [];
  let order = 0;
  for (const match of String(text || '').matchAll(/\[([^\]]{3,220})\]\(https:\/\/www\.youtube\.com\/watch\?v=([A-Za-z0-9_-]{11})/g)) {
    const title = clean(match[1]);
    const id = match[2];
    const have = new Set(words(title));
    if (!title || !id || seenIds.has(id) || NOT.test(title)) continue;
    if (!want.length || !want.every((word) => have.has(word))) continue;
    if (!LIVE.test(title)) continue;
    const titleKey = clean(title).toLocaleLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    if (seenTitles.has(titleKey)) continue;
    let score = 0;
    if (FULL.test(title)) score += 2;
    if (OFFICIAL.test(title)) score += 1;
    if (FULL.test(title) && FRIENDLY.test(title)) score += 2;
    seenIds.add(id);
    seenTitles.add(titleKey);
    found.push({ id, title, score, order });
    order += 1;
  }
  return found
    .sort((a, b) => b.score - a.score || a.order - b.order)
    .slice(0, Math.max(0, max))
    .map(({ id, title }) => ({ id, title }));
}
