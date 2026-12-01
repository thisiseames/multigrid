// Show hub: one page for the series you're watching — where you are, the episode before and after, characters
// you've met, the universe — never past the episode you're on. Here without the page so it can be tested.
// Plan and hand-off notes: notes/plans/show-hub.md.

const squash = (text) => String(text || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '');
const pad = (n) => String(n).padStart(2, '0');

/** Every episode in order (from parseEpisodes' seasons). */
export const allEpisodes = (seasons) => (seasons || []).flatMap((season) => season.episodes || []);

/**
 * Where you are in the show. `current` = { season, episode } (the episode on the tile / your saved place).
 * done = episodes before it; minutesLeft = this one and everything after (TVmaze runtimes, 45 when unknown).
 */
export function hubPlace(seasons, current) {
  const all = allEpisodes(seasons);
  let index = all.findIndex((ep) => ep.season === current?.season && ep.number === current?.episode);
  if (index < 0) index = 0;
  const left = all.slice(index);
  return {
    all,
    index,
    current: all[index] || null,
    previous: all[index - 1] || null,
    next: all[index + 1] || null,
    done: index,
    total: all.length,
    percent: all.length ? Math.round((index / all.length) * 100) : 0,
    minutesLeft: left.reduce((sum, ep) => sum + (Number(ep.runtime) || 45), 0),
  };
}

/** Whether an episode is past the spoiler line (after the one you're on). */
export const isAfter = (ep, current) => ep.season > current.season || (ep.season === current.season && ep.number > current.episode);

/**
 * The seasons as the hub shows them: up to your episode in full; past it only counts ("Season 5 · 16 episodes"),
 * unless `everything`.
 */
export function visibleSeasons(seasons, current, everything = false) {
  return (seasons || []).map((season) => {
    const shown = everything ? season.episodes : season.episodes.filter((ep) => !isAfter(ep, current));
    return { season: season.season, episodes: shown, hidden: season.episodes.length - shown.length, total: season.episodes.length };
  });
}

/** "about 99 hours left" / "about 40 minutes left". */
export function timeLeft(minutes) {
  if (minutes < 90) return `about ${Math.max(1, Math.round(minutes))} minutes left`;
  return `about ${Math.round(minutes / 60)} hours left`;
}

/**
 * An episode's wiki page (Fandom wikitext) → { season, number, cast: [{ actor, character, page }] }. Reads the
 * infobox's season/number and the main cast (infobox `cast =`, and the Starring / Also Starring / Guest Starring
 * lists); co-stars and uncredited parts are left out.
 */
export function parseEpisodePage(wikitext) {
  const text = String(wikitext || '');
  const season = Number(text.match(/\|\s*season\s*=\s*(\d+)/i)?.[1]) || 0;
  const number = Number(text.match(/\|\s*number\s*=\s*(\d+)/i)?.[1]) || 0;
  const cast = [];
  const seen = new Set();
  const read = (chunk) => {
    for (const match of String(chunk).matchAll(/\[\[([^\]|]+)(?:\|[^\]]*)?\]\]\s+as\s+\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g)) {
      const actor = match[1].trim();
      const page = match[2].trim();
      const character = (match[3] || page.replace(/\s*\([^)]*\)\s*$/, '')).trim();
      if (!character || seen.has(page)) continue;
      seen.add(page);
      cast.push({ actor, character, page });
    }
  };
  const infobox = text.match(/\|\s*cast\s*=([\s\S]*?)(?:\n\s*\||\n\}\})/i)?.[1];
  if (infobox) read(infobox);
  for (const heading of ['Starring', 'Also Starring', 'Guest Starring', 'Special Guest Starring']) {
    const section = text.match(new RegExp(`===\\s*${heading}\\s*===([\\s\\S]*?)(?:\\n==|$)`, 'i'))?.[1];
    if (section) read(section);
  }
  return { season, number, cast };
}

/**
 * Characters you've met: everyone in the cast of the episodes up to yours (pages from parseEpisodePage), most
 * episodes first, with the episodes you've seen them in.
 */
