import test from 'node:test';
import assert from 'node:assert/strict';
import { mergeShortsAfter, roundRobinShorts, selectedShortsChannels, uniqueYouTubeChannels } from '../src/shorts.js';

const channel = (id) => `https://www.youtube.com/channel/${id}/videos`;

test('YouTube channels are unique and exclude normal videos/playlists', () => {
  const channels = uniqueYouTubeChannels([
    { input: channel('UCaaaaaaaaaaaaaaaaaaaaaa'), name: 'A', group: 'YouTube' },
    { input: channel('UCaaaaaaaaaaaaaaaaaaaaaa'), name: 'A again', group: 'YouTube' },
    { input: 'https://www.youtube.com/playlist?list=UUbbbbbbbbbbbbbbbbbbbbbb', name: 'B', group: 'YouTube' },
    { input: 'https://www.youtube.com/watch?v=abcdefghijk', name: 'A video', group: 'YouTube' },
    { input: 'https://www.youtube.com/playlist?list=PL1234567890', name: 'A playlist', group: 'YouTube' },
    { input: channel('UCcccccccccccccccccccccc'), name: 'C', group: 'News' },
  ]);
  assert.deepEqual(channels.map((item) => item.id), ['UCaaaaaaaaaaaaaaaaaaaaaa', 'UCbbbbbbbbbbbbbbbbbbbbbb']);
  assert.equal(channels[0].name, 'A');
  assert.match(channels[0].avatar, /^https:\/\/unavatar\.io\/youtube\//);
});

test('the remembered selection defaults to all and can exclude channels', () => {
  const channels = [
    { id: 'a', name: 'A', avatar: '' },
    { id: 'b', name: 'B', avatar: '' },
  ];
  assert.deepEqual(selectedShortsChannels({ channels, excluded: [] }).map((item) => item.id), ['a', 'b']);
  assert.deepEqual(selectedShortsChannels({ channels, excluded: ['a'] }).map((item) => item.id), ['b']);
});

test('a channel added to the YouTube folder later is ticked automatically', () => {
  const saved = [{ id: 'a', name: 'A', avatar: '' }];
  const folder = [...saved, { id: 'new', name: 'New', avatar: '' }];
  assert.deepEqual(
    selectedShortsChannels({ channels: saved, excluded: ['a'] }, folder).map((item) => item.id),
    ['new'],
  );
  assert.deepEqual(
    selectedShortsChannels({ channels: saved, excluded: [] }, folder).map((item) => item.id),
    ['a', 'new'],
  );
});

test('round-robin takes one Short from each channel per round', () => {
  const feed = roundRobinShorts([
    { id: 'a', name: 'A', shorts: [{ id: 'a1', title: 'A1' }, { id: 'a2', title: 'A2' }] },
    { id: 'b', name: 'B', shorts: [{ id: 'b1', title: 'B1' }] },
    { id: 'c', name: 'C', shorts: [{ id: 'c1', title: 'C1' }, { id: 'c2', title: 'C2' }] },
  ]);
  assert.deepEqual(feed.map((item) => item.id), ['a1', 'b1', 'c1', 'a2', 'c2']);
  assert.equal(feed[0].channel.id, 'a');
  assert.equal(feed[3].channel.id, 'a');
});

test('a Short id is never repeated across channels', () => {
  const feed = roundRobinShorts([
    { id: 'a', shorts: [{ id: 'same', title: 'A' }] },
    { id: 'b', shorts: [{ id: 'same', title: 'B' }, { id: 'b2', title: 'B2' }] },
  ]);
  assert.deepEqual(feed.map((item) => item.id), ['same', 'b2']);
  assert.equal(feed[0].channel.id, 'a');
});

test('channels with no Shorts are skipped', () => {
  assert.deepEqual(roundRobinShorts([{ id: 'a', shorts: [] }, { id: 'b', shorts: [{ id: 'b1' }] }]).map((item) => item.id), ['b1']);
});

test('new channels mix in behind the Short being watched without moving it', () => {
  const feed = [{ id: 'a1' }, { id: 'a2' }, { id: 'a3' }];
  const incoming = [{ id: 'a1' }, { id: 'b1' }, { id: 'a2' }, { id: 'b2' }, { id: 'a3' }];
  assert.deepEqual(mergeShortsAfter(feed, incoming, 0).map((item) => item.id), ['a1', 'b1', 'a2', 'b2', 'a3']);
  assert.deepEqual(mergeShortsAfter(feed, incoming, 2).map((item) => item.id), ['a1', 'a2', 'a3', 'b1', 'b2']);
  assert.deepEqual(mergeShortsAfter(feed, incoming, 1).map((item) => item.id), ['a1', 'a2', 'b1', 'a3', 'b2']);
});

test('watched Shorts go after the ones you have not seen, one channel at a time; the list trims and merges', async () => {
  const { roundRobinShorts, trimShortsSeen, mergeShortsSeen } = await import('../src/shorts.js');
  const channels = [
    { id: 'UCa', shorts: [{ id: 'aaaaaaaaaa1' }, { id: 'aaaaaaaaaa2' }] },
    { id: 'UCb', shorts: [{ id: 'bbbbbbbbbb1' }, { id: 'bbbbbbbbbb2' }] },
  ];
  assert.deepEqual(roundRobinShorts(channels).map((item) => item.id), ['aaaaaaaaaa1', 'bbbbbbbbbb1', 'aaaaaaaaaa2', 'bbbbbbbbbb2']);
  const feed = roundRobinShorts(channels, { seen: new Set(['aaaaaaaaaa1', 'bbbbbbbbbb1']) }).map((item) => item.id);
  assert.deepEqual(feed, ['aaaaaaaaaa2', 'bbbbbbbbbb2', 'aaaaaaaaaa1', 'bbbbbbbbbb1']);
  assert.deepEqual(Object.keys(trimShortsSeen({ aaaaaaaaaa1: 1, nope: 2 })), ['aaaaaaaaaa1']);
  assert.deepEqual(Object.keys(mergeShortsSeen({ aaaaaaaaaa1: 1 }, { bbbbbbbbbb1: 2 })).sort(), ['aaaaaaaaaa1', 'bbbbbbbbbb1']);
  const { itemsOf, listsOf } = await import('../src/sync.js');
  const items = itemsOf({ favorites: [], layouts: [], shortsSeen: { aaaaaaaaaa1: 5 } });
  assert.equal(items['sw:aaaaaaaaaa1'], 5);
  const doc = Object.fromEntries(Object.entries(items).map(([key, v]) => [key, { t: 1, v }]));
  assert.deepEqual(listsOf(doc, { favorites: [], layouts: [] }).shortsSeen, { aaaaaaaaaa1: 5 });
});
