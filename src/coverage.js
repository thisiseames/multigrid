// Coverage: the live events in the Guide that more than one channel is carrying. Pure so the
// grouping can be tested without the page; the page turns each group's room into the existing
// Event Room.
//
// The Guide carries thousands of listings for the next day. Coverage only looks at live shows
// and the next three hours, groups them once by title, and asks each channel for its feed once.
// It never scans the whole Guide again for every show.

import { channelKey, gameForName, sourcesForChannel } from './game-links.js';
import { roomForGame, showKey } from './rooms.js';

export const COVERAGE_WINDOW = 3 * 60 * 60 * 1000;
const MAX_FEEDS = 4;

// A real one-off, not the same news bulletin or league round-up repeated all day. Sports games
// come through the game graph, so this only decides which non-game shows are worth a card.
const EVENT_TITLE = /\b(?:vs?|live|final|finale|premiere|special|election|debate|town hall|awards?|ceremony|championship|cup|playoff|derby|fight|race|grand prix|breaking|storm|hurricane|press conference)\b/i;

const clean = (value) => String(value ?? '').replace(/\s+/g, ' ').trim();
const isLive = (show, now) => show.start <= now && now < show.end;
const isEventShow = (show) => Boolean(show.special || show.premiere || show.finale || EVENT_TITLE.test(show.title));

/**
 * @param {object} input
 * @param {Array} input.shows flat Guide listings: { channel, name, input, title, start, end, special? }
 * @param {object} input.data loadGameData() shape: games, guide, catalog, zlive
 * @param {Array} input.favorites
 * @param {Array} input.tiles
 * @param {number} input.now
 * @returns {Array} one entry per event with at least two playable feeds
 */
export function coverageGroups({ shows = [], data = {}, favorites = [], tiles = [], now = Date.now() } = {}) {
  const until = now + COVERAGE_WINDOW;
  const listings = (Array.isArray(shows) ? shows : [])
    .filter((show) => show && show.title && (show.channel || show.name)
      && Number.isFinite(Number(show.start)) && Number.isFinite(Number(show.end)))
    .map((show, order) => ({
      channel: clean(show.channel || show.name),
      name: clean(show.name || show.channel),
      input: clean(show.input),
      title: clean(show.title),
      start: Number(show.start),
      end: Number(show.end),
      order,
      special: show.special === true,
      premiere: show.premiere === true,
      finale: show.finale === true,
    }))
    .filter((show) => show.title && show.channel && show.end > now && show.start < until);
  if (!listings.length) return [];

  const catalog = Array.isArray(data.catalog) ? data.catalog : [];
  const zlive = Array.isArray(data.zlive) ? data.zlive : [];
  const games = Array.isArray(data.games) ? data.games : [];
  const withGuide = { ...data, guide: listings };

  // One source lookup per channel, not one per show.
  const sourceCache = new Map();
  const sourceFor = (channel) => {
    const key = channelKey(channel);
    if (!key) return null;
    if (!sourceCache.has(key)) {
      const sources = sourcesForChannel(channel, { favorites, catalog, zlive });
      sourceCache.set(key, sources.find((source) => source?.input) ?? null);
    }
    return sourceCache.get(key);
  };

  // One game lookup per title, and one room per game, not one per channel listing.
  const gameCache = new Map();
  const gameFor = (title) => {
    const key = showKey(title);
    if (!gameCache.has(key)) gameCache.set(key, gameForName(games, title));
    return gameCache.get(key);
  };
  const gameRooms = new Map();
  const roomFor = (game, mainInput) => {
    if (!gameRooms.has(game.key)) {
      gameRooms.set(game.key, roomForGame(game, withGuide, { favorites, tiles, mainInput }));
    }
    return gameRooms.get(game.key);
  };

  const groups = new Map();
  const byTitle = new Map();

  for (const show of listings) {
    const game = gameFor(show.title);
    if (game) {
      const room = roomFor(game, show.input);
      if (!room || room.feeds.length < 2 || groups.has(room.key)) continue;
      groups.set(room.key, {
        key: room.key,
        label: room.label,
        kind: room.kind,
        starts: room.starts,
        ends: room.ends,
        live: isLive(show, now),
        total: room.total ?? room.feeds.length,
        room,
      });
      continue;
    }
    const key = showKey(show.title);
    if (!key) continue;
    if (!byTitle.has(key)) byTitle.set(key, []);
    byTitle.get(key).push(show);
  }

  // One pass per title: overlapping airings become one cluster, never one scan per show.
  for (const [key, list] of byTitle) {
    list.sort((a, b) => (a.start - b.start) || (a.order - b.order));
    let cluster = [];
    let clusterEnd = 0;
    const flush = () => {
      if (cluster.length < 2 || !cluster.some(isEventShow)) return;
      const feeds = [];
      const seen = new Set();
      for (const show of cluster) {
        const source = sourceFor(show.channel);
        if (!source?.input || seen.has(source.input)) continue;
        seen.add(source.input);
        feeds.push({ input: source.input, kind: clean(source.kind), name: show.channel || source.name || 'Feed' });
      }
      for (const tile of Array.isArray(tiles) ? tiles : []) {
        if (!tile?.input || showKey(tile.title) !== key || seen.has(tile.input)) continue;
        seen.add(tile.input);
        feeds.push({ input: tile.input, kind: 'tile', name: clean(tile.title) || 'Feed' });
      }
      if (feeds.length < 2) return;
      const starts = Math.min(...cluster.map((show) => show.start));
      const ends = Math.max(...cluster.map((show) => show.end));
      const room = {
        key: `show:${key}:${starts}`,
        label: cluster[0].title,
        kind: 'show',
        starts,
        ends,
        total: feeds.length,
        feeds: feeds.slice(0, MAX_FEEDS),
      };
      if (!groups.has(room.key)) {
        groups.set(room.key, {
          key: room.key,
          label: room.label,
          kind: room.kind,
          starts: room.starts,
          ends: room.ends,
          live: cluster.some((show) => isLive(show, now)),
          total: room.total,
          room,
        });
      }
    };
    for (const show of list) {
      if (!cluster.length || show.start < clusterEnd) {
        cluster.push(show);
        clusterEnd = Math.max(clusterEnd, show.end);
      } else {
        flush();
        cluster = [show];
        clusterEnd = show.end;
      }
    }
    flush();
  }

  return [...groups.values()].sort((a, b) => (Number(b.live) - Number(a.live))
    || (a.starts - b.starts)
    || a.label.localeCompare(b.label));
}
