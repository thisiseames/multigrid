// Trivia in X-Ray: behind-the-scenes facts from a film's or series' Wikipedia production sections.
// Here without the page so it can be tested. Plan and hand-off notes: notes/plans/xray-trivia.md.

/** The whole article as plain text with "== Heading ==" lines (no reference marks), one request. */
export const wikiTextUrl = (page) => `https://en.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&origin=*&redirects=1&prop=extracts&explaintext=1&exsectionformat=wiki&titles=${encodeURIComponent(String(page).replace(/_/g, ' '))}`;

const PRODUCTION = /^(production|development|pre-production|writing|casting|filming|principal photography|cinematography|design|production design|costumes?|visual effects|special effects|effects|music|soundtrack|score|post-production|editing|linguistics|makeup)\b/i;
const SKIP = /^(plot|premise|synopsis|cast|characters|episodes|release|marketing|home media|reception|box office|critical|accolades|awards|legacy|future|sequel|references|notes|external)/i;

/** The tag a section gets: "Filming", "Casting", "Music"… (the parent's name for a plain "Production"). */
function tagOf(heading) {
  const h = heading.toLowerCase();
  if (/film|photograph|cinematograph|location/.test(h)) return 'Filming';
  if (/cast/.test(h)) return 'Casting';
  if (/music|soundtrack|score/.test(h)) return 'Music';
  if (/effect/.test(h)) return 'Effects';
  if (/writ|screenplay|script/.test(h)) return 'Writing';
  if (/design|costume|makeup/.test(h)) return 'Design';
  if (/linguist/.test(h)) return 'Language';
  if (/edit|post/.test(h)) return 'Editing';
  return 'Production';
}

/** The production sections of an article's plain text: [{ tag, text }], in page order. */
export function productionSections(extract) {
  const lines = String(extract || '').split('\n');
  const out = [];
  let inProduction = false;
  let current = null;
  for (const line of lines) {
    const heading = line.match(/^(=+)\s*(.*?)\s*=+\s*$/);
    if (heading) {
      const level = heading[1].length;
      const name = heading[2];
      if (level === 2) inProduction = PRODUCTION.test(name);
      const take = (level === 2 && inProduction) || (level > 2 && (inProduction || PRODUCTION.test(name)) && !SKIP.test(name));
      current = take ? { tag: tagOf(name), text: '' } : null;
      if (current) out.push(current);
      continue;
    }
    if (current) current.text += `${line} `;
  }
  return out.map((section) => ({ tag: section.tag, text: section.text.replace(/\s+/g, ' ').trim() })).filter((section) => section.text);
}

// A sentence worth showing says something specific happened, not that something was announced or who was cast.
const TELLING = /\b((?:filming|production|photography|shooting) (?:began|started|took place|wrapped|moved)|doubled for|stood in for|named after|named for|derived|inspired by|based on|originally|initially|improvis|insisted|refused|replaced|real|actual|first time|only|record|longest|largest|smallest|built|constructed|shot (?:in|on|at)|filmed (?:in|on|at)|took \d|lasted|days|weeks|months|years|budget|million|cameo|hand-?made|practical|invented|learned|trained|wrote|composed|recorded|designed|modeled|modelled|according to)\b/i;
const DULL = /\b(was announced|were announced|announced (?:that|in)|joined the cast|were added to the cast|was added to the cast|cast (?:in|as) the role|in talks|entered negotiations|was set to|were set to|confirmed (?:that|to)|it was reported|renewed|release date|premiere(?:d)? (?:at|on))\b/i;

/** Sentences of a text (keeps "Dr." and "U.S." together). */
function sentences(text) {
  return String(text).replace(/\b(Mr|Mrs|Ms|Dr|St|Jr|Sr|U\.S|U\.K|No|vs)\./g, '$1§').split(/(?<=[.!?])\s+(?=[A-Z"'“‘])/).map((part) => part.replace(/§/g, '.').trim());
}

/**
 * Up to `max` facts from the production sections: sentences that carry something specific (a place, number,
 * name, or "doubled for"/"named after"/"originally"…), at most `perSection` per tag (5 when the page has only one
 * kind of section), in page order.
 * Each: { tag, text }.
 */
export function triviaFacts(extract, { max = 8, perSection = 2 } = {}) {
  const facts = [];
  const seen = new Set();
  const sections = productionSections(extract);
  // A page with one short "Production" section (many series) may give more from it.
  const tags = new Set(sections.map((section) => section.tag));
  const perTag = tags.size === 1 ? Math.max(perSection, 5) : perSection;
  const taken = new Map();
  for (const section of sections) {
    for (const sentence of sentences(section.text)) {
      if ((taken.get(section.tag) || 0) >= perTag || facts.length >= max) break;
      const words = sentence.split(/\s+/).length;
      if (words < 6 || words > 45 || !TELLING.test(sentence) || DULL.test(sentence) || seen.has(sentence)) continue;
      // A sentence that leans on the one before ("She features…", "The site doubled…") makes no sense alone.
      if (/^(she|he|it|they|this|these|that|those|his|her|their|its|the (?:site|scene|scenes|location|film's|series'|show's|same|latter|former))\b/i.test(sentence)) continue;
      // Long run-on cast lists ("…, …, …, … and …") aren't trivia.
      if ((sentence.match(/,/g) || []).length > 5) continue;
      seen.add(sentence);
      facts.push({ tag: section.tag, text: sentence });
      taken.set(section.tag, (taken.get(section.tag) || 0) + 1);
    }
  }
  return facts;
}

/** The plain text from a wikiTextUrl answer, or ''. */
export const extractOf = (answer) => answer?.query?.pages?.[0]?.extract || '';

/** Wikidata: the English Wikipedia page of the title with this IMDb id (a series from TVmaze). */
export const articleQuery = (imdb) => `SELECT ?article WHERE { ?x wdt:P345 "${String(imdb).replace(/[^\w]/g, '')}". ?article schema:about ?x; schema:isPartOf <https://en.wikipedia.org/>. } LIMIT 1`;
/** The page name ("Black_Doves") from articleQuery's answer, or ''. */
export function articleOf(answer) {
  const url = answer?.results?.bindings?.[0]?.article?.value || '';
  return url.startsWith('https://en.wikipedia.org/wiki/') ? decodeURIComponent(url.slice('https://en.wikipedia.org/wiki/'.length)) : '';
}