export function charactersUpTo(pages, current) {
  const people = new Map();
  for (const page of pages || []) {
    // Only episodes before the one you're on (you may not have watched it yet).
    if (!page?.season || isAfter({ season: page.season, number: page.number }, current) || (page.season === current.season && page.number === current.episode)) continue;
    for (const person of page.cast || []) {
      // One card per character: the wiki can link the same person through two pages ("Philip Blake" ×2), and a
      // character's name can change ("Maggie Greene" → "Maggie Rhee") — so one card per actor, named as in the
      // latest episode you've seen.
      const key = squash(person.actor) || squash(person.character) || person.page;
      const known = people.get(key) || { ...person, episodes: [], latest: 0 };
      const at = page.season * 1000 + page.number;
      if (at >= known.latest) { known.latest = at; known.character = person.character; known.page = person.page; }
      if (!known.episodes.some((e) => e.season === page.season && e.number === page.number)) known.episodes.push({ season: page.season, number: page.number });
      people.set(key, known);
    }
  }
  return [...people.values()]
    .map((person) => ({ ...person, episodes: person.episodes.sort((a, b) => a.season - b.season || a.number - b.number) }))
    .sort((a, b) => b.episodes.length - a.episodes.length || a.character.localeCompare(b.character));
}

/** The episode's codes as people write them: S4E7, S04E07, 4x07, 4.07, Season 4 Episode 7, "S:4 … E:7", 407. */
export function episodeCodes(season, number) {
  return [
    new RegExp(`\\bS0?${season}\\s*,?\\s*E(?:p(?:isode)?)?\\.?\\s*0?${number}\\b`, 'i'),
    new RegExp(`\\b${season}x0?${number}\\b`, 'i'),
    new RegExp(`\\b${season}\\.${pad(number)}\\b`),
    new RegExp(`\\bSeason\\s+${season}\\s*,?\\s*(?:-\\s*)?Episode\\s+${number}\\b`, 'i'),
    new RegExp(`\\bS:?\\s*${season}\\b[^\\d]{1,40}\\bE:?\\s*${number}\\b`, 'i'),
    new RegExp(`\\b${season}${pad(number)}\\b`),
  ];
}
const mentions = (title, season, number, name) => episodeCodes(season, number).some((code) => code.test(title))
  || (name && squash(name).length > 5 && squash(title).includes(squash(name)));

/** The searches for an episode's behind-the-scenes video, in order: "Inside The Walking Dead season 4 episode 7",
 * then the later style ("The Walking Dead ep 810 behind the scenes"). */
export const insideQuery = (show, season, number) => `inside ${show} season ${season} episode ${number}`;
export const insideQueries = (show, season, number) => [insideQuery(show, season, number), `${show} ep ${season}${pad(number)} behind the scenes`];

/**
 * The episode's behind-the-scenes video from a YouTube search ([{ id, title, channel }]), from the show's own channel
 * (or the network's): "Inside Episode 407 …", "Making of Episode 407", "'Shredding Walkers' Behind the Scenes Ep 810",
 * "Making of Ep 911 BTS". When there's none, the episode's official "Talked About Scene Ep 809" clip, as kind 'scene'.
 * Returns { id, title, kind: 'bts' | 'scene' } or null. Sneak peeks (of the next episode) are never used.
 */
export function pickInside(results, show, season, number) {
  const official = (video) => squash(video.channel).includes(squash(show).replace(/^the/, '')) || /^(amc|hbo|netflix|fx|showtime|starz|max)/.test(squash(video.channel));
  const code = `${season}${pad(number)}`;
  const bts = new RegExp(`\\b(?:inside|making|behind|bts)\\b[^|]{0,40}\\bep(?:isode)?\\.?\\s*${code}\\b|\\bep(?:isode)?\\.?\\s*${code}\\b[^|]{0,20}\\b(?:bts|behind the scenes)\\b`, 'i');
  const scene = new RegExp(`\\btalked about scene\\b[^|]{0,10}\\bep(?:isode)?\\.?\\s*${code}\\b`, 'i');
  const words = /\b(inside|making of|behind the scenes|bts)\b/i;
  const mine = (results || []).filter((video) => video?.id && official(video) && !/sneak peek|first look|preview|trailer/i.test(video.title));
  const fit = mine.filter((video) => bts.test(video.title) || (words.test(video.title) && mentions(video.title, season, number, '')));
  const best = fit.find((video) => /^inside/i.test(video.title)) || fit[0];
  if (best) return { id: best.id, title: best.title, kind: 'bts' };
  const clip = mine.find((video) => scene.test(video.title));
  return clip ? { id: clip.id, title: clip.title, kind: 'scene' } : null;
}

