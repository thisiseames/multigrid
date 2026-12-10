// The Rundown (owner, Dec 10): today's biggest stories, each with every take your own YouTube shows posted on it,
// plus the Reader's article. Worked out here without the page so it can be tested.
// Plan and hand-off notes: notes/plans/rundown.md.

import { storyWords } from './story-video.js';

export const WINDOW_HOURS = 36;
export const MAX_STORIES = 8;
/** A take longer than this is a whole episode ("SDS Friday Club"): it can join a story but doesn't make one. */
export const LONG_SECONDS = 40 * 60;

// Names on every political channel every day: they never tell two stories apart.
const GENERIC = new Set(('trump trumps donald maga gop democrats democrat dems dem republicans republican america american americans usa '
  + 'president presidents white house congress senate government admin administration world country people media left right liberal '
  + 'liberals conservative conservatives progressive progressives party politics political election elections vote voters poll polls '
  + 'show episode part clip clips podcast stream breaking insane crazy wild huge major big bad good best worst real truth lies lie '
  + 'everyone everything nothing someone anyone now still ever never only even really actually totally completely just like get gets got '
  + 'going goes gone make makes made take takes took give gives gave call calls called want wants need needs know knows think thinks '
  + 'tell tells told see sees saw look looks finally officially reportedly allegedly here there this that them him she her your '
  + 'man woman men women guy guys kid kids baby family wife husband mom dad son daughter friend friends').split(' '));

/** "3 hours ago" / "3h ago" / "Streamed 2 days ago" / "2d ago" → the time it went up (NaN when it doesn't say). */
export function agoTime(text, now = Date.now()) {
  const match = String(text || '').match(/(\d+)\s*(seconds?|secs?|s|minutes?|mins?|m|hours?|hrs?|h|days?|d|weeks?|wks?|w|months?|mos?|years?|yrs?|y)\s+ago/i);
  if (!match) return NaN;
  const word = match[2].toLowerCase();
  const unit = word.startsWith('mo') ? 2592e6
    : word.startsWith('s') ? 1e3
      : word.startsWith('m') ? 6e4
        : word.startsWith('h') ? 36e5
          : word.startsWith('d') ? 864e5
            : word.startsWith('w') ? 6048e5
              : 31536e6;
  return now - Number(match[1]) * unit;
}

/** "1:02:03" / "12:45" → seconds (0 when unknown). */
export function lengthSeconds(text) {
  const parts = String(text || '').trim().split(':').map(Number);
  if (!parts.length || parts.some((part) => !Number.isFinite(part))) return 0;
  return parts.reduce((total, part) => total * 60 + part, 0);
}

// "Don't", "Isn't", "Can't" are never names; "AOC's" is AOC.
const plain = (text) => String(text || '').replace(/\b\w*n['’]t\b/gi, '').replace(/['’](s|re|ve|ll|d|m)\b/gi, '');

