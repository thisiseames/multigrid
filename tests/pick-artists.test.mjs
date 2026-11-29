import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  ROUNDS, artistKey, artistPool, artistsForYou, emptyArtistTaste, leadArtist, mergeArtistTaste, neighbours, nextArtistPair,
} from '../src/pick-artists.js';
import { itemsOf, listsOf } from '../src/sync.js';

const rows = [
  { artist: 'DRAKE', similar: [{ name: 'PARTYNEXTDOOR', mbid: 'p', score: 10 }, { name: 'Future', mbid: 'f', score: 8 }, { name: 'Kanye West', mbid: 'k', score: 5 }] },
  { artist: 'SZA', similar: [{ name: 'Summer Walker', mbid: 's', score: 9 }, { name: 'Future', mbid: 'f', score: 3 }, { name: 'Jhené Aiko', mbid: 'j', score: 7 }] },
];
const mine = ['DRAKE', 'SZA', 'KANYE WEST'];
const seq = (...values) => { let i = 0; return () => values[i++ % values.length]; };

test('lead artist of a chart credit', () => {
  assert.equal(leadArtist('Tame Impala & JENNIE'), 'Tame Impala');
  assert.equal(leadArtist('Drake Featuring SZA'), 'Drake');
  assert.equal(leadArtist('Tyler, The Creator'), 'Tyler, The Creator');
  assert.equal(leadArtist('Ella Langley'), 'Ella Langley');
});

test('the pool: similar artists and chart artists, never yours or ones you know', () => {
  const pool = artistPool(rows, ['Ella Langley', 'Drake'], mine, [artistKey('Jhené Aiko')]);
  const names = pool.map((item) => item.name).sort();
  assert.deepEqual(names, ['Ella Langley', 'Future', 'PARTYNEXTDOOR', 'Summer Walker']);
  const future = pool.find((item) => item.name === 'Future');
  assert.deepEqual(future.because, ['DRAKE', 'SZA']);
  assert.equal(pool.find((item) => item.name === 'Ella Langley').chart, true);
});

test('pairs: broad first (different circles), never repeating; null when the pool runs out', () => {
  const pool = artistPool(rows, ['Ella Langley'], mine);
  const shown = new Set();
  const pair = nextArtistPair(pool, { round: 0, shown, random: seq(0) });
  assert.equal(pair.length, 2);
  assert.notEqual(pair[0].key, pair[1].key);
  pair.forEach((item) => shown.add(item.key));
  const next = nextArtistPair(pool, { round: 1, shown, random: seq(0) });
  assert.ok(next.every((item) => !shown.has(item.key)));
  next.forEach((item) => shown.add(item.key));
  assert.equal(nextArtistPair(pool, { round: 2, shown, random: seq(0) }), null);
});

test('narrowing: later pairs lead with artists your picks point to', () => {
  const pool = artistPool([...rows, { artist: 'X', similar: Array.from({ length: 20 }, (_, i) => ({ name: `Other ${i}`, mbid: `o${i}`, score: 20 - i })) }], [], mine);
  const taste = { picks: [{ w: artistKey('Summer Walker'), l: artistKey('Future'), at: 1 }], known: [] };
  const near = neighbours(taste, new Map([[artistKey('Summer Walker'), [{ name: 'Jhené Aiko' }, { name: 'Other 7' }]]]));
  assert.equal(near.get(artistKey('Jhené Aiko')), 1);
  const pair = nextArtistPair(pool, { round: 5, taste, near, shown: new Set([artistKey('Summer Walker'), artistKey('Future')]), random: seq(0) });
  assert.ok(near.has(pair[0].key));
});

test('Artists for you: picked and pointed-to first, never ones only passed over or known', () => {
  const pool = artistPool(rows, [], mine);
  const k = (name) => artistKey(name);
  const taste = { picks: [{ w: k('Summer Walker'), l: k('Future'), at: 1 }, { w: k('PARTYNEXTDOOR'), l: k('Future'), at: 2 }], known: [k('PARTYNEXTDOOR')] };
  const near = new Map([[k('Jhené Aiko'), 2]]);
  const out = artistsForYou(pool, { taste, near }).map((item) => item.name);
  assert.deepEqual(out, ['Jhené Aiko', 'Summer Walker']);
  assert.equal(ROUNDS, 10);
});

test('taste merges from two devices and travels with Sync', () => {
  const a = { picks: [{ w: 'a', l: 'b', at: 1 }], known: ['x'] };
  const b = { picks: [{ w: 'a', l: 'b', at: 1 }, { w: 'c', l: 'd', at: 2 }], known: ['y'] };
  const merged = mergeArtistTaste(a, b);
  assert.equal(merged.picks.length, 2);
  assert.deepEqual(merged.known.sort(), ['x', 'y']);
  assert.deepEqual(mergeArtistTaste(emptyArtistTaste(), null), emptyArtistTaste());
  const items = itemsOf({ favorites: [], layouts: [], artistTaste: merged });
  assert.deepEqual(items['ap:c|d|2'], { w: 'c', l: 'd', at: 2 });
  assert.equal(items['ak:x'], 1);
  const doc = Object.fromEntries(Object.entries(items).map(([key, v]) => [key, { t: 1, v }]));
  const back = listsOf(doc, { favorites: [], layouts: [] }).artistTaste;
  assert.equal(back.picks.length, 2);
  assert.deepEqual(back.known.sort(), ['x', 'y']);
});
