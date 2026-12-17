import { test } from 'node:test';
import assert from 'node:assert/strict';
import { HISTORY_LIMIT, addPlay, historyYears, latestUnfinished, periodBounds, progressFraction, pruneHistory, recapOf, recapPeriod, recapTrend, recentSongs, weekBars, worthContinuing, yearBounds } from '../src/music-history.js';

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


test('periodBounds gives local week (Monday), month and year ranges with the previous period', () => {
  const now = new Date(2026, 11, 16, 15, 30).getTime(); // Wednesday, Dec 16 2026 local
  const week = periodBounds('week', now);
  assert.equal(week.start, new Date(2026, 11, 14).getTime());
  assert.equal(week.end, new Date(2026, 11, 21).getTime());
  assert.equal(week.prevStart, new Date(2026, 11, 7).getTime());
  assert.equal(week.prevEnd, week.start);
  const sunday = periodBounds('week', new Date(2026, 11, 20, 23).getTime());
  assert.equal(sunday.start, new Date(2026, 11, 14).getTime());
  const month = periodBounds('month', now);
  assert.equal(month.start, new Date(2026, 11, 1).getTime());
  assert.equal(month.end, new Date(2027, 0, 1).getTime());
  assert.equal(month.prevStart, new Date(2026, 10, 1).getTime());
  assert.equal(month.prevEnd, month.start);
  const year = periodBounds('year', now);
  assert.equal(year.start, new Date(2026, 0, 1).getTime());
  assert.equal(year.end, new Date(2027, 0, 1).getTime());
  assert.equal(year.prevStart, new Date(2025, 0, 1).getTime());
  assert.equal(year.prevEnd, year.start);
  assert.deepEqual(yearBounds(2024).start, new Date(2024, 0, 1).getTime());
  assert.deepEqual(periodBounds('year', new Date(2024, 5, 1).getTime()).end, new Date(2025, 0, 1).getTime());
});

test('recapPeriod totals the period, compares with the one before and keeps the top lists', () => {
  const now = new Date(2026, 11, 16, 12).getTime();
  const at = (month, day, hour = 12) => new Date(2026, month, day, hour).getTime();
  const log = [
    { id: 'a', title: 'This week', artist: 'Drake', album: 'Views', at: at(11, 15), ms: 180000 },
    { id: 'b', title: 'Monday', artist: 'SZA', album: 'SOS', at: at(11, 14), ms: 120000 },
    { id: 'c', title: 'Last week', artist: 'Drake', album: 'Views', at: at(11, 10), ms: 600000 },
    { id: 'd', title: 'Earlier month', artist: 'Drake', album: 'Views', at: at(11, 2), ms: 240000 },
    { id: 'e', title: 'Last month', artist: 'SZA', album: 'SOS', at: at(10, 20), ms: 900000 },
  ];
  const week = recapPeriod(log, 'week', now);
  assert.equal(week.period, 'week');
  assert.equal(week.plays, 2);
  assert.equal(week.ms, 300000);
  assert.equal(week.previousMs, 600000);
  assert.equal(week.previousPlays, 1);
  assert.deepEqual(week.artists.map((a) => a.name), ['Drake', 'SZA']);
  assert.deepEqual(week.songs.map((a) => a.title), ['This week', 'Monday']);
  const month = recapPeriod(log, 'month', now);
  assert.equal(month.plays, 4);
  assert.equal(month.ms, 1140000);
  assert.equal(month.previousMs, 900000);
  const year = recapPeriod(log, 'year', now);
  assert.equal(year.plays, 5);
  assert.equal(year.previousMs, 0);
  assert.equal(recapPeriod([], 'week', now).plays, 0);
});

test('weekBars splits listening into Monday-first local days', () => {
  const now = new Date(2026, 11, 16, 12).getTime(); // Wednesday
  const log = [
    { at: new Date(2026, 11, 14, 9).getTime(), ms: 60000 },  // Monday
    { at: new Date(2026, 11, 16, 10).getTime(), ms: 120000 }, // Wednesday (today)
    { at: new Date(2026, 11, 16, 18).getTime(), ms: 30000 },  // Wednesday again
    { at: new Date(2026, 11, 20, 23).getTime(), ms: 45000 },  // Sunday
    { at: new Date(2026, 11, 13, 23).getTime(), ms: 999999 }, // previous Sunday, not this week
    { at: new Date(2026, 11, 21, 0).getTime(), ms: 888888 },  // next Monday, not this week
  ];
  const days = weekBars(log, now);
  assert.deepEqual(days.map((d) => d.label), ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']);
  assert.deepEqual(days.map((d) => d.ms), [60000, 0, 150000, 0, 0, 0, 45000]);
  assert.deepEqual(days.map((d) => d.plays), [1, 0, 2, 0, 0, 0, 1]);
  assert.equal(days[0].start, new Date(2026, 11, 14).getTime());
});

test('recapTrend reports up, down and same listening time', () => {
  assert.deepEqual(recapTrend(300000, 100000), { direction: 'up', ms: 200000 });
  assert.deepEqual(recapTrend(100000, 300000), { direction: 'down', ms: 200000 });
  assert.deepEqual(recapTrend(100000, 100000), { direction: 'same', ms: 0 });
  assert.deepEqual(recapTrend(0, 0), { direction: 'same', ms: 0 });
  assert.deepEqual(recapTrend(null, -5), { direction: 'same', ms: 0 });
});
