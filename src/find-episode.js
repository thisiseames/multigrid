// Find the episode (series X-Ray): describe a scene, get the episode. The show's Fandom wiki first (full episode
// write-ups, quotes), then TVmaze's episode summaries. Here without the page so it can be tested.
// Plan and hand-off notes: notes/plans/find-episode.md.

const READER = 'https://r.jina.ai/';
const STOP = new Set('the a an and or of to in on at for with from by is are was were be been it its this that one where who what when how his her their they them he she we you i my your our says said say episode scene'.split(' '));
const norm = (text) => String(text || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/&/g, ' and ').replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const words = (text) => norm(text).split(' ').filter((word) => word.length > 2 && !STOP.has(word));

/** The wiki addresses to try for a show: "The Bear" → thebear, the-bear, bear; "Friends" → friends. */
export function wikiSlugs(showName) {
  const base = norm(showName).replace(/\s*\(\d{4}\)$/, '');
  if (!base) return [];
  const bare = base.replace(/^the /, '');
  return [...new Set([base.replace(/ /g, ''), base.replace(/ /g, '-'), bare.replace(/ /g, ''), bare.replace(/ /g, '-')])].filter((slug) => /^[a-z0-9-]{2,60}$/.test(slug));
}

/** The wiki's full-text search (MediaWiki; `origin=*` lets a page ask directly). */
export const wikiSearchUrl = (slug, query) => `https://${slug}.fandom.com/api.php?action=query&list=search&srsearch=${encodeURIComponent(query)}&srlimit=20&srwhat=text&format=json&origin=*`;
/** The same through the reader, when a direct ask fails. */
export const wikiSearchReaderUrl = (slug, query) => `${READER}${wikiSearchUrl(slug, query)}`;

/** The wiki's answer → its page titles, best first (null when it isn't a wiki's answer). */
export function wikiTitles(answer) {
  const list = answer?.query?.search;
  return Array.isArray(list) ? list.map((page) => String(page?.title || '')).filter(Boolean) : null;
}

/** An episode page title as an episode name: "Celebration (Succession)" / "Pilot (episode)" → "celebration" / "pilot". */
const pageName = (title) => norm(String(title).replace(/\s*\([^)]*\)\s*$/, ''));

/**
 * The wiki's page titles matched to the show's episodes (from parseEpisodes: [{ season, episodes }]); pages that
 * aren't episodes (characters, galleries…) are left out. Best first, each episode once.
 */
export function episodesFromWiki(titles, seasons) {
  const byName = new Map();
  for (const season of seasons || []) {
    for (const ep of season.episodes || []) {
      const key = pageName(ep.name);
      if (key && !byName.has(key)) byName.set(key, ep);
    }
  }
  const out = [];
  for (const title of titles || []) {
    const ep = byName.get(pageName(title));
    if (ep && !out.includes(ep)) out.push(ep);
  }
  return out;
}

/** Episodes whose name and summary share the most words with what you typed (at least one), best first. */
export function episodesFromSummaries(query, seasons, max = 5) {
  const want = [...new Set(words(query))];
  if (!want.length) return [];
  const scored = [];
  for (const season of seasons || []) {
    for (const ep of season.episodes || []) {
      const have = new Set(words(`${ep.name} ${ep.summary}`));
      const hits = want.filter((word) => have.has(word) || [...have].some((other) => other.length > 4 && word.length > 4 && (other.startsWith(word) || word.startsWith(other))));
      if (hits.length) scored.push({ ep, score: hits.length + (words(ep.name).some((word) => want.includes(word)) ? 0.5 : 0) });
    }
  }
  return scored.sort((a, b) => b.score - a.score || a.ep.season - b.ep.season || a.ep.number - b.ep.number).slice(0, max).map((item) => item.ep);
}

/** The wiki's episodes first, then the summaries', up to `max`, each once. */
export function findResults(wikiEpisodes, summaryEpisodes, max = 5) {
  const out = [];
  for (const ep of [...(wikiEpisodes || []), ...(summaryEpisodes || [])]) if (ep && !out.includes(ep)) out.push(ep);
  return out.slice(0, max);
}
