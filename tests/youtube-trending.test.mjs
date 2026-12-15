import test from 'node:test';
import assert from 'node:assert/strict';
import { MIN_SECONDS, YOUTUBE_CATEGORIES, categoryRows, durationSeconds, mergeRows, mixRows, videoRow } from '../tools/youtube-trending-rows.mjs';

const video = (id, overrides = {}) => ({
  id,
  snippet: {
    title: 'A video title',
    channelTitle: 'A channel',
    publishedAt: '2026-11-26T12:00:00Z',
    liveBroadcastContent: 'none',
    thumbnails: { high: { url: 'https://i.ytimg.com/vi/abcdefghijk/hqdefault.jpg' } },
    ...overrides.snippet,
  },
  statistics: overrides.statistics ?? { viewCount: '123456' },
  contentDetails: overrides.contentDetails ?? { duration: 'PT4M13S' },
});

test('durations read hours, minutes and seconds; Shorts are rejected', () => {
  assert.equal(durationSeconds('PT4M13S'), 253);
  assert.equal(durationSeconds('PT1H2M3S'), 3723);
  assert.equal(durationSeconds('PT45S'), 45);
  assert.equal(durationSeconds('P0D'), 0);
  assert.equal(durationSeconds('nonsense'), 0);
  assert.equal(videoRow(video('abcdefghijk', { contentDetails: { duration: 'PT2M' } })), null);
  assert.equal(videoRow(video('abcdefghijk', { contentDetails: { duration: `PT${MIN_SECONDS}S` } }))?.id, 'abcdefghijk');
});

test('a valid video becomes a tidy card and short/live/bad rows are dropped', () => {
  const row = videoRow(video('abcdefghijk', { snippet: { title: 'Tom &amp; Jerry', channelTitle: 'Cartoons' } }));
  assert.equal(row.id, 'abcdefghijk');
  assert.equal(row.title, 'Tom & Jerry');
  assert.equal(row.channel, 'Cartoons');
  assert.equal(row.views, 123456);
  assert.equal(row.duration, 253);
  assert.match(row.thumbnail, /^https:\/\/i\.ytimg\.com\//);
  assert.equal(videoRow(video('abcdefghijk', { snippet: { liveBroadcastContent: 'live' } })), null);
  assert.equal(videoRow(video('short', {})), null);
  assert.equal(videoRow({ ...video('abcdefghijk'), snippet: { ...video('abcdefghijk').snippet, title: '' } }), null);
});

test('mergeRows keeps chart order, adds the fallback and skips duplicates', () => {
  const row = (id) => ({ id, title: id, duration: 600 });
  const rows = mergeRows([row('abcdefghij1'), row('abcdefghij2')], [row('abcdefghij2'), row('abcdefghij3')], 3);
  assert.deepEqual(rows.map((item) => item.id), ['abcdefghij1', 'abcdefghij2', 'abcdefghij3']);
});

test('the search fallback can keep only English/Latin-script rows', () => {
  const english = video('abcdefghij1', { snippet: { defaultAudioLanguage: 'en-US' } });
  const hindi = video('abcdefghij2', { snippet: { defaultAudioLanguage: 'hi', title: 'Hindi title' } });
  const bengali = video('abcdefghij3', { snippet: { title: 'বাংলা শিরোনাম' } });
  const indianEnglish = video('abcdefghij4', { snippet: { defaultAudioLanguage: 'en-IN', title: 'Indian stand-up' } });
  const rows = categoryRows([english, hindi, bengali, indianEnglish], 12, { englishOnly: true });
  assert.deepEqual(rows.map((row) => row.id), ['abcdefghij1']);
  assert.equal(videoRow(english)?.language, 'en-us');
});

test('categoryRows removes duplicates and keeps the best 12', () => {
  const items = Array.from({ length: 15 }, (_, index) => video(`abcdefghij${String.fromCharCode(97 + index)}`));
  const rows = categoryRows([...items, items[0]], 12);
  assert.equal(rows.length, 12);
  assert.equal(new Set(rows.map((row) => row.id)).size, 12);
});

test('the approved nine tabs; Movies and Shows use search, not the store categories', () => {
  assert.deepEqual(YOUTUBE_CATEGORIES.map((category) => category.name), [
    'All', 'Music', 'Sports', 'Comedy', 'Entertainment', 'News & Politics', 'Science & Technology', 'Movies', 'Shows',
  ]);
  for (const id of ['music', 'sports', 'comedy', 'entertainment', 'news', 'science']) {
    const category = YOUTUBE_CATEGORIES.find((item) => item.id === id);
    assert.match(category.api, /^\d+$/);
    assert.ok(!category.searchOnly);
  }
  for (const id of ['movies', 'shows']) {
    const category = YOUTUBE_CATEGORIES.find((item) => item.id === id);
    assert.equal(category.api, '');
    assert.equal(category.searchOnly, true);
    assert.ok(category.queries.length >= 2);
  }
  assert.ok(!YOUTUBE_CATEGORIES.some((category) => ['1', '27', '30', '43'].includes(category.api)));
});

test('mixRows interleaves search lists, drops repeats and caps one channel', () => {
  const row = (id, channel) => ({ id, channel, title: id });
  const a = [row('a1', 'A'), row('a2', 'A'), row('a3', 'A'), row('a4', 'C')];
  const b = [row('a1', 'A'), row('b1', 'B'), row('b2', 'B'), row('b3', 'B'), row('b4', 'D')];
  const out = mixRows([a, b], 6, 2);
  assert.deepEqual(out.map((item) => item.id), ['a1', 'a2', 'b1', 'b2', 'a4', 'b4']);
  assert.equal(new Set(out.map((item) => item.id)).size, out.length);
});
