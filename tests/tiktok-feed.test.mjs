import test from 'node:test';
import assert from 'node:assert/strict';
import { tiktokFeedCards } from '../src/tiktok-feed.js';

test('the account order is kept and covers are merged by id', () => {
  const cards = tiktokFeedCards(
    ['a', 'b', 'c'],
    [
      { id: 'b', title: 'B title', cover: 'https://cdn/b.jpg', views: '2.1K', likes: 12 },
      { id: 'a', title: 'A title', cover: 'https://cdn/a.jpg', views: 1700000 },
    ],
    'example',
  );
  assert.deepEqual(cards.map((card) => card.id), ['a', 'b', 'c']);
  assert.equal(cards[0].title, 'A title');
  assert.equal(cards[0].views, '1.7M');
  assert.equal(cards[1].cover, 'https://cdn/b.jpg');
  assert.equal(cards[1].likes, 12);
  assert.equal(cards[2].title, '');
  assert.equal(cards[2].cover, '');
  assert.equal(cards[2].url, 'https://www.tiktok.com/@example/video/c');
});

test('videos the embed knows about but the list does not are appended', () => {
  const cards = tiktokFeedCards(
    ['a'],
    [{ id: 'a' }, { id: 'b' }, { id: 'c' }],
    'example',
  );
  assert.deepEqual(cards.map((card) => card.id), ['a', 'b', 'c']);
});

test('without an existing list the embed order is used', () => {
  const cards = tiktokFeedCards(null, [{ id: 'b' }, { id: 'a' }], 'example');
  assert.deepEqual(cards.map((card) => card.id), ['b', 'a']);
});

test('duplicate ids appear once and missing data never creates a card', () => {
  const cards = tiktokFeedCards(
    ['a', 'a', '', 'b'],
    [{ id: 'a' }, { id: 'a' }, { id: '', title: 'No id' }, { title: 'No id either' }],
    'example',
  );
  assert.deepEqual(cards.map((card) => card.id), ['a', 'b']);
  assert.equal(cards.length, 2);
});

test('the handle is cleaned and numeric counts are kept', () => {
  const cards = tiktokFeedCards(['1'], [{ id: '1', likes: '99', comments: '8', shares: '3', createdAt: '123' }], '@Example');
  assert.equal(cards[0].url, 'https://www.tiktok.com/@Example/video/1');
  assert.equal(cards[0].likes, 99);
  assert.equal(cards[0].comments, 8);
  assert.equal(cards[0].shares, 3);
  assert.equal(cards[0].createdAt, 123);
});
