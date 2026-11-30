// The Real Story in X-Ray: the source work and the real people/events behind a film or series.
// Wikidata supplies the links; the page supplies the summaries and pictures. This file is pure so
// the query and parsing can be tested without a browser. Plan: notes/plans/real-story.md.

const LANGS = 'en,mul,fr,es,de,it';

/** The address that asks Wikidata for a title's source and real subject. */
export function realStoryQuery({ item = '', imdb = '' } = {}) {
  const work = /^Q\d+$/.test(item)
    ? `BIND(wd:${item} AS ?work)`
    : /^tt\d+$/.test(imdb)
      ? `?work wdt:P345 "${imdb}".`
      : '';
  if (!work) return '';
  return `SELECT ?source ?sourceLabel ?sourceDescription ?sourceImage ?sourceArticle ?sourceDate ?sourceInception ?sourceAuthorLabel ?sourceCreatorLabel ?sourceLinks ?subject ?subjectLabel ?subjectDescription ?subjectImage ?subjectArticle ?subjectBorn ?subjectDied ?subjectDate ?subjectInception ?subjectLinks WHERE {
  ${work}
  OPTIONAL {
    ?work wdt:P144 ?source.
    OPTIONAL { ?source wdt:P18 ?sourceImage. }
    OPTIONAL { ?source wdt:P577 ?sourceDate. }
    OPTIONAL { ?source wdt:P571 ?sourceInception. }
    OPTIONAL { ?source wdt:P50 ?sourceAuthor. }
    OPTIONAL { ?source wdt:P178 ?sourceCreator. }
    OPTIONAL { ?sourceArticle schema:about ?source; schema:isPartOf <https://en.wikipedia.org/>. }
    OPTIONAL { ?source wikibase:sitelinks ?sourceLinks. }
  }
  OPTIONAL {
    ?work wdt:P921 ?subject.
    OPTIONAL { ?subject wdt:P18 ?subjectImage. }
    OPTIONAL { ?subject wdt:P569 ?subjectBorn. }
    OPTIONAL { ?subject wdt:P570 ?subjectDied. }
    OPTIONAL { ?subject wdt:P585 ?subjectDate. }
    OPTIONAL { ?subject wdt:P571 ?subjectInception. }
    OPTIONAL { ?subjectArticle schema:about ?subject; schema:isPartOf <https://en.wikipedia.org/>. }
    OPTIONAL { ?subject wikibase:sitelinks ?subjectLinks. }
  }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "${LANGS}". }
} LIMIT 200`;
}