/** Apple Podcasts episode search for an episode: "The Walking Dead S4E7 Dead Weight". */
export const podcastQuery = (show, season, number, name) => `${show} S${season}E${number} ${name || ''}`.trim();

/**
 * Podcasts on this episode (normalizeEpisode results): the title names this episode (code or its name) and not a
 * spin-off's ("FTWD:S4E7"). Ones from when it aired (within 60 days) first — they can't spoil later seasons — then
 * rewatches, marked. Up to `max`, one per show.
 */
export function pickPodcasts(episodes, { show, season, number, name, airdate, max = 3 }) {
  const aired = Date.parse(airdate || '') || 0;
  const spinOff = /\b(FTWD|Fear|World Beyond|Dead City|Daryl Dixon|Tales|Ones Who Live)\b[^|]{0,6}S0?\d/i;
  const showWords = squash(show).replace(/^the/, '').slice(0, 10);
  const fits = (episodes || []).filter((ep) => ep?.title && ep.audio && mentions(ep.title, season, number, name)
    && !spinOff.test(ep.title) && (squash(`${ep.source} ${ep.title}`).includes(showWords) || squash(ep.source).includes('twd')));
  const out = [];
  const shows = new Set();
  const atAir = (ep) => aired && ep.time && ep.time >= aired && ep.time - aired < 60 * 86400000;
  for (const ep of [...fits.filter(atAir), ...fits.filter((ep) => !atAir(ep))]) {
    if (shows.has(ep.source)) continue;
    shows.add(ep.source);
    out.push({ ...ep, rewatch: !atAir(ep) });
    if (out.length >= max) break;
  }
  return out;
}

/* Hub extras (notes/plans/hub-extras.md): the after-show, Did you know?, behind the scenes per episode. */

/** After-shows MULTIGRID knows: the show (normalised name) → its after-show on TVmaze and on TMDB (Atlantic). */
export const AFTER_SHOWS = {
  thewalkingdead: { name: 'Talking Dead', tvmaze: 272, tmdb: 42021 },
  fearthewalkingdead: { name: 'Talking Dead', tvmaze: 272, tmdb: 42021 },
};
export const afterShowOf = (show) => AFTER_SHOWS[squash(show)] || null;

/**
 * The after-show episode about a show's episode: it aired the same night (and is usually named after it). `after` =
 * the after-show's episodes (flat, TVmaze: { season, number, name, airdate }).
 */
export function afterShowEpisode(ep, after) {
  if (!ep?.airdate) return null;
  const same = (after || []).filter((item) => item.airdate === ep.airdate);
  return same.find((item) => squash(item.name) === squash(ep.name)) || same[0] || null;
}

const MONTHS = { january: 1, february: 2, march: 3, april: 4, may: 5, june: 6, july: 7, august: 8, september: 9, october: 10, november: 11, december: 12 };
/**
 * A TMDB season page (HTML) → [{ season, number, date: 'YYYY-MM-DD' }]: TMDB's numbering, which Atlantic uses.
 */
export function parseTmdbSeason(html) {
  const text = String(html || '');
  const numbers = [];
  for (const match of text.matchAll(/data-episode-number="(\d+)" data-season-number="(\d+)"/g)) {
    const key = `${match[2]}|${match[1]}`;
    if (!numbers.some((item) => item.key === key)) numbers.push({ key, season: Number(match[2]), number: Number(match[1]) });
  }
  const dates = [...text.matchAll(/<span class="date">\s*([A-Za-z]+)\s+(\d{1,2}),\s+(\d{4})\s*<\/span>/g)]
    .map(([, month, day, year]) => (MONTHS[month.toLowerCase()] ? `${year}-${pad(MONTHS[month.toLowerCase()])}-${pad(day)}` : ''));
  return numbers.map((item, at) => ({ season: item.season, number: item.number, date: dates[at] || '' }));
}

