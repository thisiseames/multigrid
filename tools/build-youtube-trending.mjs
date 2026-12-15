// Makes youtube-trending.json for the Home row. YouTube's official Data API supplies the US
// mostPopular chart for each chosen chart category. The API key lives in the GitHub secret
// YOUTUBE_API_KEY. Movies and Shows have no supported YouTube chart — categories 30 and 43 are
// non-assignable store categories — so those two tabs use YouTube search for videos about movies
// and TV shows instead. Long videos come first; thin categories are filled from YouTube's
// medium-length (4–20 minute) English-language search, and live/upcoming items are always left
// out. A category that fails keeps its previous long rows; if everything fails the old file stays.
// Run by .github/workflows/youtube-trending.yml.
//   YOUTUBE_API_KEY=... node tools/build-youtube-trending.mjs

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { MIN_SECONDS, YOUTUBE_CATEGORIES, categoryRows, mergeRows, mixRows } from './youtube-trending-rows.mjs';

const FILE = new URL('../youtube-trending.json', import.meta.url);
const ENDPOINT = 'https://www.googleapis.com/youtube/v3/videos';
const SEARCH_ENDPOINT = 'https://www.googleapis.com/youtube/v3/search';
const KEY = String(process.env.YOUTUBE_API_KEY || '').trim();
const now = Date.now();
const pause = (ms) => new Promise((done) => setTimeout(done, ms));
const SEARCH_QUERY = {
  all: 'trending',
  sports: 'sports highlights',
  comedy: 'late night comedy',
  entertainment: 'hollywood entertainment news',
  science: 'technology',
};

if (!KEY) {
  console.error('YOUTUBE_API_KEY is not set.');
  process.exit(1);
}

let old = {};
try { old = JSON.parse(readFileSync(FILE, 'utf8')); } catch { /* first run */ }
const kept = new Map((old.categories ?? []).map((category) => [category.id, category]));

async function readJSON(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout?.(25000) });
  if (!response.ok) {
    const body = await response.text().catch(() => '');
    throw new Error(`YouTube answered ${response.status}${body ? `: ${body.slice(0, 160)}` : ''}`);
  }
  return response.json();
}

async function chart(category) {
  const url = new URL(ENDPOINT);
  url.searchParams.set('part', 'snippet,statistics,contentDetails');
  url.searchParams.set('chart', 'mostPopular');
  url.searchParams.set('regionCode', 'US');
  url.searchParams.set('maxResults', '50');
  url.searchParams.set('key', KEY);
  if (category.api) url.searchParams.set('videoCategoryId', category.api);
  const answer = await readJSON(url);
  // All and Music keep YouTube's global US chart; the other tabs stay English.
  return categoryRows(answer.items?.length ? answer.items : [], 12, { englishOnly: category.id !== 'all' && category.id !== 'music' });
}

async function videosByIds(ids) {
  const url = new URL(ENDPOINT);
  url.searchParams.set('part', 'snippet,statistics,contentDetails');
  url.searchParams.set('id', ids.join(','));
  url.searchParams.set('maxResults', '50');
  url.searchParams.set('key', KEY);
  const answer = await readJSON(url);
  return categoryRows(answer.items?.length ? answer.items : [], 12, { englishOnly: true });
}

/**
 * Charts are Shorts-heavy for Sports and Entertainment, and Movies and Shows have no supported
 * chart at all (30 and 43 are non-assignable store categories). Search for medium-length videos
 * by view count: inside the category for chart tabs, and across YouTube for Movies and Shows.
 * Search costs 100 quota units, so it only runs when a tab still needs videos; results are
 * filtered to English/Latin-script rows.
 */
async function searchRows(category, duration = 'medium', query = SEARCH_QUERY[category.id] || category.name, order = 'viewCount') {
  const url = new URL(SEARCH_ENDPOINT);
  url.searchParams.set('part', 'id');
  url.searchParams.set('type', 'video');
  url.searchParams.set('q', query);
  if (category.api) url.searchParams.set('videoCategoryId', category.api);
  url.searchParams.set('videoDuration', duration);
  url.searchParams.set('order', order);
  url.searchParams.set('publishedAfter', new Date(now - 14 * 86400000).toISOString());
  url.searchParams.set('regionCode', 'US');
  url.searchParams.set('relevanceLanguage', 'en');
  url.searchParams.set('maxResults', '25');
  url.searchParams.set('key', KEY);
  const answer = await readJSON(url);
  const ids = [...new Set((answer.items ?? []).map((item) => item?.id?.videoId).filter((id) => /^[\w-]{11}$/.test(id || '')))];
  return ids.length ? videosByIds(ids) : [];
}

const categories = [];
for (const category of YOUTUBE_CATEGORIES) {
  let entries = [];
  if (category.searchOnly) {
    // Movies and Shows: YouTube has no supported chart for their store categories, so search
    // for actual movie/TV videos (recaps, analysis, reviews). Relevance keeps the results on
    // topic where view-count order lets any popular video mentioning the words rank first;
    // then order those relevant recent uploads by views and mix the two queries.
    const lists = [];
    for (const query of category.queries ?? []) {
      try {
        const rows = await searchRows(category, 'medium', query, 'relevance');
        lists.push([...rows].sort((a, b) => b.views - a.views));
      } catch (error) {
        console.warn(`${category.name} search (${query}): ${error.message}`);
      }
    }
    entries = mixRows(lists, 12, 3);
  } else {
    try {
      entries = await chart(category);
    } catch (error) {
      console.warn(`${category.name} chart: ${error.message}`);
    }
    if (entries.length < 12) {
      try {
        entries = mergeRows(entries, await searchRows(category), 12);
      } catch (error) {
        console.warn(`${category.name} search: ${error.message}`);
      }
    }
    // Some topics return fewer than 12 medium-length videos, so try long-form too.
    if (entries.length < 12) {
      try {
        entries = mergeRows(entries, await searchRows(category, 'long'), 12);
      } catch (error) {
        console.warn(`${category.name} long search: ${error.message}`);
      }
    }
  }
  if (!entries.length) {
    console.warn(`${category.name}: no usable videos; keeping the last long rows.`);
    const previous = kept.get(category.id);
    const long = (previous?.entries ?? []).filter((entry) => (Number(entry.duration) || 0) >= MIN_SECONDS);
    if (long.length) categories.push({ ...previous, entries: long });
  } else {
    categories.push({ id: category.id, name: category.name, entries });
    console.log(`${category.name}: ${entries.length} videos, first ${entries[0].title}`);
  }
  await pause(250);
}

if (!categories.length) {
  console.error('No category answered, so youtube-trending.json was left as it was.');
  process.exit(0);
}

const next = { updated: Math.floor(now / 1000), region: 'US', categories };
if (JSON.stringify(old.categories ?? []) === JSON.stringify(categories)) {
  console.log(`youtube-trending.json: unchanged (${categories.length} categories).`);
  process.exit(0);
}
writeFileSync(FILE, JSON.stringify(next));
console.log(`youtube-trending.json: ${categories.length} categories, ${categories.reduce((sum, category) => sum + category.entries.length, 0)} videos.`);
