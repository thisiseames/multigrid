import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SAMPLE_SECONDS, SAMPLE_SWIPE_PX, SAMPLE_WHEEL_MS, nextSample, prevSample, sampleAt, sampleDone, sampleFraction, sampleGesture, sampleKey, sampleSpan } from '../src/music-samples.js';

test('sample constants', () => {
  assert.equal(SAMPLE_SECONDS, 30);
  assert.equal(SAMPLE_SWIPE_PX, 44);
  assert.equal(SAMPLE_WHEEL_MS, 450);
});

test('sampleAt, nextSample and prevSample stay inside the list', () => {
  assert.equal(sampleAt(0, 3), 0);
  assert.equal(sampleAt(2, 3), 2);
  assert.equal(sampleAt(9, 3), 2);
  assert.equal(sampleAt(-4, 3), 0);
  assert.equal(sampleAt('1', 3), 1);
  assert.equal(sampleAt(1, 0), 0);
  assert.equal(nextSample(0, 3), 1);
  assert.equal(nextSample(2, 3), 2, 'no wrapping past the last sample');
  assert.equal(prevSample(2, 3), 1);
  assert.equal(prevSample(0, 3), 0, 'no wrapping before the first sample');
});

test('samples are 30 seconds, or the whole video when it is shorter', () => {
  assert.equal(sampleSpan(0), 30, 'length not known yet: the full 30 seconds');
  assert.equal(sampleSpan(180), 30);
  assert.equal(sampleSpan(20), 20);
  assert.equal(sampleFraction(15, 180), 0.5);
  assert.equal(sampleFraction(15, 20), 0.75);
  assert.equal(sampleFraction(31, 180), 1);
  assert.equal(sampleFraction(-3, 180), 0);
  assert.equal(sampleFraction(15, 0), 0.5);
  assert.equal(sampleDone(29.9, 180), false);
  assert.equal(sampleDone(30, 180), true);
  assert.equal(sampleDone(31, 180), true);
  assert.equal(sampleDone(20, 20), true, 'a video shorter than 30 seconds ends at its own end');
  assert.equal(sampleDone(19, 20), false);
});

test('swipes and wheels: up / forward is next, down / back is prev, small moves do nothing', () => {
  assert.equal(sampleGesture(60), 'next');
  assert.equal(sampleGesture(-60), 'prev');
  assert.equal(sampleGesture(44), 'next');
  assert.equal(sampleGesture(-44), 'prev');
  assert.equal(sampleGesture(43), '');
  assert.equal(sampleGesture(-20), '');
  assert.equal(sampleGesture(0), '');
  assert.equal(sampleGesture(120, 100), 'next');
  assert.equal(sampleGesture('70'), 'next');
});

test('keys: arrows and page keys step, space toggles, everything else is ignored', () => {
  for (const key of ['ArrowDown', 'ArrowRight', 'PageDown']) assert.equal(sampleKey(key), 'next', key);
  for (const key of ['ArrowUp', 'ArrowLeft', 'PageUp']) assert.equal(sampleKey(key), 'prev', key);
  assert.equal(sampleKey(' '), 'toggle');
  assert.equal(sampleKey('Spacebar'), 'toggle');
  for (const key of ['Escape', 'Enter', 'a', 'Tab', undefined, null]) assert.equal(sampleKey(key), '', String(key));
});
