import test from 'node:test';
import assert from 'node:assert/strict';
import { readBroadcasts, vodInput, streamClock, broadcastTopics, broadcastName, rememberBroadcast, broadcastInfo, MOMENTS } from '../src/twitch.js';

const now = Date.parse('2026-12-10T12:00:00Z');
const clip = (video, at, views, title = `c${at}`) => ({ title, viewCount: views, videoOffsetSeconds: at, video: video ? { id: video } : null, thumbnailURL: 'https://x/t.jpg' });
const answer = (videos, clips) => ({ data: { user: { videos: { edges: videos.map((node) => ({ node })) }, clips: { edges: clips.map((node) => ({ node })) } } } });

test('moments are the most-viewed clips of that broadcast, in broadcast order', () => {
  const clips = [clip('1', 500, 10), clip('1', 100, 900), clip('2', 50, 5000), clip(null, 20, 9999), ...Array.from({ length: 15 }, (_, i) => clip('1', 1000 + i, 20 + i))];
  const [first] = readBroadcasts(answer([{ id: '1', title: '🗽AOC FOR SENATE🗽2028🗽', lengthSeconds: 23937, createdAt: '2026-12-09T19:10:10Z' }], clips), now);
  assert.equal(first.moments.length, MOMENTS);
  assert.deepEqual(first.moments.map((m) => m.at), [...first.moments.map((m) => m.at)].sort((a, b) => a - b));
  assert.ok(first.moments.some((m) => m.at === 100));
  assert.ok(!first.moments.some((m) => m.at === 50 || m.at === 20));
  assert.ok(!first.moments.some((m) => m.at === 500), 'the lowest-viewed clip falls outside the top 12');
  assert.deepEqual(first.topics, ['AOC FOR SENATE', '2028']);
});

test('only the last three days, newest first; no answer is null', () => {
  const list = readBroadcasts(answer([
    { id: 'a', lengthSeconds: 10, createdAt: '2026-12-05T19:00:00Z' },
    { id: 'b', lengthSeconds: 10, createdAt: '2026-12-08T19:00:00Z' },
    { id: 'c', lengthSeconds: 10, createdAt: '2026-12-09T19:00:00Z' },
  ], []), now);
  assert.deepEqual(list.map((b) => b.id), ['c', 'b']);
  assert.equal(readBroadcasts(null, now), null);
  assert.deepEqual(readBroadcasts(answer([], []), now), []);
});

test('links, clock and names', () => {
  assert.equal(vodInput('v2954025329', 8054), 'https://www.twitch.tv/videos/2954025329?t=2h14m14s');
  assert.equal(vodInput('2954025329'), 'https://www.twitch.tv/videos/2954025329');
  assert.equal(streamClock(8054), '2:14:14');
  assert.equal(streamClock(610), '10:10');
  assert.deepEqual(broadcastTopics('🗽BACK IN THE US of A🗽DOHA DRAMA🗽'), ['BACK IN THE US of A', 'DOHA DRAMA']);
  assert.equal(broadcastName({ startedAt: Date.parse('2026-12-09T19:10:10Z') }), 'Hasan · Wed, Dec 9');
});

test('a broadcast opened from Rewind is remembered for its tile and Continue watching', () => {
  const store = new Map();
  const storage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) };
  rememberBroadcast({ id: '77', startedAt: Date.parse('2026-12-09T19:10:10Z'), thumb: 'https://t', seconds: 3600 }, storage);
  assert.equal(broadcastInfo('v77', storage).name, 'Hasan · Wed, Dec 9');
  assert.equal(broadcastInfo('78', storage), null);
});
