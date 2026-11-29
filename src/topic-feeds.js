// Topic feeds in Reels: a live YouTube Shorts search for a topic, played in the vertical scroller; saved topics are
// Reels rows (synced). Here without the page so it can be tested. Plan: notes/plans/topic-feeds.md.

import { ageDays } from './music-videos.js';

export const READER = 'https://r.jina.ai/';
export const TOPIC_PREFIX = 'shortsearch:';
export const MIN_VIEWS = 1000;
export const FRESH_DAYS = 30;
export const TOPICS_KEY = 'multigrid.topics.v1';

const clean = (text) => String(text || '').replace(/\s+/g, ' ').trim();
export const topicInput = (topic) => `${TOPIC_PREFIX}${clean(topic)}`;
export const topicOf = (input) => (String(input || '').startsWith(TOPIC_PREFIX) ? clean(String(input).slice(TOPIC_PREFIX.length)) : '');
// "This week" (sp=EgIIAw==), double-encoded so it survives the reader; it also brings each Short's age.
export const topicSearchUrl = (topic) => `${READER}https://www.youtube.com/results?search_query=${encodeURIComponent(`${clean(topic)} #shorts`)}&sp=EgIIAw%253D%253D`;

/** "12K views" → 12000, "3.3M views" → 3300000, "No views" → 0. */
export function viewCount(text) {
  const found = String(text || '').replace(/,/g, '').match(/([\d.]+)\s*([KMB])?/i);
  if (!found) return 0;
  const n = Number(found[1]) || 0;
  const unit = (found[2] || '').toUpperCase();
  return Math.round(n * (unit === 'K' ? 1e3 : unit === 'M' ? 1e6 : unit === 'B' ? 1e9 : 1));
}

/**
 * The feed's Shorts: under MIN_VIEWS left out (mostly spam/reuploads); when ages are known, newest first and older
 * than FRESH_DAYS dropped (unless that leaves fewer than 10); otherwise YouTube's order.
 */
export function topicShorts(shorts, { minViews = MIN_VIEWS, freshDays = FRESH_DAYS } = {}) {
  const list = (shorts || []).filter((item) => item?.id && viewCount(item.views) >= minViews);
  const dated = list.filter((item) => Number.isFinite(ageDays(item.when)));
  if (dated.length < list.length / 2) return list;
  const sorted = [...list].sort((a, b) => ageDays(a.when) - ageDays(b.when));
  const fresh = sorted.filter((item) => ageDays(item.when) <= freshDays);
  return fresh.length >= 10 ? fresh : sorted;
}

/** Saved topics, in the order you keep them. */
export function readTopics(storage = globalThis.localStorage) {
  try {
    const list = JSON.parse(storage?.getItem(TOPICS_KEY) || '[]');
    return Array.isArray(list) ? list.map(clean).filter(Boolean) : [];
  } catch { return []; }
}
export function writeTopics(list, storage = globalThis.localStorage) {
  const out = [];
  for (const topic of (list || []).map(clean).filter(Boolean)) if (!out.some((other) => other.toLowerCase() === topic.toLowerCase())) out.push(topic);
  try { storage?.setItem(TOPICS_KEY, JSON.stringify(out)); } catch { /* full */ }
  globalThis.dispatchEvent?.(new CustomEvent('multigrid:topics'));
  return out;
}
export const hasTopic = (list, topic) => (list || []).some((other) => other.toLowerCase() === clean(topic).toLowerCase());
