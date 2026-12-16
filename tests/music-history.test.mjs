import { test } from 'node:test';
import assert from 'node:assert/strict';
import { HISTORY_LIMIT, addPlay, historyYears, latestUnfinished, progressFraction, pruneHistory, recapOf, recentSongs, worthContinuing } from '../src/music-history.js';

const DAY = 24 * 60 * 60 * 1000;
const play = (n, extra = {}) => ({ id: `vid${n}`, title: `Song ${n}`, artist: 'Artist', album: 'Album', at: Date.UTC(2026, 5, 1) + n * 1000, ms: 60000, ...extra });

test('addPlay puts the newest play first and keeps the limit', () => {
  const log = Array.from({ length: HISTORY_LIMIT }, (_, n) => play(n));
  const out = addPlay(log, play(9999));
  assert.equal(out.length, HISTORY_LIMIT);
  assert.equal(out[0].title, 'Song 9999');
  assert.equal(out.at(-1).title, 'Song 998');
});

test('pruneHistory drops old and malformed entries', () => {
  const now = Date.UTC(2026, 11, 16);
  const log = [play(1, { at: now }), play(2, { at: now - 400 * DAY }), null, { title: 'No time' }, { at: now }];
  assert.deepEqual(pruneHistory(log, now).map((e) => e.title), ['Song 1']);
});

test('recentSongs keeps the latest play of each song, newest first', () => {
  const log = [play(3), play(2), play(3, { at: play(3).at + 5000 }), play(1, { id: '', title: 'Same', artist: 'X' }), play(0, { id: '', title: 'Same', artist: 'X' })];
  assert.deepEqual(recentSongs(log, 10).map((e) => e.title), ['Song 3', 'Song 2', 'Same']);
  assert.equal(recentSongs(log, 2).length, 2);
});

test('recapOf totals the year and ranks top artists, songs and albums', () => {
  const log = [
    { id: 'a', title: 'One', artist: 'Drake', album: 'Views', cover: 'c1', at: Date.UTC(2026, 1, 1), ms: 200000 },
    { id: 'a', title: 'One', artist: 'Drake', album: 'Views', cover: 'c1', at: Date.UTC(2026, 1, 2), ms: 100000 },
    { id: 'b', title: 'Two', artist: 'SZA', album: 'SOS', cover: 'c2', at: Date.UTC(2026, 1, 3), ms: 150000 },
    { id: 'c', title: 'Old', artist: 'Drake', album: 'Views', cover: 'c1', at: Date.UTC(2025, 5, 1), ms: 999999 },
  ];
  const recap = recapOf(log, 2026);
  assert.equal(recap.plays, 3);
  assert.equal(recap.ms, 450000);
  assert.deepEqual(recap.artists.map((a) => [a.name, a.plays, a.ms]), [['Drake', 2, 300000], ['SZA', 1, 150000]]);
  assert.deepEqual(recap.songs.map((s) => [s.title, s.plays, s.ms]), [['One', 2, 300000], ['Two', 1, 150000]]);
  assert.deepEqual(recap.albums.map((a) => [a.name, a.plays, a.ms]), [['Views', 2, 300000], ['SOS', 1, 150000]]);
  assert.equal(recapOf(log, 2024).plays, 0);
});

test('recapOf skips placeholder album names and caps each top list at five', () => {
  const log = Array.from({ length: 8 }, (_, n) => ({ id: `s${n}`, title: `Song ${n}`, artist: `Artist ${n}`, album: 'Music', at: Date.UTC(2026, 2, 1 + n), ms: 1000 * (n + 1) }));
  const recap = recapOf(log, 2026);
  assert.equal(recap.albums.length, 0);
  assert.equal(recap.artists.length, 5);
  assert.equal(recap.songs.length, 5);
  assert.equal(recap.songs[0].title, 'Song 7');
});

test('historyYears has the current year first and each year with plays', () => {
  const log = [{ at: new Date(2024, 5, 1).getTime() }, { at: new Date(2026, 5, 1).getTime() }, { at: new Date(2025, 5, 1).getTime() }];
  assert.deepEqual(historyYears(log, 2026), [2026, 2025, 2024]);
  assert.deepEqual(historyYears([], 2026), [2026]);
});

test('worthContinuing wants a real partial play of a playable list', () => {
  const now = Date.UTC(2026, 11, 16);
  const tracks = [{ id: 'abcdefghijk' }, { id: 'abcdefghijl' }];
  const base = { updatedAt: now, tracks, index: 0, at: 30, length: 180, finished: false };
  assert.equal(worthContinuing(base, now), true);
  assert.equal(worthContinuing({ ...base, at: 5 }, now), false);
  assert.equal(worthContinuing({ ...base, at: 170 }, now), false);
  assert.equal(worthContinuing({ ...base, finished: true }, now), false);
  assert.equal(worthContinuing({ ...base, updatedAt: now - 60 * DAY }, now), false);
  assert.equal(worthContinuing({ ...base, tracks: [] }, now), false);
  assert.equal(worthContinuing({ ...base, index: 1, at: 100 }, now), true);
  assert.equal(worthContinuing({ ...base, index: 1, at: 170 }, now), false);
});

test('latestUnfinished picks the newest unfinished and progressFraction reads the bar', () => {
  const now = Date.UTC(2026, 11, 16);
  const tracks = [{ id: 'abcdefghijk' }, { id: 'abcdefghijl' }, { id: 'abcdefghijm' }, { id: 'abcdefghijn' }];
  const older = { key: 'a', updatedAt: now - 5000, tracks, index: 0, at: 30, length: 180, finished: false };
  const newer = { key: 'b', updatedAt: now, tracks, index: 1, at: 90, length: 180, finished: false };
  const done = { key: 'c', updatedAt: now + 1, tracks, index: 0, at: 90, length: 180, finished: true };
  assert.equal(latestUnfinished({ a: older, b: newer, c: done }, now).key, 'b');
  assert.equal(latestUnfinished({}, now), null);
  assert.ok(Math.abs(progressFraction(newer) - 0.375) < 0.001);
  assert.equal(progressFraction({ tracks: [{ id: 'x' }], at: 90, length: 180 }), 0.5);
  assert.equal(progressFraction({ tracks: [{ id: 'x' }], at: 90, length: 0 }), 0);
});