/** Atlantic's episode of the after-show: TMDB's episode with the same air date, else TVmaze's own numbers. */
export function atlanticAfterEpisode(afterEp, tmdbEpisodes) {
  const byDate = (tmdbEpisodes || []).find((item) => item.date && item.date === afterEp?.airdate);
  return byDate ? { season: byDate.season, number: byDate.number } : afterEp ? { season: afterEp.season, number: afterEp.number } : null;
}

/**
 * Did you know?: an episode page's ==Trivia== lines as plain text, without spoilers — no "last/final appearance",
 * deaths, later seasons/episodes, and no "first appearance" of anyone you haven't met (`met` = character page names).
 */
export function episodeTrivia(wikitext, { season, number, met = null, max = 5 } = {}) {
  const section = String(wikitext || '').match(/==\s*Trivia\s*==([\s\S]*?)(?:\n==[^=]|$)/i)?.[1] || '';
  const plain = (line) => line
    .replace(/\[\[(?:[^\]|]*\|)?([^\]]+)\]\]/g, '$1')
    .replace(/\[https?:\/\/\S+\s+([^\]]+)\]/g, '$1').replace(/\[https?:\/\/[^\]]+\]/g, '')
    .replace(/\{\{[^}]*\}\}/g, '').replace(/<ref[\s\S]*?<\/ref>|<[^>]+>/g, '')
    .replace(/'''?/g, '').replace(/\s+/g, ' ').trim();
  const out = [];
  for (const raw of section.split('\n')) {
    if (!/^\*[^*]/.test(raw)) continue; // top-level points only
    const text = plain(raw.replace(/^\*\s*/, ''));
    if (text.length < 25 || text.length > 320 || /:$/.test(text) || /\bexact runtime\b|\bminutes long\b|\bruntime\b/i.test(text)) continue;
    if (/\b(last|final|only) appearance\b|\b(dies|died|death|deaths|killed|kills|murdered|zombified|reanimat\w*|fate)\b/i.test(text)) continue;
    // Anything pointing past this episode: "Season 5", "episode 12", "later in the series", "will".
    const later = [...text.matchAll(/\bseason\s+(\d+)/gi)].some((m) => Number(m[1]) > season)
      || [...text.matchAll(/\b(?:S|Season\s*)(\d+)\s*(?:E|,?\s*Episode\s*)(\d+)/gi)].some((m) => Number(m[1]) > season || (Number(m[1]) === season && Number(m[2]) > number));
    if (later || /\b(later in the series|later episodes?|in a later|foreshadow\w*|will (?:later|eventually))\b/i.test(text)) continue;
    if (/^first appearance of\b/i.test(text) && met) {
      const who = [...raw.matchAll(/\[\[([^\]|]+)/g)].map((m) => m[1].trim());
      if (who.length && !who.every((page) => met.has(page))) continue;
    }
    out.push(text);
    if (out.length >= max) break;
  }
  return out;
}

/* Character bios (notes/plans/hub-bios.md): only the parts of a wiki character page you've watched. */

/** Wiki text → plain text: templates, refs, files, tables and markup out; links become their words. */
export function plainWiki(text) {
  let out = String(text || '');
  out = out.replace(/<ref[^>]*\/>|<ref[\s\S]*?<\/ref>/g, '').replace(/<!--[\s\S]*?-->/g, '');
  // Templates can nest: peel the innermost ones until none are left.
  for (let i = 0; i < 6 && /\{\{/.test(out); i += 1) out = out.replace(/\{\{(?:[^{}]|\{(?!\{)|\}(?!\}))*\}\}/g, '');
  // Pictures ([[File:…|caption with [[links]]]]) can hold links: cut them by counting brackets.
  for (let at = out.search(/\[\[(?:File|Image):/i); at >= 0; at = out.search(/\[\[(?:File|Image):/i)) {
    let depth = 0;
    let end = at;
    for (; end < out.length; end += 1) {
      if (out.startsWith('[[', end)) { depth += 1; end += 1; } else if (out.startsWith(']]', end)) { depth -= 1; end += 1; if (!depth) break; }
    }
    out = out.slice(0, at) + out.slice(end + 1);
  }
  out = out.replace(/\{\|[\s\S]*?\|\}/g, '')
    .replace(/\[\[(?:[^\]|]*\|)?([^\]]+)\]\]/g, '$1')
    .replace(/\[https?:\/\/\S+\s+([^\]]+)\]/g, '$1').replace(/\[https?:\/\/[^\]]+\]/g, '')
    .replace(/'''?/g, '').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ');
  return out.split(/\n{2,}/).map((para) => para.replace(/\s+/g, ' ').replace(/\s+([.,;:!?])/g, '$1').trim()).filter((para) => para && !/^[=;:*#|]/.test(para));
}

/** The first `n` sentences of a paragraph. */
export function firstSentences(text, n = 1, max = 260) {
  const parts = String(text || '').match(/[^.!?]+[.!?]+(?:["')\]]+)?(?=\s|$)/g) || [String(text || '')];
  let out = parts.slice(0, n).map((part) => part.trim()).join(' ').trim();
  if (out.length > max) out = `${out.slice(0, max - 1).replace(/\s+\S*$/, '')}…`;
  return out;
}

/**
 * Which sections of a character page to read, from the wiki's section list ([{ level, index, line }]): the backstory
 * ("Pre-Apocalypse" / "Early life" / "Background"), and the main show's "Season N" sections up to the one you're on
 * (under a "TV Series" heading when there is one — spin-offs have their own "Season 1"). The overview only with
 * Show everything.
 */
export function bioPlan(sections, { season, everything = false } = {}) {
  const list = (sections || []).map((s) => ({ level: Number(s.level), index: String(s.index), line: String(s.line || '').replace(/<[^>]+>/g, '').trim() }));
  const before = list.find((s) => s.level === 2 && /^(pre-apocalypse|early life|background|history|biography)$/i.test(s.line));
  const overview = everything ? list.find((s) => s.level === 2 && /^overview$/i.test(s.line)) : null;
  const tv = list.findIndex((s) => /^tv series$/i.test(s.line));
  const from = tv >= 0 ? tv + 1 : list.findIndex((s) => /^season \d+$/i.test(s.line));
  const seasons = [];
  if (from >= 0) {
    const level = tv >= 0 ? list[tv].level : list[from].level - 1;
    for (const s of list.slice(from)) {
      if (s.level <= level) break; // the next show / section
      const n = Number(s.line.match(/^season (\d+)$/i)?.[1]);
      if (n && n <= season) seasons.push({ season: n, index: s.index });
    }
  }
  return { before: before?.index || null, overview: overview?.index || null, seasons };
}

/** A season section → its per-episode parts: [{ episode, text }] (";"[[Episode]]"" lines start each part). */
export function seasonParts(wikitext) {
  const parts = [];
  let current = null;
  for (const line of String(wikitext || '').split('\n')) {
    const head = line.match(/^;\s*"?\[\[([^\]|]+)(?:\|([^\]]+))?\]\]"?\s*$/);
    if (head) { current = { episode: (head[2] || head[1]).replace(/\s*\([^)]*\)\s*$/, '').trim(), lines: [] }; parts.push(current); continue; }
    if (current) current.lines.push(line);
  }
  // Every paragraph of the episode's write-up (owner: one line "doesn't make any sense").
  return parts.map((part) => {
    const paragraphs = plainWiki(part.lines.join('\n'));
    return { episode: part.episode, text: paragraphs[0] || '', paragraphs };
  }).filter((part) => part.text);
}

/**
 * The bio: the backstory, and per season each episode they're in with the wiki's whole write-up (`paragraphs`; `text`
 * is its first sentence) — for the season you're on, only episodes you've watched (`watched` = its episodes before yours).
 */
export function buildBio({ before = '', seasons = [], current, watched = null } = {}) {
  const squashName = (name) => squash(name);
  const seen = watched ? new Set([...watched].map(squashName)) : null;
  return {
    before: firstSentences(plainWiki(before)[0] || '', 3, 520),
    beforeAll: plainWiki(before),
    seasons: seasons
      .map(({ season, wikitext }) => ({
        season,
        parts: seasonParts(wikitext)
          .filter((part) => season < current.season || (seen && seen.has(squashName(part.episode))))
          .map((part) => ({ episode: part.episode, text: firstSentences(part.text, 1), paragraphs: part.paragraphs })),
      }))
      .filter((entry) => entry.parts.length),
  };
}