const clean = (text) => String(text || '').trim();
const realName = (text) => (text && !/^Q\d+$/.test(text) ? clean(text) : '');
const itemId = (uri) => String(uri || '').match(/Q\d+$/)?.[0] || '';
const yearOf = (value) => {
  const year = Number(String(value || '').slice(0, 4));
  return Number.isFinite(year) && year > 1000 && year < 2200 ? year : 0;
};
const thumb = (url, width = 240) => {
  const text = String(url || '');
  if (!/^https?:\/\//.test(text)) return '';
  const https = text.replace(/^http:/, 'https:');
  return `${https}${https.includes('?') ? '&' : '?'}width=${width}`;
};
const wikiPage = (url) => {
  const text = String(url || '');
  if (!text.startsWith('https://en.wikipedia.org/wiki/')) return '';
  return decodeURIComponent(text.slice('https://en.wikipedia.org/wiki/'.length));
};
const linksOf = (row, key) => Number(row?.[key]?.value) || 0;

const byLinks = (a, b) => b.links - a.links || a.name.localeCompare(b.name);

/**
 * The source works and real subjects from realStoryQuery's answer.
 * Returns null when neither exists. Each card has only fields Wikidata actually sent.
 */
export function parseRealStory(answer) {
  const rows = answer?.results?.bindings ?? [];
  const sources = new Map();
  const subjects = new Map();
  for (const row of rows) {
    const sourceId = itemId(row?.source?.value);
    if (sourceId) {
      const name = realName(row?.sourceLabel?.value);
      const description = clean(row?.sourceDescription?.value);
      const image = thumb(row?.sourceImage?.value);
      const wiki = wikiPage(row?.sourceArticle?.value);
      const publishedYear = yearOf(row?.sourceDate?.value) || yearOf(row?.sourceInception?.value);
      if (name) {
        const kept = sources.get(sourceId) || { id: sourceId, name, description: '', image: '', wiki: '', publishedYear: 0, authors: [], links: 0 };
        kept.description ||= description;
        kept.image ||= image;
        kept.wiki ||= wiki;
        kept.publishedYear ||= publishedYear;
        kept.links = Math.max(kept.links, linksOf(row, 'sourceLinks'));
        const author = realName(row?.sourceAuthorLabel?.value) || realName(row?.sourceCreatorLabel?.value);
        if (author && !kept.authors.includes(author)) kept.authors.push(author);
        sources.set(sourceId, kept);
      }
    }

    const subjectId = itemId(row?.subject?.value);
    if (subjectId) {
      const name = realName(row?.subjectLabel?.value);
      const description = clean(row?.subjectDescription?.value);
      const image = thumb(row?.subjectImage?.value);
      const wiki = wikiPage(row?.subjectArticle?.value);
      const bornYear = yearOf(row?.subjectBorn?.value);
      const diedYear = yearOf(row?.subjectDied?.value);
      const eventYear = yearOf(row?.subjectDate?.value) || yearOf(row?.subjectInception?.value);
      if (name) {
        const kept = subjects.get(subjectId) || { id: subjectId, name, description: '', image: '', wiki: '', bornYear: 0, diedYear: 0, eventYear: 0, links: 0 };
        kept.description ||= description;
        kept.image ||= image;
        kept.wiki ||= wiki;
        kept.bornYear ||= bornYear;
        kept.diedYear ||= diedYear;
        kept.eventYear ||= eventYear;
        kept.links = Math.max(kept.links, linksOf(row, 'subjectLinks'));
        subjects.set(subjectId, kept);
      }
    }
  }
  const keepSource = (entry) => entry.description || entry.wiki || entry.image || entry.publishedYear || entry.authors.length;
  // A main subject is only a real person or event we can date; fictional places and broad concepts
  // have no birth, death or event date and never become "The Real Story".
  const keepSubject = (entry) => !/\bfictional\b/i.test(entry.description)
    && Boolean(entry.bornYear || entry.diedYear || entry.eventYear);
  const keptSources = [...sources.values()].filter(keepSource).sort(byLinks).slice(0, 3)
    .map((entry) => ({ ...entry, authors: entry.authors.slice(0, 2) }));
  const keptSubjects = [...subjects.values()].filter(keepSubject).sort(byLinks).slice(0, 3);
  if (!keptSources.length && !keptSubjects.length) return null;
  return { sources: keptSources, subjects: keptSubjects };
}

/** The section says "The Real Story" only when real people or events are linked. */
export const realStoryHeading = (story) => (story?.subjects?.length ? 'The Real Story' : 'Based on');

/** Dated facts that belong to those cards: publication, birth, death or a recorded event. */
export function realStoryTimeline(story, max = 5) {
  const facts = [];
  for (const source of story?.sources ?? []) {
    if (source.publishedYear) facts.push({ year: source.publishedYear, text: `${source.name} published` });
  }
  for (const subject of story?.subjects ?? []) {
    if (subject.bornYear) facts.push({ year: subject.bornYear, text: `${subject.name} born` });
    if (subject.eventYear) facts.push({ year: subject.eventYear, text: subject.name });
    if (subject.diedYear) facts.push({ year: subject.diedYear, text: `${subject.name} died` });
  }
  const seen = new Set();
  return facts
    .filter((fact) => {
      const key = `${fact.year}|${fact.text}`;
      if (!fact.year || !fact.text || seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .sort((a, b) => a.year - b.year || a.text.localeCompare(b.text))
    .slice(0, max);
}
