// YouTube Shorts: the channels in the YouTube folder, the remembered selection, and the
// round-robin feed built from their Shorts tabs. Pure helpers; the page supplies the reader
// and the player.

import { channelFavoriteInput, parseSource } from './sources.js';

export const SHORTS_KEY = 'multigrid.shorts.v1';

const clean = (value) => String(value ?? '').replace(/\s+/g, ' ').trim();
const channelIdOf = (input) => {
  const text = channelFavoriteInput(input);
  const path = text.match(/youtube\.com\/channel\/(UC[\w-]{22})(?:\/|$)/i)?.[1];
  if (path) return path;
  const source = parseSource(text);
  const list = source.ok && source.kind === 'youtube' ? source.youtube?.list : '';
  return list?.startsWith('UU') ? `UC${list.slice(2)}` : '';
};

/** The unique YouTube channels in the YouTube folder, in their saved order. */
export function uniqueYouTubeChannels(favorites = []) {
  const out = [];
  const seen = new Set();
  for (const item of Array.isArray(favorites) ? favorites : []) {
    if (String(item?.group || '').trim().toLocaleLowerCase() !== 'youtube') continue;
    const id = channelIdOf(item.input);
    if (!id || seen.has(id)) continue;
    seen.add(id);
    out.push({
      id,
      name: clean(item.name) || id,
      avatar: clean(item.logo || item.poster) || `https://unavatar.io/youtube/${encodeURIComponent(id)}`,
    });
  }
  return out;
}

const emptySettings = () => ({ v: 1, channels: [], excluded: [] });
const cleanList = (value) => (Array.isArray(value) ? value.filter((item) => typeof item === 'string') : []);

export function readShortsSettings() {
  try {
    const value = JSON.parse(localStorage.getItem(SHORTS_KEY) || 'null');
    if (!value || value.v !== 1) return emptySettings();
    return {
      v: 1,
      channels: Array.isArray(value.channels) ? value.channels.filter((item) => item && typeof item.id === 'string') : [],
      excluded: cleanList(value.excluded),
    };
  } catch {
    return emptySettings();
  }
}

export function writeShortsSettings(settings) {
  try {
    localStorage.setItem(SHORTS_KEY, JSON.stringify({
      v: 1,
      channels: Array.isArray(settings?.channels) ? settings.channels : [],
      excluded: cleanList(settings?.excluded),
    }));
    return true;
  } catch {
    return false;
  }
}

/** The channels ticked in the remembered selection. An empty selection means all.
    Pass the folder's current channels so a channel added later joins automatically. */
export function selectedShortsChannels(settings, all = null) {
  const excluded = new Set(cleanList(settings?.excluded));
  const base = Array.isArray(all) ? all : (Array.isArray(settings?.channels) ? settings.channels : []);
  return base.filter((channel) => channel?.id && !excluded.has(channel.id));
}

/**
 * Mix unseen Shorts into the cards after the one being watched, one new Short per existing card.
 * New channels then join without moving the current card, which matters for a scroll-snap list.
 */
export function mergeShortsAfter(feed, incoming, at = 0) {
  const base = Array.isArray(feed) ? [...feed] : [];
  const seen = new Set(base.map((item) => item?.id).filter(Boolean));
  const add = (Array.isArray(incoming) ? incoming : []).filter((item) => item?.id && !seen.has(item.id));
  if (!add.length) return base;
  const head = base.slice(0, Math.min(Math.max(0, Number(at) || 0) + 1, base.length));
  const tail = base.slice(head.length);
  const out = [...head];
  let used = 0;
  // Put one new Short between each Short already after the current card. That mixes the new
  // channels into the feed without moving the card being watched.
  for (const item of tail) {
    if (used < add.length) out.push(add[used++]);
    out.push(item);
  }
  while (used < add.length) out.push(add[used++]);
  return out;
}

/**
 * Round-robin: one Short from each channel in each round, then the next round. A channel with
 * no Shorts is skipped; the same Short id appears once.
 */
export function roundRobinShorts(channels = [], { seen: watchedIds = null } = {}) {
  // Watched Shorts come after every one you haven't watched, each part one channel at a time.
  if (watchedIds?.size) {
    const part = (watched) => roundRobinShorts((Array.isArray(channels) ? channels : []).map((channel) => ({
      ...channel,
      shorts: (channel?.shorts || []).filter((item) => watchedIds.has(String(item?.id)) === watched),
    })));
    return [...part(false), ...part(true)];
  }
  const lists = (Array.isArray(channels) ? channels : [])
    .filter((channel) => channel?.id && Array.isArray(channel.shorts) && channel.shorts.length)
    .map((channel) => ({ channel, shorts: channel.shorts }));
  const out = [];
  const seen = new Set();
  for (let round = 0; ; round += 1) {
    let added = false;
    for (const { channel, shorts } of lists) {
      const item = shorts[round];
      if (!item?.id || seen.has(item.id)) continue;
      seen.add(item.id);
      out.push({ ...item, channel });
      added = true;
    }
    if (!added) break;
  }
  return out;
}

// Watched Shorts (synced, notes/plans/shorts-watched.md): { id: when }, the newest 1,000 kept.
export const SHORTS_SEEN_KEY = 'multigrid.shortsseen.v1';
const SHORTS_SEEN_MAX = 1000;
const shortId = (id) => /^[\w-]{11}$/.test(String(id || ''));
export function shortsSeenMap(storage = globalThis.localStorage) {
  try { return JSON.parse(storage?.getItem(SHORTS_SEEN_KEY) || '{}') || {}; } catch { return {}; }
}
export const readShortsSeen = (storage) => new Set(Object.keys(shortsSeenMap(storage)));
export function trimShortsSeen(map) {
  return Object.fromEntries(Object.entries(map || {}).filter(([id, at]) => shortId(id) && Number.isFinite(at)).sort((a, b) => b[1] - a[1]).slice(0, SHORTS_SEEN_MAX));
}
export function writeShortsSeen(map, storage = globalThis.localStorage) {
  try { storage?.setItem(SHORTS_SEEN_KEY, JSON.stringify(trimShortsSeen(map))); } catch { /* full */ }
}
export function markShortSeen(id, { storage = globalThis.localStorage, now = Date.now() } = {}) {
  if (!shortId(id)) return;
  const map = shortsSeenMap(storage);
  if (map[id]) return;
  map[id] = now;
  writeShortsSeen(map, storage);
  globalThis.dispatchEvent?.(new CustomEvent('multigrid:shortsseen'));
}
export const mergeShortsSeen = (mine, theirs) => trimShortsSeen({ ...(theirs || {}), ...(mine || {}) });
