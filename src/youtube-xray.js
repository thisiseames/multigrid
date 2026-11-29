// X-Ray for YouTube videos: what a YouTube tile's video is about (a trailer, a game's highlights, a news
// report) and its channel. Here without the page so it can be tested. Plan: notes/plans/youtube-xray.md.

/** YouTube's oEmbed (CORS-open, free): the video's title and channel (author_name, author_url "@handle"). */
export const oembedUrl = (videoId) => `https://www.youtube.com/oembed?url=${encodeURIComponent(`https://www.youtube.com/watch?v=${videoId}`)}&format=json`;

/** "@TheWeekndVEVO" from an oEmbed answer's author_url, or ''. */
export function channelHandle(answer) {
  return String(answer?.author_url || '').match(/youtube\.com\/(@[\w.-]+)/)?.[1] || '';
}

const TRAILER = /\b(?:official\s+)?(?:final\s+|main\s+|teaser\s+|international\s+|new\s+)?(?:trailer|teaser)\b/i;

/**
 * A trailer's title → { name, season } of the film or show, or null when it isn't a trailer.
 * "Dune: Part Two | Official Trailer" → Dune: Part Two; "Severance — Season 2 Official Trailer | Apple TV+"
 * → Severance, 2; "WICKED: FOR GOOD - Official Trailer 2 (Universal Pictures) HD" → Wicked: For Good.
 */
export function trailerName(title) {
  const text = String(title || '').replace(/\s+/g, ' ').trim();
  if (!TRAILER.test(text) || /\b(reaction|reacts?|review|breakdown|explained|easter eggs?|fan[- ]made|concept|parody)\b/i.test(text)) return null;
  const parts = text.split(/\s+[|–—-]\s+|\s*\|\s*/);
  const at = parts.findIndex((part) => TRAILER.test(part));
  // The name is what comes before the trailer word (or before "Season 2"): "WAY OF THE WARRIOR KID Official
  // Trailer (2026) Chris Pratt" → WAY OF THE WARRIOR KID.
  let name = (at > 0 ? parts.slice(0, at).join(' - ') : parts[0].slice(0, parts[0].search(TRAILER))).trim();
  const seasonIn = `${name} ${parts[at] || ''}`.match(/\bseason\s+(\d{1,2})\b/i);
  name = name.replace(/\b(?:season|series)\s+\d{1,2}\b.*$/i, ' ').replace(/^['‘’"“”]+|['‘’"“”]+(?=\s|$)/g, ' ')
    .replace(/\b(?:netflix|prime video|apple tv\+?|hbo max|hbo|disney\+|hulu|peacock|paramount\+|starz|a24)\s*$/i, ' ');
  name = name.replace(/\b(?:season|series)\s+\d{1,2}\b/ig, ' ').replace(/\((?:\d{4}|[^)]*\b(?:pictures|studios|films?|entertainment|netflix|hd|4k)\b[^)]*)\)/ig, ' ')
    .replace(/\b(?:official|hd|4k)\b/ig, ' ').replace(/[\s:–—-]+$/, '').replace(/\s+/g, ' ').trim();
  if (name.length < 2) return null;
  // ALL CAPS titles read better as words: "WICKED: FOR GOOD" → "Wicked: For Good".
  if (name === name.toUpperCase() && /[A-Z]{3}/.test(name)) name = name.toLowerCase().replace(/(^|[\s:(\-/"'])(\p{L})/gu, (all, gap, letter) => gap + letter.toUpperCase());
  return { name, season: seasonIn ? Number(seasonIn[1]) : 0 };
}

/** The game in highlights.json whose highlights include this video: { key, game }, or null. */
export function highlightGame(videoId, games) {
  for (const [key, game] of Object.entries(games || {})) {
    if ((game?.videos || []).some((video) => video?.id === videoId)) return { key, game };
  }
  return null;
}

/** The Reader stories this video reports (Watch the story's matches), newest first. */
export function storiesFor(videoId, items) {
  return (items || []).filter((item) => item?.watch?.video === videoId).sort((a, b) => (b.time || 0) - (a.time || 0));
}
