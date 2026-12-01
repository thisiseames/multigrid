// Follow a story (Reader): a followed story becomes a thread; new Reader articles on the same story join it.
// Here without the page so it can be tested. Plan and hand-off notes: notes/plans/follow-story.md.

export const THREADS_KEY = 'multigrid.followstories.v1';
export const CLOSE_DAYS = 14;
const DAY = 86400000;
const MAX_WORDS = 6;

// Capitalised words that start sentences or headlines but don't name anything.
const COMMON = new Set(`a an the and or but of to in on at for with from by as is are was were be been being it its this that these those
how why what when where who which will would can could should may might must has have had do does did not no yes new more most
after before over under into about up down out off than then there here our your their his her my we you they he she i
says said say live watch video photos update updates breaking report reports exclusive analysis opinion review explainer
first last next top best big woman people police government`.split(/\s+/));
const MONTHS = new Set('january february march april may june july august september october november december jan feb mar apr jun jul aug sep sept oct nov dec monday tuesday wednesday thursday friday saturday sunday mon tue tues wed thu thur thurs fri sat sun'.split(' '));

const norm = (text) => String(text || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[’']s\b/g, '').replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

const HEADLINE_VERBS = new Set(`gets says faces pays sets talks reveals shares makes takes opens explains admits joins slams calls announces
confirms drops teases is was are has have will to at in on for and with as after over vs v debuts returns wins loses signs leaves hits
stars celebrates responds addresses breaks gives brings launches sues files`.split(/\s+/));
const isCap = (word) => /^[A-Z][a-zA-Z.&-]*$/.test(word) && !COMMON.has(word.toLowerCase());
const cleanWord = (raw) => raw.replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9.&-]+$/g, '').replace(/'s$/i, '').replace(/\.$/, (dot, at, all) => (/^([A-Z]\.)+$/.test(all) ? dot : ''));
const sentences = (text) => String(text || '').replace(/[“”"‘’]/g, "'").split(/(?<=[.!?])\s+|\s+[—–-]\s+|:\s+/).filter(Boolean);
/** Words written with a capital in the middle of a sentence: names (sentence starts and Title Case don't count). */
function midCaps(text) {
  const out = new Set();
  for (const sentence of sentences(text)) {
    const tokens = sentence.split(/\s+/).map(cleanWord).filter(Boolean);
    tokens.forEach((word, at) => { if (at > 0 && isCap(word)) out.add(word.toLowerCase()); });
  }
  return out;
}
const titleCase = (text) => {
  const long = String(text || '').split(/\s+/).map(cleanWord).filter((word) => word.length > 3);
  return long.length >= 4 && long.filter((word) => /^[A-Z]/.test(word)).length / long.length > 0.6;
};

/**
 * The names a story is about: people, places, teams and organisations in its headline (then its summary) —
 * "Scottie Barnes", "Raptors", "Toronto". A capital only counts in the middle of a sentence; a sentence's first word
 * only as part of a longer name. In a Title Case headline every word has a capital, so a word counts only if the
 * summary writes it with one too. Up to 6, headline first.
 */
export function keyWords(item) {
  const out = [];
  const add = (phrase) => {
    const clean = phrase.trim().replace(/^(The|A|An)\s+/, '');
    const key = norm(clean);
    if (!key || key.length < 3 || out.some((word) => norm(word) === key)) return;
    if (key.split(' ').every((part) => COMMON.has(part) || MONTHS.has(part) || /^\d+$/.test(part))) return;
    out.push(clean);
  };
  // A Title Case headline usually leads with its subject: the words before its first verb ("Pedro Pascal Gets…",
  // "Los Angeles Faces…").
  if (titleCase(item?.title)) {
    const words = String(item.title).split(/\s+/).map(cleanWord);
    const verb = words.findIndex((word, at) => at > 0 && HEADLINE_VERBS.has(word.toLowerCase()));
    if (verb >= 2 && verb <= 4 && words.slice(0, verb).every(isCap)) add(words.slice(0, verb).join(' '));
  }
  const summaryCaps = midCaps(item?.summary);
  const summaryAnyCaps = new Set(String(item?.summary || '').split(/\s+/).map(cleanWord).filter((word) => /^[A-Z]/.test(word)).map((word) => word.toLowerCase()));
  const titleIsTitleCase = titleCase(item?.title);
  for (const [text, isTitle] of [[item?.title, true], [item?.summary, false]]) {
    for (const sentence of sentences(text)) {
      const raws = sentence.split(/\s+/).filter(Boolean);
      const words = raws.map(cleanWord);
      let run = [];
      const flush = () => {
        // A sentence's first word alone is just a capital letter, not a name.
        if (run.length === 1 && run[0].at === 0 && !summaryCaps.has(run[0].word.toLowerCase())) { run = []; return; }
        if (run.length) add(run.map((part) => part.word).join(' '));
        run = [];
      };
      words.forEach((word, at) => {
        let name = isCap(word) && !MONTHS.has(word.toLowerCase());
        if (name && isTitle && titleIsTitleCase) name = summaryAnyCaps.has(word.toLowerCase()) || /^[A-Z]{2,}|\./.test(word);
        if (name) run.push({ word, at }); else flush();
        if (/[,;!?)]$/.test(raws[at])) flush();
      });
      flush();
    }
    if (out.length >= MAX_WORDS) break;
  }
  return out.slice(0, MAX_WORDS);
}

/**
 * Whether an article is part of a thread: two of its words, or its lead name (the first, when it's two words or
 * more, like "Nidal Hasan") on its own. Other names alone ("Los Angeles", "Premier League") aren't enough.
 */
export function inThread(item, words) {
  const text = ` ${norm(`${item?.title || ''} ${item?.summary || ''}`)} `;
  const has = (word) => { const key = norm(word); return key && text.includes(` ${key} `); };
  const hits = (words || []).filter(has);
  const lead = (words || [])[0];
  return hits.length >= 2 || Boolean(lead && norm(lead).includes(' ') && has(lead));
}

/** A new thread from a story you follow. Its name is the story's headline, shortened. */
export function newThread(item, now = Date.now()) {
  const title = String(item?.title || '').trim();
  const name = title.length > 60 ? `${title.slice(0, 57).replace(/\s+\S*$/, '')}…` : title;
  return { id: String(item?.id || now), name, words: keyWords(item), from: item?.id || '', at: now };
}

/** The thread's articles, newest first: the story you followed and every match from up to 3 days before it. */
export function threadItems(thread, items) {
  const start = (thread?.at || 0) - 3 * DAY;
  return (items || [])
    .filter((item) => item.id === thread.from || ((item.time || 0) >= start && inThread(item, thread.words)))
    .sort((a, b) => (b.time || 0) - (a.time || 0));
}

/** Unread articles in the thread. */
export const newCount = (thread, items, read) => threadItems(thread, items).filter((item) => !read?.has(item.id)).length;

/** A thread with nothing new for 14 days (and followed at least that long ago) has run its course. */
export function isClosed(thread, items, now = Date.now()) {
  const newest = Math.max(thread?.at || 0, ...threadItems(thread, items).map((item) => item.time || 0));
  return now - newest > CLOSE_DAYS * DAY;
}

/* Kept on this device and synced (the threads, not what's been read). */
export function readThreads(storage = globalThis.localStorage) {
  try {
    const list = JSON.parse(storage?.getItem(THREADS_KEY) || '[]');
    return Array.isArray(list) ? list.filter((thread) => thread?.id && Array.isArray(thread.words)) : [];
  } catch { return []; }
}
export function writeThreads(list, storage = globalThis.localStorage) {
  try { storage?.setItem(THREADS_KEY, JSON.stringify(list)); } catch { /* full: kept for this visit */ }
  globalThis.dispatchEvent?.(new CustomEvent('multigrid:followstories'));
}
/** Whether a story starts or belongs to a followed thread (the one it started, if any). */
export const threadFor = (itemId, list = readThreads()) => list.find((thread) => thread.from === itemId) || null;
