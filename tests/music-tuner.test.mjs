import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  POPULAR_DEPTH, TUNER_KEY, TUNER_MAX, TUNER_MAX_ARTISTS, TUNER_RESERVE_MAX, TUNER_TTL, VARIETY_SONGS,
  cleanTunerStation, normalizeTunerConfig, pickTunerStation, readTunerStations, removeTunerStation, saveTunerStation,
  tunerArtistOrder, tunerSongKey, tunerStationName,
} from '../src/music-tuner.js';

const songsFor = (artist, count) => Array.from({ length: count }, (_, index) => ({
  title: `${artist} Song ${index + 1}`, artist, album: `${artist} Album`, cover: '', seconds: 200,
}));
const pool = (artist, count) => ({ artist, songs: songsFor(artist, count) });
const titles = (list) => list.map((song) => song.title);

test('tuner constants and defaults: Blend, Medium, Popular', () => {
  assert.equal(TUNER_KEY, 'multigrid.tuner.v1');
  assert.equal(TUNER_MAX, 12);
  assert.equal(TUNER_MAX_ARTISTS, 30);
  assert.equal(TUNER_RESERVE_MAX, 60);
  assert.equal(POPULAR_DEPTH, 10);
  assert.equal(TUNER_TTL, 7 * 24 * 3600 * 1000);
  assert.deepEqual(VARIETY_SONGS, { low: 5, medium: 3, high: 1 });
  assert.deepEqual(normalizeTunerConfig(), { songMode: 'blend', variety: 'medium', filters: ['popular'] });
  assert.deepEqual(normalizeTunerConfig({ songMode: 'nope', variety: 'xx', filters: ['deep', 'mood', 'popular', 'deep'] }), { songMode: 'blend', variety: 'medium', filters: ['popular', 'deep'] });
  assert.deepEqual(normalizeTunerConfig({ songMode: 'discover', variety: 'high', filters: [] }), { songMode: 'discover', variety: 'high', filters: ['popular'] });
  assert.deepEqual(normalizeTunerConfig({ songMode: 'familiar', variety: 'low', filters: ['deep'] }), { songMode: 'familiar', variety: 'low', filters: ['deep'] });
});

test('station names from the artists picked', () => {
  assert.equal(tunerStationName(['Karol G']), 'Karol G Radio');
  assert.equal(tunerStationName(['Karol G', 'Drake']), 'Karol G & Drake Radio');
  assert.equal(tunerStationName(['A', 'B', 'C']), 'A, B & C Radio');
  assert.equal(tunerStationName(['A', 'B', 'C', 'D', 'E']), 'A, B +3 Radio');
  assert.equal(tunerStationName([]), 'My Station');
  assert.equal(tunerStationName(null), 'My Station');
});

test('saved stations: clean, newest first, max 12, same recipe moves to the front', () => {
  assert.equal(cleanTunerStation(null), null);
  assert.equal(cleanTunerStation({ artists: [] }), null);
  assert.equal(cleanTunerStation({ artists: ['  ', ''] }), null);
  const clean = cleanTunerStation({ id: ' s1 ', name: ' My Mix ', artists: ['Karol G', 'Drake', 'Karol G'], config: { songMode: 'familiar', filters: ['deep'] }, at: '123' });
  assert.deepEqual(clean, { id: 's1', name: 'My Mix', artists: ['Karol G', 'Drake'], config: { songMode: 'familiar', variety: 'medium', filters: ['deep'] }, at: 123 });
  assert.equal(cleanTunerStation({ artists: ['Karol G'] }).name, 'Karol G Radio');
  assert.equal(cleanTunerStation({ artists: Array.from({ length: 40 }, (_, n) => `Artist ${n}`) }).artists.length, 30);
  assert.equal(readTunerStations('nope').length, 0);
  assert.deepEqual(readTunerStations([{ artists: ['A'] }, null, { artists: [] }]).map((s) => s.artists[0]), ['A']);

  let list = [];
  for (let n = 0; n < 14; n += 1) list = saveTunerStation(list, { id: `t${n}`, artists: [`Artist ${n}`], at: n });
  assert.equal(list.length, 12);
  assert.equal(list[0].id, 't13');
  assert.equal(list.at(-1).id, 't2', 'the two oldest fell off');
  // Same recipe (artists in any order, same config) replaces the old copy instead of repeating it.
  list = saveTunerStation(list, { id: 'again', artists: ['Artist 13', 'Artist 12'], config: { songMode: 'blend', variety: 'medium', filters: ['popular'] } });
  list = saveTunerStation(list, { id: 'again2', artists: ['Artist 12', 'Artist 13'], config: { songMode: 'blend', variety: 'medium', filters: ['popular'] } });
  const matches = list.filter((station) => station.artists.includes('Artist 13') && station.artists.includes('Artist 12'));
  assert.equal(matches.length, 1);
  assert.equal(matches[0].id, 'again2');
  // A different setting is a different station.
  list = saveTunerStation(list, { id: 'other', artists: ['Artist 12', 'Artist 13'], config: { songMode: 'discover' } });
  assert.equal(list.filter((station) => station.artists.includes('Artist 12')).length, 3, 't12, the duplicate pair and the discover station');
  assert.deepEqual(removeTunerStation(list, 'other').map((s) => s.id).includes('other'), false);
  assert.deepEqual(removeTunerStation(null, 'x'), []);
});

