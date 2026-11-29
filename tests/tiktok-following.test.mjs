import { test } from 'node:test';
import assert from 'node:assert/strict';
import { followingOrder, growFollowing, postedAt } from '../src/tiktok-following.js';

const NOW = 1_800_000_000;
const DAY = 86400;
const v = (id, daysAgo) => ({ id, createdAt: NOW - daysAgo * DAY });

test('round 1 is every account\'s newest, newest first; then the second-newest of each', () => {
  const feed = followingOrder([
    { handle: 'cookwithmimi', videos: [v('m1', 1), v('m2', 3), v('m3', 9)] },
    { handle: '60minutes', videos: [v('s1', 0.2), v('s2', 2)] },
    { handle: 'memes', videos: [v('x1', 2.5), v('x2', 4)] },
  ], { now: NOW });
  assert.deepEqual(feed.map((card) => card.id), ['s1', 'm1', 'x1', 's2', 'm2', 'x2', 'm3']);
  assert.equal(feed[0].handle, '60minutes');
});

test('an account with nothing from the last 14 days waits for round 2; starred first on the same day', () => {
  const feed = followingOrder([
    { handle: 'quiet', videos: [v('q1', 40), v('q2', 50)] },
    { handle: 'a', videos: [v('a1', 1.2), v('a2', 5)] },
    { handle: 'b', starred: true, videos: [v('b1', 1.4), v('b2', 6)] },
  ], { now: NOW });
  assert.deepEqual(feed.map((card) => card.id).slice(0, 2), ['b1', 'a1']);
  assert.ok(feed.findIndex((card) => card.id === 'q1') > 1);
});

test('never the same account twice in a row', () => {
  const feed = followingOrder([
    { handle: 'a', videos: [v('a1', 1), v('a2', 1.1)] },
    { handle: 'b', videos: [v('b1', 2), v('b2', 3)] },
  ], { now: NOW });
  for (let i = 1; i < feed.length; i += 1) assert.notEqual(feed[i].handle, feed[i - 1].handle);
});

test('late accounts are added after what is already there', () => {
  const first = followingOrder([{ handle: 'a', videos: [v('a1', 1), v('a2', 2)] }], { now: NOW });
  const next = followingOrder([{ handle: 'a', videos: [v('a1', 1), v('a2', 2)] }, { handle: 'b', videos: [v('b1', 0.5)] }], { now: NOW });
  const grown = growFollowing(first.slice(0, 1), next);
  assert.equal(grown[0].id, 'a1');
  assert.deepEqual(grown.map((card) => card.id).sort(), ['a1', 'a2', 'b1']);
  for (let i = 1; i < grown.length; i += 1) assert.notEqual(grown[i].handle, grown[i - 1].handle);
});

test('post time from a TikTok id', () => {
  assert.equal(postedAt('7713309067787242774') > 1_700_000_000, true);
  assert.equal(postedAt('x'), 0);
});

test('watched videos go after the ones you have not seen; the watched list trims and merges', async () => {
  const { trimSeen, mergeSeen, SEEN_MAX } = await import('../src/tiktok-following.js');
  const accounts = [
    { handle: 'a', videos: [v('a1', 1), v('a2', 2)] },
    { handle: 'b', videos: [v('b1', 0.5), v('b2', 3)] },
  ];
  const feed = followingOrder(accounts, { now: NOW, seen: new Set(['b1', 'a1']) });
  assert.deepEqual(feed.slice(0, 2).map((card) => card.id).sort(), ['a2', 'b2']);
  assert.deepEqual(feed.slice(2).map((card) => card.id).sort(), ['a1', 'b1']);
  for (let i = 1; i < feed.length; i += 1) assert.notEqual(feed[i].handle, feed[i - 1].handle);
  const big = Object.fromEntries(Array.from({ length: SEEN_MAX + 5 }, (_, i) => [String(7000000000000000000n + BigInt(i)), i]));
  assert.equal(Object.keys(trimSeen(big)).length, SEEN_MAX);
  assert.deepEqual(Object.keys(mergeSeen({ '7000000000000000001': 5 }, { '7000000000000000002': 6 })).sort(), ['7000000000000000001', '7000000000000000002']);
});

test('the watched list travels with Sync', async () => {
  const { itemsOf, listsOf } = await import('../src/sync.js');
  const items = itemsOf({ favorites: [], layouts: [], tiktokSeen: { '7000000000000000001': 5 } });
  assert.equal(items['tw:7000000000000000001'], 5);
  const doc = Object.fromEntries(Object.entries(items).map(([key, val]) => [key, { t: 1, v: val }]));
  assert.deepEqual(listsOf(doc, { favorites: [], layouts: [] }).tiktokSeen, { '7000000000000000001': 5 });
});

test('Lives in Following: which accounts are checked, and the LIVE cards', async () => {
  const { liveCandidates, liveCardsFrom, noteWatched, watchCounts } = await import('../src/tiktok-following.js');
  const list = liveCandidates({ starred: ['@NBA', 'espn'], liveFolder: ['nba', 'kaicenat'], counts: { hasandpiker: 9, espn: 4, other: 1 }, mostWatched: 2, max: 25 });
  assert.deepEqual(list, ['nba', 'espn', 'kaicenat', 'hasandpiker']);
  assert.equal(liveCandidates({ starred: Array.from({ length: 40 }, (_, i) => `a${i}`) }).length, 25);
  const cards = liveCardsFrom({ nba: { live: true, viewers: 50, title: 'Game' }, espn: { live: false }, kaicenat: { live: true, viewers: 9000, username: 'KaiCenat' } });
  assert.deepEqual(cards.map((card) => card.id), ['live:kaicenat', 'live:nba']);
  assert.equal(cards[0].handle, 'KaiCenat');
  assert.equal(cards[0].live, true);
  const store = new Map();
  const storage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) };
  noteWatched('@ESPN', storage); noteWatched('espn', storage);
  assert.deepEqual(watchCounts(storage), { espn: 2 });
});
