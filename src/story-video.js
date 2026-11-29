// Watch the story (Reader): a Reader story's matching video from an official news or sports channel.
// Used by the Reader job (tools/build-reader.mjs); here without the job so it can be tested.
// Plan and hand-off notes: notes/plans/watch-the-story.md.

/** Official channels whose YouTube feeds are read (id → name). */
export const STORY_CHANNELS = {
  'UCupvZG-5ko_eiXAupbDfxWw': 'CNN', 'UCuFFtHWoLl5fauMMD5Ww2jA': 'CBC News', 'UChLtXXpo4Ge1ReTEboVvTDg': 'Global News',
  'UCoMdktPbSTixAyNGwb-UYkQ': 'Sky News', 'UC16niRr50-MSBwiO3YDb3RA': 'BBC News', 'UCNye-wNBqNL5ZzHSJj3l8Bg': 'Al Jazeera English',
  'UCeY0bbntWzzVIaj2z3QigXg': 'NBC News', 'UCBi2mrWuNuyYy4gbM6fU18Q': 'ABC News', 'UCIRYBXDze5krPDzAEOxFGVA': 'Guardian News',
  'UC--i2rV5NCxiEIPefr3l-zQ': 'TSN', 'UCVhibwHk4WKw4leUt6JfRLg': 'Sportsnet', 'UCcw05gGzjLIs5dnxGkQHMvw': 'Sky Sports News', 'UCiWLfSweyRNmLpgEHekhoAg': 'ESPN',
};
export const feedUrl = (channelId) => `https://www.youtube.com/feeds/videos.xml?channel_id=${channelId}`;
export const HOURS = 36;

const unescape = (text) => String(text || '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');

/** A channel feed's videos: [{ video, title, at, channel }]. Shorts and whole programmes are left out. */
export function parseFeed(xml, channel) {
  return String(xml || '').split('<entry>').slice(1).map((entry) => ({
    video: entry.match(/<yt:videoId>([A-Za-z0-9_-]{11})</)?.[1] || '',
    title: unescape(entry.match(/<title>([^<]*)<\/title>/)?.[1]),
    at: Date.parse(entry.match(/<published>([^<]+)</)?.[1] || ''),
    channel,
  })).filter((item) => item.video && item.title && Number.isFinite(item.at) && !isProgramme(item.title));
}

// Whole programmes and live streams aren't one story ("Global National: Nov. 27", "LIVE: ABC News Live",
// "Rosemary Barton Live | Nov. 29", "The Wrap with…", "Full coverage | …", "| NewsNight this week").
const PROGRAMME = /#shorts|^live\b|\blive:|\bfull (episode|coverage|show|broadcast)\b|global national|rosemary barton live|power (&|and) politics|\| the national\b|newsnight|the wrap\b|abc news live|nbc nightly news|world news tonight|newscast|\bpodcast\b|\b(monday|tuesday|wednesday|thursday|friday|saturday|sunday) \d{1,2} (january|february|march|april|may|june|july|august|september|october|november|december)\b|\b(jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)\.? \d{1,2},? 20\d\d\b/i;
export const isProgramme = (title) => PROGRAMME.test(title) || /\|[^|]*\blive\b[^|]*$/i.test(title);

// Words that say nothing about which story it is.
const STOP = new Set(('the a an and or of to in on for with as at by from is are was were be been has have had it its this that these those after before over under into onto '
  + 'says said say new how why what who whom when where which will would can could not no more most than about up down out off us uk vs his her their they he she we you your our '
  + 'just news video videos watch full coverage live latest update updates report reports breaking exclusive analysis explained interview reaction react reacts '
  + 'today tonight yesterday week weekend year years day days time first last next back one two three amid against amid while during '
  + 'january february march april may june july august september october november december jan feb mar apr jun jul aug sep sept oct nov dec '
  + 'monday tuesday wednesday thursday friday saturday sunday 2025 2026 2027 highlights official bbc cnn cbc abc nbc sky tsn espn sportsnet global guardian jazeera').split(' '));

