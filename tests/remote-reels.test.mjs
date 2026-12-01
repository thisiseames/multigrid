import test from 'node:test';
import assert from 'node:assert/strict';
import { BLUESKY_REEL, FOLLOWING_REEL, SHORTS_REEL, reelChoices } from '../src/remote-reels.js';

test('remote reels: TikTok, Shorts, Bluesky, then saved reels in saved order', () => {
  assert.deepEqual(reelChoices({
    following: true,
    shorts: true,
    saved: [{ input: 'https://example.com/reel', name: 'My Reel' }],
  }), [
    { input: FOLLOWING_REEL, name: 'TikTok Following' },
    { input: SHORTS_REEL, name: 'SHORTS' },
    { input: BLUESKY_REEL, name: 'Bluesky' },
    { input: 'https://example.com/reel', name: 'My Reel', reels: true },
  ]);
});

test('remote reels: unavailable built-ins are left out, not shown empty', () => {
  assert.deepEqual(reelChoices({ following: false, shorts: false, bluesky: true }), [
    { input: BLUESKY_REEL, name: 'Bluesky' },
  ]);
  assert.deepEqual(reelChoices({ bluesky: false }), []);
});

test('remote reels: a saved reel cannot duplicate a built-in or another saved reel', () => {
  assert.deepEqual(reelChoices({
    following: true,
    shorts: true,
    saved: [
      { input: FOLLOWING_REEL, name: 'Same feed' },
      { input: SHORTS_REEL, name: 'Same Shorts' },
      { input: 'https://example.com/a', name: 'First' },
      { input: 'https://example.com/a', name: 'Again' },
    ],
  }), [
    { input: FOLLOWING_REEL, name: 'TikTok Following' },
    { input: SHORTS_REEL, name: 'SHORTS' },
    { input: BLUESKY_REEL, name: 'Bluesky' },
    { input: 'https://example.com/a', name: 'First', reels: true },
  ]);
});

test('remote reels: malformed saved rows are dropped', () => {
  assert.deepEqual(reelChoices({ saved: [null, {}, { input: '', name: 'No input' }, { input: 'https://x', name: '' }] }), [
    { input: BLUESKY_REEL, name: 'Bluesky' },
  ]);
});
