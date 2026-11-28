// Coverage: the live events in the Guide that more than one channel is carrying. Pure so the
// grouping can be tested without the page; the page turns each group's room into the existing
// Event Room.

import { gameForName } from './game-links.js';
import { roomForGame, roomForShow } from './rooms.js';

/**
 * @param {object} input
 * @param {Array} input.shows flat Guide listings: { channel, name, input, title, start, end }
 * @param {object} input.data loadGameData() shape: games, guide, catalog, zlive
 * @param {Array} input.favorites
 * @param {Array} input.tiles
 * @param {number} input.now
 * @returns {Array} one entry per event with at least two playable feeds
 */
export function coverageGroups({ shows = [], data = {}, favorites = [], tiles = [], now = Date.now() } = {}) {
  const guide = (Array.isArray(shows) ? shows : []).map((show) => ({
    channel: show.channel || show.name || '',
    name: show.name || show.channel || '',
    input: show.input || '',
    title: show.title,
    start: Number(show.start) || 0,
    end: Number(show.end) || 0,
    next: null,
  }));
  const withGuide = { ...data, guide };
  const groups = new Map();

  for (const show of guide) {
    if (!show.title || !show.start || !show.end) continue;
    let room = null;
    const game = gameForName(data.games, show.title);
    if (game) room = roomForGame(game, withGuide, { favorites, tiles, mainInput: show.input });
    if (!room) {
      room = roomForShow(show, withGuide, { favorites, tiles, mainInput: show.input });
    }
    if (!room || room.feeds.length < 2 || groups.has(room.key)) continue;
    groups.set(room.key, {
      key: room.key,
      label: room.label,
      kind: room.kind,
      starts: room.starts,
      ends: room.ends,
      live: show.start <= now && now < show.end,
      total: room.total ?? room.feeds.length,
      room,
    });
  }

  return [...groups.values()].sort((a, b) => (Number(b.live) - Number(a.live))
    || (a.starts - b.starts)
    || a.label.localeCompare(b.label));
}
