import test from 'node:test';
import assert from 'node:assert/strict';
import { SHELF_CARDS, nextShelfAccounts, shelfShorts, shelfTikToks } from '../src/short-shelf.js';

const short = (id, title = id) => ({ id, title, cover: `cover-${id}`, views: '1.2K', url: `https://youtube.com/shorts/${id}` });
const channel = (id, shorts) => ({ id, name: `Channel ${id}`, avatar: `avatar-${id}`, shorts });

test('the Shorts shelf mixes channels, keeps 10 and never repeats a Short', () => {
  const cards = shelfShorts([
    channel('a', [short('a1'), short('a2'), short('a3'), short('a4'), short('a5')]),
    channel('b', [short('b1'), short('b2'), short('b3')]),
    channel('c', [short('c1'), short('c2')]),
  ]);
  assert.equal(SHELF_CARDS, 10);
  assert.equal(cards.length, SHELF_CARDS);
  assert.deepEqual(cards.map((card) => card.id), ['a1', 'b1', 'c1', 'a2', 'b2', 'c2', 'a3', 'b3', 'a4', 'a5']);
  assert.deepEqual([cards[0].channelId, cards[0].channelName], ['a', 'Channel a']);
});

test('ten channels each get one card before any channel repeats', () => {
  const channels = Array.from({ length: 10 }, (_, index) => channel(`c${index}`, [short(`c${index}-1`), short(`c${index}-2`)]));
  const cards = shelfShorts(channels);
  assert.deepEqual(cards.map((card) => card.channelId), channels.map((item) => item.id));
  assert.equal(new Set(cards.map((card) => card.channelId)).size, 10);
});

test('the Shorts shelf skips channels with nothing and caps below 10', () => {
  const cards = shelfShorts([channel('a', []), channel('b', [short('b1')])], { limit: 3 });
  assert.deepEqual(cards.map((card) => card.id), ['b1']);
});

test('TikTok accounts rotate and keep two starred accounts first', () => {
  const accounts = Array.from({ length: 14 }, (_, index) => ({ handle: `u${index}`, starred: index < 2 }));
  const first = nextShelfAccounts(accounts, 0);
  const second = nextShelfAccounts(accounts, first.cursor);
  assert.equal(first.accounts.length, SHELF_CARDS);
  assert.deepEqual(first.accounts.slice(0, 2).map((account) => account.handle), ['u0', 'u1']);
  assert.notDeepEqual(second.accounts.map((account) => account.handle), first.accounts.map((account) => account.handle));
  assert.deepEqual(second.accounts.slice(0, 2).map((account) => account.handle), ['u0', 'u1']);
});

test('TikTok rotation wraps, dedupes and still fills when there are only starred accounts', () => {
  const accounts = [{ handle: 'a' }, { handle: '@a' }, { handle: 'b' }, { handle: 'c', starred: true }];
  const first = nextShelfAccounts(accounts, 0, { limit: 2, starred: 1 });
  assert.deepEqual(first.accounts.map((account) => account.handle), ['c', 'a']);
  assert.equal(first.cursor, 1);
  const second = nextShelfAccounts(accounts, first.cursor, { limit: 2, starred: 1 });
  assert.deepEqual(second.accounts.map((account) => account.handle), ['c', 'b']);
  assert.equal(second.cursor, 0);
  assert.equal(nextShelfAccounts([{ handle: 's', starred: true }], 3).accounts[0].handle, 's');
});

test('the TikTok shelf takes one newest video per account, newest first, capped', () => {
  const cards = shelfTikToks([
    { handle: 'a', name: 'A', avatar: 'a.jpg', videos: [{ id: 'a1', title: 'old', createdAt: 10 }, { id: 'a2', title: 'new', createdAt: 30 }] },
    { handle: 'b', videos: [{ id: 'b1', title: 'middle', createdAt: 20 }] },
    { handle: 'c', videos: [] },
  ], { limit: 2 });
  assert.deepEqual(cards.map((card) => card.id), ['a2', 'b1']);
  assert.deepEqual([cards[0].handle, cards[0].name, cards[0].views, cards[0].cover], ['a', 'A', '', '']);
});
