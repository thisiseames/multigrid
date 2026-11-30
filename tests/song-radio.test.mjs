import test from 'node:test';
import assert from 'node:assert/strict';
import { mixRadio, refillRadio, radioNeedsMore, dropArtist, removeFromRadio, nextSeedArtist, roundRobin, songKey, readHeard, markHeard } from '../src/song-radio.js';

const s = (artist, title) => ({ artist, title });
const songs = (artist, n) => Array.from({ length: n }, (_, i) => s(artist, `${artist} ${i + 1}`));
const noRepeats = (list) => list.every((song, i) => i === 0 || song.artist !== list[i - 1].artist);
const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; };

test('seed first, then one of theirs to two from others, no artist twice in a row', () => {
  const own = songs('Drake', 4);
  const out = mixRadio({ seed: own[2], own, others: [{ artist: 'Future', songs: songs('Future', 3) }, { artist: 'SZA', songs: songs('SZA', 3) }] });
  assert.equal(out[0].title, 'Drake 3');
  assert.equal(out.filter((song) => song.title === 'Drake 3').length, 1);
  assert.equal(out.length, 10);
  assert.ok(noRepeats(out));
  assert.deepEqual(out.slice(1, 4).map((song) => song.artist), ['Future', 'Drake', 'SZA']);
});

test('round robin takes every artist before anyone\'s second song', () => {
  assert.deepEqual(roundRobin([{ songs: songs('A', 2) }, { songs: songs('B', 1) }]).map((x) => x.title), ['A 1', 'B 1', 'A 2']);
});

test('heard this week goes to the back; duplicates (versions) once', () => {
  const own = [s('Drake', 'One Dance'), s('Drake', 'Hotline Bling'), s('Drake', 'One Dance (Remix)')];
  const heard = new Set([songKey(own[0])]);
  const out = mixRadio({ own, heard });
  assert.deepEqual(out.map((x) => x.title), ['Hotline Bling', 'One Dance']);
});

test('refill adds new songs only and keeps artists apart', () => {
  const queue = [s('A', '1'), s('B', '1')];
  const out = refillRadio(queue, [s('B', '1'), s('B', '2'), s('C', '1')]);
  assert.deepEqual(out.map((x) => x.artist + x.title), ['A1', 'B1', 'C1', 'B2']);
});

test('needs more at 5 left', () => {
  assert.equal(radioNeedsMore(Array(10), 3), false);
  assert.equal(radioNeedsMore(Array(10), 4), true);
});

test('a quick skip removes the artist\'s later songs only', () => {
  const queue = [s('A', '1'), s('B', '1'), s('A', '2'), s('C', '1'), s('B', '2')];
  const out = dropArtist(queue, 1, 'B');
  assert.deepEqual(out.map((x) => x.artist + x.title), ['A1', 'B1', 'A2', 'C1']);
});

test('remove one queued song, never the one playing', () => {
  const queue = [s('A', '1'), s('B', '1'), s('C', '1')];
  assert.equal(removeFromRadio(queue, 1, 1), queue);
  assert.deepEqual(removeFromRadio(queue, 1, 2).map((x) => x.artist), ['A', 'B']);
});

test('grows from liked artists (newest first), then the start', () => {
  assert.equal(nextSeedArtist(['SZA', 'Future'], [], 'Drake'), 'Future');
  assert.equal(nextSeedArtist(['SZA', 'Future'], ['future'], 'Drake'), 'SZA');
  assert.equal(nextSeedArtist(['SZA'], ['SZA'], 'Drake'), 'Drake');
});

test('heard list keeps 7 days', () => {
  const storage = memory();
  markHeard(s('A', '1'), { storage, now: 0 });
  markHeard(s('B', '1'), { storage, now: 6 * 86400000 });
  assert.equal(readHeard({ storage, now: 6 * 86400000 }).size, 2);
  assert.deepEqual([...readHeard({ storage, now: 8 * 86400000 })], [songKey(s('B', '1'))]);
});

test('the artist\'s own channel first, never a cover or a fan upload over it', async () => {
  const { pickRadioVideo } = await import('../src/song-radio.js');
  const results = [
    { id: 'fan', title: 'Kendrick lamar- Not Like Us official video lyrics', channel: 'Mayank S' },
    { id: 'cov', title: 'Not Like Us (Cover) Kendrick Lamar', channel: 'Someone' },
    { id: 'own', title: 'Kendrick Lamar - Not Like Us', channel: 'KendrickLamarVEVO' },
  ];
  assert.equal(pickRadioVideo(results, { title: 'Not Like Us', artist: 'Kendrick Lamar' }), 'own');
  assert.equal(pickRadioVideo(results.slice(0, 2), { title: 'Not Like Us', artist: 'Kendrick Lamar' }), 'fan');
  assert.equal(pickRadioVideo([{ id: 'x', title: 'Other Song', channel: 'KendrickLamarVEVO' }], { title: 'Not Like Us', artist: 'Kendrick Lamar' }), '');
});
