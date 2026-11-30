import test from 'node:test';
import assert from 'node:assert/strict';
import { mixDay, dayShuffle, groupArtists, mixName, buildMix, readPlays, notePlay } from '../src/daily-mixes.js';

const row = (artist, ...similar) => ({ artist, similar: similar.map((name) => ({ name })) });
const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; };

test('the day starts at 6 am', () => {
  assert.equal(mixDay(new Date(2026, 10, 30, 5, 59)), '2026-11-29');
  assert.equal(mixDay(new Date(2026, 10, 30, 6, 0)), '2026-11-30');
});

test('the day shuffle is the same all day and changes the next', () => {
  const list = Array.from({ length: 20 }, (_, i) => i);
  assert.deepEqual(dayShuffle(list, 'a'), dayShuffle(list, 'a'));
  assert.notDeepEqual(dayShuffle(list, 'a'), dayShuffle(list, 'b'));
  assert.deepEqual([...dayShuffle(list, 'a')].sort((x, y) => x - y), list);
});

test('alike artists group together; one alike to no one is a mix of its own; biggest first', () => {
  const rows = [
    row('Drake', 'Future', 'Kendrick Lamar', 'Travis Scott', 'Lil Wayne'),
    row('SZA', 'The Weeknd', 'Summer Walker', 'H.E.R.', 'Jhene Aiko'),
    row('Kendrick Lamar', 'Drake', 'J. Cole', 'Travis Scott', 'Future'),
    row('The Weeknd', 'SZA', 'Summer Walker', 'H.E.R.', 'Jhene Aiko'),
    row('Future', 'Drake', 'Travis Scott', 'Lil Wayne', 'Kendrick Lamar'),
    row('Taylor Swift', 'Olivia Rodrigo', 'Sabrina Carpenter'),
    row('Olivia Rodrigo', 'Taylor Swift', 'Sabrina Carpenter'),
  ];
  const groups = groupArtists(rows);
  assert.deepEqual(groups, [['Drake', 'Kendrick Lamar', 'Future'], ['SZA', 'The Weeknd'], ['Taylor Swift', 'Olivia Rodrigo']]);
  assert.deepEqual(groupArtists([...rows, row('Vegedream', 'KeBlack', 'Dadju')]).at(-1), ['Vegedream']);
  assert.deepEqual(groupArtists(rows.slice(0, 3)), [['Drake', 'SZA', 'Kendrick Lamar']]);
  assert.deepEqual(groupArtists([]), []);
});

test('no group grows past a third of your artists, and there are at most 6', () => {
  const names = Array.from({ length: 20 }, (_, i) => `A${i}`);
  const rows = names.map((name) => row(name, ...names.filter((other) => other !== name)));
  const groups = groupArtists(rows);
  assert.ok(groups.length <= 6);
  assert.ok(groups.every((g) => g.length <= 7));
  assert.ok(groups[0].length >= groups[groups.length - 1].length);
});

test('named after the most-played artist', () => {
  assert.deepEqual(mixName(['Drake', 'Future', 'Kendrick Lamar'], { 'kendrick lamar': 5, drake: 2 }), { lead: 'Kendrick Lamar', name: 'Kendrick Lamar Mix', rest: ['Drake', 'Future'] });
  assert.equal(mixName(['Drake', 'Future'], {}).name, 'Drake Mix');
  assert.equal(mixName(['Vegedream', 'Drake'], {}, { drake: 9e6, vegedream: 5e5 }).name, 'Drake Mix');
  const storage = memory();
  notePlay('Drake', storage); notePlay('DRAKE', storage);
  assert.equal(readPlays(storage).drake, 2);
});

test('a mix: 3 of yours to 2 of theirs, ~50, no artist twice in a row, heard last', () => {
  const songs = (artist, n) => ({ artist, songs: Array.from({ length: n }, (_, i) => ({ artist, title: `${artist} ${i}` })) });
  const mix = buildMix({ own: [songs('Drake', 10), songs('Future', 10), songs('Kendrick Lamar', 10)], others: [songs('Travis Scott', 10), songs('J. Cole', 10)], seed: 'd' });
  assert.equal(mix.length, 50);
  assert.equal(mix.filter((s) => ['Travis Scott', 'J. Cole'].includes(s.artist)).length, 20);
  assert.ok(mix.every((s, i) => i === 0 || s.artist !== mix[i - 1].artist));
  const heard = new Set(['drake|drake 0']);
  const withHeard = buildMix({ own: [songs('Drake', 2)], heard, seed: 'd' });
  assert.equal(withHeard[withHeard.length - 1].title, 'Drake 0');
});
