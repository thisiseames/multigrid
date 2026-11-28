import test from 'node:test';
import assert from 'node:assert/strict';
import { canListen, dockPlace } from '../src/audio-dock.js';

test('Audio Dock supports controllable sources and hides on the phone or in rooms', () => {
  assert.equal(canListen({ kind: 'youtube' }), true);
  assert.equal(canListen({ kind: 'twitch' }), true);
  assert.equal(canListen({ kind: 'hls' }), true);
  assert.equal(canListen({ kind: 'file' }), true);
  assert.equal(canListen({ kind: 'youtubechannel' }), false);
  assert.equal(canListen({ kind: 'iframe' }), true);
  assert.equal(canListen({ kind: 'tiktok' }), false);
  assert.equal(canListen({ kind: 'youtube' }, { phone: true }), false);
  assert.equal(canListen({ kind: 'youtube' }, { room: true }), false);
  assert.equal(canListen({ kind: 'youtube' }, { pip: true }), false);
  assert.equal(canListen({ kind: 'youtube' }, { tv: true }), false);
});

test('Audio Dock keeps a recording place and sends live to the edge', () => {
  assert.deepEqual(dockPlace({ at: 83, length: 1800 }), { live: false, at: 83 });
  assert.deepEqual(dockPlace({ at: 30, length: Infinity }), { live: true, at: 0 });
  assert.deepEqual(dockPlace({ at: 30, length: 0 }), { live: true, at: 0 });
  assert.deepEqual(dockPlace({ live: true, at: 30, length: 1800 }), { live: true, at: 0 });
});
