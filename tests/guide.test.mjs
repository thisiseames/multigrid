import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const now = Math.floor(Date.now() / 1000);
globalThis.fetch = async () => ({
  ok: true,
  json: async () => ({
    updated: now,
    channels: {
      CNN: [[now - 7200, now - 3600, 'Over'], [now - 600, now + 600, 'Inside Politics', 'The latest.', '', 'https://example.com/inside.jpg'], [now + 600, now + 4200, 'State of the Union']],
      SKYSPORTSPREMIERLEAGUE: [[now + 300, now + 3900, 'Live PL']],
    },
  }),
});
const { alphabeticalGuideRows, folderAfter, guideKey, loadGuide, nowAndNext, clock, recentlyWatchedRows, rememberLiveWatch } = await import('../src/guide.js');

test('names match whatever the capitals, spaces and symbols', () => {
  assert.equal(guideKey('Sky Sports +'), guideKey('SKY SPORTS PLUS'));
  assert.equal(guideKey('ESPN 2'), guideKey('espn2'));
  assert.notEqual(guideKey('ESPN+'), guideKey('ESPN'));
});

test('every FAST catalog gives its channels a guide ID', () => {
  for (const [name, provider] of [['samsung-channels.json', 'samsung'], ['plex-channels.json', 'plex'], ['roku-channels.json', 'roku'], ['pluto-channels.json', 'pluto']]) {
    const file = new URL(`../${name}`, import.meta.url);
    if (!existsSync(file)) continue;
    const { channels } = JSON.parse(readFileSync(file));
    assert.ok(channels.length > 0, name);
    for (const channel of channels) {
      assert.match(channel.channelId, /^[A-Za-z0-9-]+$/, name);
      assert.equal(channel.provider, provider);
    }
  }
});

test('recently watched keeps the last channels that are still in the guide', () => {
  const store = new Map();
  const storage = {
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => store.set(key, String(value)),
  };
  const rows = [
    { item: { input: 'a', name: 'A' }, listing: {} },
    { item: { input: 'b', name: 'B' }, listing: {} },
  ];
  rememberLiveWatch(rows[0].item, storage);
  rememberLiveWatch(rows[1].item, storage);
  assert.deepEqual(recentlyWatchedRows(rows, storage).map((row) => row.item.name), ['B', 'A']);
  rememberLiveWatch(rows[1].item, storage);
  assert.deepEqual(recentlyWatchedRows(rows, storage).map((row) => row.item.name), ['B', 'A']);
});

test('the All view orders every channel A–Z, whatever folder it is in', () => {
  const rows = [
    { item: { name: 'Sky Sports Premier League' } },
    { item: { name: 'CBC News Toronto' } },
    { item: { name: 'BBC Two' } },
    { item: { name: 'ESPN' } },
  ];
  assert.deepEqual(alphabeticalGuideRows(rows).map((row) => row.item.name), [
    'BBC Two', 'CBC News Toronto', 'ESPN', 'Sky Sports Premier League',
  ]);
});

test('the Man Utd folder goes after Sports and nothing else moves', () => {
  assert.deepEqual(folderAfter(['News', 'Sports', 'Film'], 'Man Utd', 'Sports'), ['News', 'Sports', 'Man Utd', 'Film']);
  assert.deepEqual(folderAfter(['SPORTS', 'News'], 'Man Utd', 'Sports'), ['SPORTS', 'Man Utd', 'News']);
  // No Sports folder: add it at the end rather than reordering anything.
  assert.deepEqual(folderAfter(['News', 'Film'], 'Man Utd', 'Sports'), ['News', 'Film', 'Man Utd']);
});

test('now and next skip finished shows, and a gap shows only what is next', async () => {
  assert.equal(await loadGuide(true), true);
  const cnn = nowAndNext('CNN', { kind: 'iframe' });
  assert.equal(cnn.current.title, 'Inside Politics');
  assert.equal(cnn.current.image, 'https://example.com/inside.jpg');
  assert.equal(cnn.next.title, 'State of the Union');
  const pl = nowAndNext('Sky Sports Premier League', { kind: 'iframe' });
  assert.equal(pl.current, null);
  assert.equal(pl.next.title, 'Live PL');
});

test('a YouTube channel with a TV channel name gets no listings', () => {
  assert.equal(nowAndNext('Sky Sports Premier League', { kind: 'youtube' }), null);
  assert.equal(nowAndNext('The Office', { kind: 'iframe' }), null);
});

test('times read like 2:00 pm', () => {
  assert.match(clock(Date.UTC(2026, 10, 8, 19, 0)), /^\d{1,2}:00 [ap]m$/);
});

test('every channel in the list has a schedule source and no name is used twice', () => {
  const { channels } = JSON.parse(readFileSync(new URL('../guide/channels.json', import.meta.url)));
  const keys = channels.flatMap((channel) => [...new Set(channel.names.map(guideKey))]);
  assert.equal(new Set(keys).size, keys.length);
  for (const channel of channels) {
    assert.ok(channel.sky || channel.tvpassport || channel.supersport || channel.samsung, channel.names[0]);
  }
  const cbc = channels.find((channel) => channel.names.includes('CBC News Toronto'));
  assert.equal(cbc.samsung, 'CA1500002Q4');
});
