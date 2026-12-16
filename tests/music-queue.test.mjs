import { test } from 'node:test';
import assert from 'node:assert/strict';
import { QUEUE_LIMIT, addTracks, cleanTrack, dragMove, moveItem, readQueue, removeAt, takeNext } from '../src/music-queue.js';

const song = (n, extra = {}) => ({ id: `vid0000000${n}`.slice(-11), title: `Song ${n}`, artist: 'Artist', ...extra });

test('cleanTrack keeps a valid song and fills its watch link and cover', () => {
  const track = cleanTrack({ id: 'abcdefghijk', title: ' One ', artist: 'Two', album: 'Three' });
  assert.deepEqual(track, {
    id: 'abcdefghijk', url: 'https://www.youtube.com/watch?v=abcdefghijk', title: 'One',
    artist: 'Two', album: 'Three', cover: 'https://i.ytimg.com/vi/abcdefghijk/hqdefault.jpg',
  });
  assert.equal(cleanTrack({ id: 'short', title: 'x' }), null);
  assert.equal(cleanTrack(null), null);
  assert.equal(cleanTrack({ id: 'abcdefghijk', title: 'x', cover: 'https://covers.test/a.jpg' }).cover, 'https://covers.test/a.jpg');
});

test('addTracks appends to the end and adds at the front for Play next, dropping junk', () => {
  const a = cleanTrack({ id: 'aaaaaaaaaaa', title: 'A' });
  const b = cleanTrack({ id: 'bbbbbbbbbbb', title: 'B' });
  assert.deepEqual(addTracks([a], [b, { id: 'nope' }]).map((t) => t.title), ['A', 'B']);
  assert.deepEqual(addTracks([a], [b], { next: true }).map((t) => t.title), ['B', 'A']);
  assert.deepEqual(addTracks([a], []).map((t) => t.title), ['A']);
});

test('addTracks keeps the queue at its limit', () => {
  const full = Array.from({ length: QUEUE_LIMIT }, (_, i) => ({ id: `q${String(i).padStart(10, '0')}`, title: `Q${i}` }));
  const out = addTracks(full, [{ id: 'zzzzzzzzzzz', title: 'New' }]);
  assert.equal(out.length, QUEUE_LIMIT);
  assert.equal(out.at(-1).title, 'New');
  assert.equal(out[0].title, 'Q1');
  assert.equal(addTracks(full, [{ id: 'zzzzzzzzzzz', title: 'First' }], { next: true })[0].title, 'First');
});

test('removeAt, takeNext and moveItem work on copies', () => {
  const list = ['a', 'b', 'c'].map((x, i) => cleanTrack({ id: `${x.repeat(11)}`, title: x.toUpperCase() }));
  const snapshot = JSON.stringify(list);
  assert.deepEqual(removeAt(list, 1).map((t) => t.title), ['A', 'C']);
  assert.deepEqual(removeAt(list, 9).map((t) => t.title), ['A', 'B', 'C']);
  const taken = takeNext(list);
  assert.equal(taken.track.title, 'A');
  assert.deepEqual(taken.rest.map((t) => t.title), ['B', 'C']);
  assert.deepEqual(moveItem(list, 0, 2).map((t) => t.title), ['B', 'C', 'A']);
  assert.deepEqual(moveItem(list, 2, 0).map((t) => t.title), ['C', 'A', 'B']);
  assert.deepEqual(moveItem(list, 0, 99).map((t) => t.title), ['B', 'C', 'A']);
  assert.equal(JSON.stringify(list), snapshot);
});

test('readQueue drops malformed saved entries', () => {
  const saved = [null, { id: 'bad' }, { id: 'abcdefghijk', title: 'Real' }, 'nope'];
  assert.deepEqual(readQueue(saved).map((t) => t.title), ['Real']);
  assert.deepEqual(readQueue(null), []);
});

test('dragMove turns a pixel drag into a new position and clamps at the ends', () => {
  const list = ['a', 'b', 'c', 'd'].map((x) => cleanTrack({ id: `${x.repeat(11)}`, title: x.toUpperCase() }));
  assert.deepEqual(dragMove(list, 0, 56, 56).queue.map((t) => t.title), ['B', 'A', 'C', 'D']);
  assert.equal(dragMove(list, 0, 56, 56).to, 1);
  assert.equal(dragMove(list, 0, -200, 56).to, 0);
  assert.equal(dragMove(list, 3, 400, 56).to, 3);
  assert.deepEqual(dragMove(list, 1, 130, 56).queue.map((t) => t.title), ['A', 'C', 'D', 'B']);
  assert.equal(dragMove(list, 0, 56, 0).to, 1);
});