test('tunerArtistOrder splits popular (first 10) from deep cuts and mixes them', () => {
  const songs = songsFor('A', 20);
  const pop = titles(songs).slice(0, 10);
  const deep = titles(songs).slice(10);
  assert.deepEqual(titles(tunerArtistOrder(songs, { songMode: 'familiar', filters: ['popular'] })), pop);
  assert.deepEqual(titles(tunerArtistOrder(songs, { songMode: 'familiar', filters: ['deep'] })), deep);
  assert.deepEqual(titles(tunerArtistOrder(songs, { songMode: 'familiar', filters: ['popular', 'deep'] })), [...pop, ...deep]);
  assert.deepEqual(titles(tunerArtistOrder(songs, { songMode: 'blend', filters: ['popular'] })), pop);
  const blend = titles(tunerArtistOrder(songs, { songMode: 'blend', filters: ['popular', 'deep'] }));
  assert.deepEqual(blend.slice(0, 6), [pop[0], deep[0], pop[1], deep[1], pop[2], deep[2]]);
  assert.equal(blend.length, 20);
  const discover = titles(tunerArtistOrder(songs, { songMode: 'discover', filters: ['popular', 'deep'] }));
  assert.deepEqual(discover.slice(0, 4), [deep[0], deep[1], deep[2], deep[3]]);
  assert.deepEqual(discover.slice(-4), [pop[6], pop[7], pop[8], pop[9]]);
  assert.deepEqual(titles(tunerArtistOrder(songs, { songMode: 'discover', filters: ['popular'] })).slice(0, 2), [pop[3], pop[4]]);
  // Short lists have no deep cuts; a deep-only filter leaves nothing.
  assert.deepEqual(tunerArtistOrder(songsFor('B', 6), { songMode: 'blend', filters: ['popular', 'deep'] }).length, 6);
  assert.deepEqual(tunerArtistOrder(songsFor('B', 6), { songMode: 'familiar', filters: ['deep'] }), []);
  // Duplicates are dropped, and a deep song repeating a popular title is left out of deep.
  const dupes = [{ title: 'Hit', artist: 'X', album: '', cover: '', seconds: 1 }, { title: 'hit', artist: 'X', album: '', cover: '', seconds: 1 }, ...Array.from({ length: 8 }, (_, i) => ({ title: `P${i}`, artist: 'X', album: '', cover: '', seconds: 1 })), { title: 'HIT', artist: 'X', album: '', cover: '', seconds: 1 }, { title: 'Deep 1', artist: 'X', album: '', cover: '', seconds: 1 }];
  const cleaned = tunerArtistOrder(dupes, { songMode: 'familiar', filters: ['popular', 'deep'] });
  assert.equal(cleaned.length, 10);
  assert.equal(new Set(titles(cleaned)).size, 10);
  assert.ok(titles(cleaned).includes('Deep 1'));
  assert.equal(cleaned.filter((song) => song.title.toLowerCase() === 'hit').length, 1);
});

test('pickTunerStation: medium variety spreads artists round-robin and keeps the rest as reserve', () => {
  const pools = [pool('A', 20), pool('B', 15)];
  const { picks, reserve } = pickTunerStation(pools, { songMode: 'blend', variety: 'medium', filters: ['popular'] });
  assert.deepEqual(titles(picks), ['A Song 1', 'B Song 1', 'A Song 2', 'B Song 2', 'A Song 3', 'B Song 3']);
  assert.deepEqual(titles(reserve).slice(0, 6), ['A Song 4', 'B Song 4', 'A Song 5', 'B Song 5', 'A Song 6', 'B Song 6']);
  assert.equal(picks.length + reserve.length, 20, 'only popular songs when Deep cuts is off');
  assert.ok([...picks, ...reserve].every((song) => !/Song (1[1-9]|20)$/.test(song.title)));

  const all = pickTunerStation(pools, { songMode: 'blend', variety: 'low', filters: ['popular', 'deep'] });
  assert.equal(all.picks.length, 10, 'low variety: 5 songs each');
  assert.deepEqual(titles(all.picks).slice(0, 4), ['A Song 1', 'B Song 1', 'A Song 11', 'B Song 11']);
  const keys = [...all.picks, ...all.reserve].map(tunerSongKey);
  assert.equal(keys.length, 35);
  assert.equal(new Set(keys).size, 35, 'every song appears once across picks and reserve');
});

test('pickTunerStation: high variety takes one song per artist; settings change the picks', () => {
  const pools = [pool('A', 20), pool('B', 20), pool('C', 3), pool('D', 0)];
  const high = pickTunerStation(pools, { songMode: 'discover', variety: 'high', filters: ['popular', 'deep'] });
  assert.deepEqual(titles(high.picks), ['A Song 11', 'B Song 11', 'C Song 1']);
  const familiar = pickTunerStation(pools, { songMode: 'familiar', variety: 'high', filters: ['deep'] });
  assert.deepEqual(titles(familiar.picks), ['A Song 11', 'B Song 11'], 'deep-only skips artists with no deep cuts');
  assert.ok([...familiar.picks, ...familiar.reserve].every((song) => !titles(songsFor(song.artist, 20)).slice(0, 10).includes(song.title)));
  assert.deepEqual(pickTunerStation(pools, { variety: 'medium', filters: ['deep'] }).picks.length, 6);
  assert.deepEqual(pickTunerStation([], {}), { picks: [], reserve: [] });
  assert.deepEqual(pickTunerStation(null, null), { picks: [], reserve: [] });
});

test('pickTunerStation caps the reserve so a full 30-artist station stays light', () => {
  const pools = Array.from({ length: 30 }, (_, n) => pool(`Artist ${n}`, 50));
  const all = pickTunerStation(pools, { songMode: 'blend', variety: 'low', filters: ['popular', 'deep'] });
  assert.equal(all.picks.length, 150);
  assert.equal(all.reserve.length, 60);
  assert.equal(new Set([...all.picks, ...all.reserve].map(tunerSongKey)).size, 210);
});
