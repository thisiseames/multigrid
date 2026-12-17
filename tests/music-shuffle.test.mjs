import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nextShuffleStep, readShuffleState, shuffleAround, shuffledIndices, validShuffleOrder } from '../src/music-shuffle.js';

/** A repeatable random roll for tests. */
function sequence(values) {
  let at = 0;
  return () => values[at++ % values.length];
}

test('shuffledIndices returns every track once and avoids the requested opener', () => {
  for (let n = 1; n <= 12; n += 1) {
    const order = shuffledIndices(n, Math.random);
    assert.ok(validShuffleOrder(order, n));
    assert.deepEqual([...order].sort((a, b) => a - b), Array.from({ length: n }, (_, i) => i));
  }
  const fixed = shuffledIndices(5, () => 0);
  assert.deepEqual(fixed, [1, 2, 3, 4, 0]);
  const avoid = shuffledIndices(5, () => 0, 1);
  assert.notEqual(avoid[0], 1);
  assert.ok(validShuffleOrder(avoid, 5));
  assert.deepEqual(shuffledIndices(0), []);
  assert.deepEqual(shuffledIndices(1, () => 0.9, 0), [0]);
});

test('shuffleAround keeps the current song first and shuffles the rest', () => {
  const order = shuffleAround(2, 5, sequence([0.1, 0.7, 0.3, 0.9]));
  assert.equal(order[0], 2);
  assert.ok(validShuffleOrder(order, 5));
  assert.deepEqual(shuffleAround(0, 1), [0]);
  assert.deepEqual(shuffleAround(0, 0), []);
  assert.equal(shuffleAround(99, 3)[0], 2);
});

test('validShuffleOrder and readShuffleState reject malformed saved orders', () => {
  assert.ok(validShuffleOrder([2, 0, 1], 3));
  assert.equal(validShuffleOrder([0, 0, 1], 3), false);
  assert.equal(validShuffleOrder([0, 1], 3), false);
  assert.equal(validShuffleOrder([0, 1, 3], 3), false);
  assert.equal(validShuffleOrder(null, 3), false);
  assert.deepEqual(readShuffleState({ order: [2, 0, 1], pos: 1 }, 3), { order: [2, 0, 1], pos: 1 });
  assert.equal(readShuffleState({ order: [2, 0, 1], pos: 3 }, 3), null);
  assert.equal(readShuffleState({ order: [2, 0, 1], pos: 1.5 }, 3), null);
  assert.equal(readShuffleState(null, 3), null);
});

test('nextShuffleStep walks the order, reshuffles after every track, and stops going back at the start', () => {
  const state = { order: [3, 0, 4, 1, 2], pos: 0 };
  assert.deepEqual(nextShuffleStep(state, 5, 1), { order: [3, 0, 4, 1, 2], pos: 1, index: 0 });
  assert.deepEqual(nextShuffleStep(state, 5, -1), null);
  assert.equal(nextShuffleStep({ ...state, pos: 3 }, 5, -1).index, 4);
  // Playing forward through a full cycle visits every track once, then starts a new order not beginning with the last song.
  const random = sequence([0.05, 0.85, 0.4, 0.6, 0.2, 0.9, 0.1, 0.7, 0.3]);
  const full = { order: [2, 0, 4, 1, 3], pos: 0 };
  const visited = [full.order[0]];
  let current = full;
  for (let step = 0; step < 4; step += 1) {
    const next = nextShuffleStep(current, 5, 1, random);
    visited.push(next.index);
    current = { order: next.order, pos: next.pos };
  }
  assert.deepEqual([...visited].sort((a, b) => a - b), [0, 1, 2, 3, 4]);
  assert.equal(current.pos, 4);
  const wrapped = nextShuffleStep(current, 5, 1, random);
  assert.equal(wrapped.pos, 0);
  assert.notEqual(wrapped.index, 3);
  assert.ok(validShuffleOrder(wrapped.order, 5));
  // A single track or malformed state has nothing to step to.
  assert.equal(nextShuffleStep({ order: [0], pos: 0 }, 1, 1), null);
  assert.equal(nextShuffleStep({ order: [0, 0], pos: 0 }, 2, 1), null);
});