/** The words in a title that could name a story: capitalised words and numbers, generic names left out. */
export function namesIn(title, common = new Set()) {
  const tokens = plain(title).split(/\s+/).filter((token) => /^['"‘“(]?(\p{Lu}|\d{2,})/u.test(token));
  return new Set([...storyWords(tokens.join(' '))].filter((word) => !GENERIC.has(word) && !common.has(word) && !/^\d{1,3}$/.test(word)));
}

/**
 * Words the day's writing also uses in lower case ("running", "point", "defensive", "united" in "united front"):
 * ordinary words, not names. Titles in all capitals say nothing either way and are skipped.
 */
export function commonWords(texts) {
  const common = new Set();
  for (const text of texts) {
    const value = plain(text);
    const letters = value.replace(/[^\p{L}]/gu, '');
    if (!letters || letters === letters.toUpperCase()) continue;
    for (const token of value.split(/\s+/)) {
      if (/^\p{Ll}/u.test(token)) for (const word of storyWords(token)) common.add(word);
    }
  }
  return common;
}

/**
 * Today's stories. `takes`: [{ id, title, channel, at, seconds }] from your YouTube shows; `stories`: Reader items
 * ({ id, title, summary, time, source, group, video }). A story needs 2 different shows, or 1 show and a Reader
 * story, sharing a name that is rare that day. Ranked by how many shows covered it; at most 8.
 * Each: { key, title, words, takes (newest first), articles (newest first), shows }.
 */
export function rundownStories(takes, stories, now = Date.now(), { max = MAX_STORIES } = {}) {
  const since = now - WINDOW_HOURS * 3600000;
  const recentTakes = (takes || []).filter((take) => take?.id && take.title && take.at >= since && take.at <= now + 3600000);
  const recentStories = (stories || []).filter((story) => story?.id && story.title && story.time >= since);
  const common = commonWords([...recentTakes.map((take) => take.title), ...(stories || []).flatMap((story) => [story.title, story.summary])]);
  const items = [
    ...recentTakes.map((take) => ({ kind: 'take', ref: take, names: namesIn(take.title, common), at: take.at })),
    ...recentStories.map((story) => ({ kind: 'article', ref: story, names: namesIn(story.title, common), at: story.time })),
  ];
  // How many of the day's titles use each name: a story's own names are rare, the day's background isn't.
  const counts = new Map();
  for (const item of items) for (const word of item.names) counts.set(word, (counts.get(word) || 0) + 1);
  const cap = Math.max(6, Math.round(items.length * 0.02));
  const rare = (word) => (counts.get(word) || 0) >= 2 && (counts.get(word) || 0) <= cap;

  // One candidate per rare name: everything that uses it.
  const byWord = new Map();
  items.forEach((item, index) => {
    for (const word of item.names) if (rare(word)) byWord.set(word, [...(byWord.get(word) || []), index]);
  });
  const qualifies = (members) => {
    const shows = new Set(members.filter((i) => items[i].kind === 'take' && !(items[i].ref.seconds > LONG_SECONDS)).map((i) => items[i].ref.channel));
    const articles = members.some((i) => items[i].kind === 'article');
    return shows.size >= 2 || (shows.size >= 1 && articles);
  };
  let groups = [...byWord].map(([word, members]) => ({ words: [word], members })).filter((group) => qualifies(group.members));

  // Names that travel together are one story ("Natalie" + "Harp", "AOC" + "Senate bid" titles): merge groups that
  // share most of their members.
  let merged = true;
  while (merged) {
    merged = false;
    outer: for (let a = 0; a < groups.length; a += 1) {
      for (let b = a + 1; b < groups.length; b += 1) {
        const shared = groups[a].members.filter((i) => groups[b].members.includes(i)).length;
        if (shared && shared / Math.min(groups[a].members.length, groups[b].members.length) >= 0.6) {
          groups[a] = { words: [...groups[a].words, ...groups[b].words], members: [...new Set([...groups[a].members, ...groups[b].members])] };
          groups.splice(b, 1);
          merged = true;
          break outer;
        }
      }
    }
  }

  const showsOf = (members) => new Set(members.filter((i) => items[i].kind === 'take').map((i) => items[i].ref.channel));
  groups = groups.map((group) => ({ ...group, shows: showsOf(group.members).size, newest: Math.max(...group.members.map((i) => items[i].at)) }))
    .sort((a, b) => b.shows - a.shows || b.members.length - a.members.length || b.newest - a.newest);

  // Each title belongs to one story: the biggest one that wants it.
  const used = new Set();
  const out = [];
  for (const group of groups) {
    const members = group.members.filter((i) => !used.has(i));
    if (!qualifies(members)) continue;
    // One shared name alone can be different people ("James" Dolan, Carville, a Chelsea player): a one-word
    // story needs two of its titles to share another word too.
    if (group.words.length === 1) {
      const words = members.map((i) => [...storyWords(items[i].ref.title)].filter((word) => word !== group.words[0]));
      if (!words.some((list, n) => list.some((word) => words.some((other, m) => m !== n && other.includes(word))))) continue;
    }
    members.forEach((i) => used.add(i));
    const takeList = members.filter((i) => items[i].kind === 'take').map((i) => items[i].ref).sort((a, b) => b.at - a.at);
    const articles = members.filter((i) => items[i].kind === 'article').map((i) => items[i].ref).sort((a, b) => b.time - a.time);
    out.push({
      key: [...group.words].sort().join('+'),
      words: group.words,
      title: storyTitle(articles, takeList, group.words),
      takes: takeList,
      articles,
      shows: [...new Set(takeList.map((take) => take.channel))],
    });
    if (out.length >= max) break;
  }
  return out;
}

const entities = (text) => String(text || '').replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code))).replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'");