/** The words that identify a story: names, places, numbers (lower case, no accents). */
export function storyWords(text) {
  return new Set(String(text || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/['’]s\b/g, '')
    .replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/)
    .filter((word) => (/^\d+$/.test(word) ? word.length >= 2 : word.length >= 3) && !STOP.has(word)));
}

/** Names and numbers in a headline: capitalised words after the first, and numbers ("Pochettino", "Falklands", "38"). */
export function nameWords(title) {
  const tokens = String(title || '').split(/\s+/).slice(1).filter((token) => /^['"‘“(]?(\p{Lu}|\d{2,})/u.test(token));
  return storyWords(tokens.join(' '));
}

/** How many of the day's headlines (stories and videos) use each word: common words don't identify a story. */
export function wordCounts(texts) {
  const counts = new Map();
  for (const text of texts) for (const word of storyWords(text)) counts.set(word, (counts.get(word) || 0) + 1);
  return counts;
}
export const RARE = 6; // a word in at most 6 of the day's headlines is identifying

/**
 * The video for a story, or null. Strict: the video went up within 36 hours of the story; they share at
 * least 3 words, 2 of them in the story's headline, one a name, and 2 of them rare that day ("admits", "tougher",
 * "Falklands", "Mamdani"; not "Man Utd", "Black Friday", "Premier League" on a day full of them).
 * Best match wins.
 */
export function matchStory(story, videos, counts = new Map()) {
  const headline = storyWords(story.title);
  const words = storyWords(`${story.title} ${String(story.summary || '').split(/(?<=[.!?])\s/)[0]}`);
  let best = null;
  for (const video of videos) {
    if (!Number.isFinite(story.time) || Math.abs(video.at - story.time) > HOURS * 3600000) continue;
    const own = storyWords(video.title);
    const shared = [...own].filter((word) => words.has(word));
    const inHeadline = shared.filter((word) => headline.has(word)).length;
    const rare = shared.filter((word) => (counts.get(word) || 0) <= RARE).length;
    // At least one shared name: two different "cyber incidents" (Pacific Blue Cross, the DWP) are not one story.
    const names = nameWords(story.title);
    if (shared.length < 3 || inHeadline < 2 || rare < 2 || !shared.some((word) => names.has(word))) continue;
    const score = rare + shared.length / 10 + shared.length / Math.max(4, own.size);
    if (!best || score > best.score) best = { score, video };
  }
  return best ? { video: best.video.video, channel: best.video.channel, title: best.video.title } : null;
}

// Words too common in club names to tell two clubs apart.
const CLUB_FILLER = new Set(['fc', 'cf', 'afc', 'city', 'united', 'town', 'real', 'athletic', 'club', 'sporting', 'the']);
const clubWords = (name) => { const all = [...storyWords(name)]; const named = all.filter((word) => !CLUB_FILLER.has(word)); return named.length ? named : all; };

/**
 * A match report's video from highlights.json (official, Canada-playable): the story went up within 48 hours
 * after kick-off and its headline names both clubs ("Man Utd 0 Brentford 4", "Nottingham Forest 3 Chelsea 2").
 * Youth/women's videos the feed also matched are skipped.
 */
export function matchGame(story, games) {
  const headline = storyWords(story.title);
  for (const game of Object.values(games || {})) {
    const sides = String(game.title || '').split(/\s+\d+\s*[–-]\s*\d+\s+/);
    if (sides.length !== 2 || !Number.isFinite(game.start)) continue;
    if (story.time < game.start || story.time > game.start + 48 * 3600000) continue;
    if (!sides.every((side) => { const words = clubWords(side); return words.length && words.some((word) => headline.has(word)); })) continue;
    const video = (game.videos || []).find((item) => /^[\w-]{11}$/.test(item.id || '') && !/\bu-?(17|18|19|21|23)s?\b|women|wsl|youth/i.test(item.title || ''));
    if (video) return { video: video.id, channel: game.league ? `${game.league} highlights` : 'Highlights', title: video.title };
  }
  return null;
}