/**
 * The headline: a Reader story's when one is really about it (it carries 2 of the story's names, or the story has
 * only one), preferring single headlines to round-ups ("… | CNN Primetime Roundup"); else the names as written.
 */
export function storyTitle(articles, takes, words) {
  const fits = (articles || []).map((article) => ({ article, hits: words.filter((word) => storyWords(article.title).has(word)).length }))
    // A story known by one name needs the article to share something more with the takes: an Iran article about
    // European terror plots isn't the Iran-war story the shows are on.
    .filter(({ article, hits }) => hits >= 2 || (words.length === 1 && hits === 1
      && [...storyWords(article.title)].some((word) => word !== words[0] && !GENERIC.has(word) && (takes || []).some((take) => storyWords(take.title).has(word)))))
    .sort((a, b) => b.hits - a.hits || Number(/\|/.test(a.article.title)) - Number(/\|/.test(b.article.title)) || b.article.time - a.article.time);
  if (fits.length) return entities(fits[0].article.title);
  // A phrase two shows both used, like "Manchester United 1-1 RB Leipzig".
  const seen = new Map();
  for (const take of takes || []) {
    const parts = new Set(String(take.title).split(/\s*[|:;!?]\s*|\s+-\s+/).map((part) => part.trim()).filter((part) => part.length >= 8 && words.some((word) => storyWords(part).has(word))));
    for (const part of parts) {
      const key = part.toLocaleLowerCase().replace(/\s+/g, ' ');
      seen.set(key, { part, count: (seen.get(key)?.count || 0) + 1 });
    }
  }
  const phrase = [...seen.values()].filter(({ count }) => count >= 2).sort((a, b) => b.count - a.count || b.part.length - a.part.length)[0];
  if (phrase) return entities(phrase.part);
  // Else the take's own line that has most in common with the other takes ("AOC Is Running For Senate").
  const segments = (takes || []).flatMap((take, index) => String(take.title).split(/\s*[|;]\s*/).map((part) => ({ part: part.trim(), index })))
    .filter(({ part }) => part.length >= 12 && part.length <= 70 && words.some((word) => storyWords(part).has(word)));
  const central = segments.map(({ part, index }) => {
    const own = storyWords(part);
    const score = (takes || []).reduce((sum, take, other) => (other === index ? sum : sum + [...storyWords(take.title)].filter((word) => own.has(word)).length), 0);
    return { part, score };
  }).sort((a, b) => b.score - a.score || a.part.length - b.part.length)[0];
  if (central?.score >= 2) return entities(central.part.replace(/[.!]+$/, ''));
  const written = (word) => {
    for (const take of takes || []) {
      const token = String(take.title).split(/\s+/).find((part) => storyWords(part).has(word));
      if (token) return token.replace(/^['"‘“(]+|['"’”),.:!?]+$/g, '').replace(/['’]s$/i, '');
    }
    return word;
  };
  const uses = (word) => (takes || []).filter((take) => storyWords(take.title).has(word)).length;
  return [...words].sort((a, b) => uses(b) - uses(a)).slice(0, 3).map(written).join(' · ');
}

/** "Pod Save America, The Daily Show, Hasan + 1". */
export function showsLine(shows, shown = 3) {
  const list = (shows || []).filter(Boolean);
  if (list.length <= shown) return list.join(', ');
  return `${list.slice(0, shown).join(', ')} + ${list.length - shown}`;
}
