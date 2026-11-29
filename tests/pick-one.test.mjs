import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { FROM_YEAR, eloOf, emptyTaste, genreWeights, mergeTaste, nextPair, picksFor, poolOf, randomOf } from '../src/pick-one.js';

// catalog.json with the 1990s–2010s classics, saved Nov 29.
const catalog = JSON.parse(readFileSync(new URL('./fixtures/pick-catalog.json', import.meta.url)));

test('the pool: titles and classics with pictures and genres, nothing before 1990, films or series', () => {
  const films = poolOf(catalog, 'film');
  assert.ok(films.length > 300);
  assert.ok(films.every((entry) => entry.kind === 'film' && entry.year >= FROM_YEAR && entry.image && entry.genres.length));
  assert.ok(poolOf(catalog, 'show').every((entry) => entry.kind === 'show'));
  assert.equal(new Set(films.map((entry) => entry.key)).size, films.length, 'one per title');
  assert.ok(poolOf({ titles: [{ title: 'Old', year: 1985, kind: 'film', image: 'x', genres: ['Drama'] }] }).length === 0, 'cap at 1990');
});

test('ten rounds: spread first, then narrowing; picks fit the lean and were not shown', () => {
  const pool = poolOf(catalog, 'film');
  const random = randomOf(7);
  const taste = emptyTaste();
  const shown = new Set();
  const pairs = [];
  for (let round = 0; round < 10; round++) {
    const pair = nextPair(pool, { round, weights: genreWeights(taste, pool), shown, random });
    assert.ok(pair, `round ${round + 1}`);
    pair.forEach((entry) => shown.add(entry.key));
    pairs.push(pair);
    const likes = (entry) => entry.genres.filter((genre) => /Thriller|Crime/.test(genre)).length;
    const [a, b] = pair;
    const win = likes(b) > likes(a) ? b : a;
    taste.picks.push({ w: win.key, l: (win === a ? b : a).key, at: round });
  }
  assert.equal(shown.size, 20, 'no title twice');
  for (const [a, b] of pairs.slice(0, 4)) assert.ok(!a.genres.some((genre) => b.genres.includes(genre)), `${a.title} / ${b.title}: far apart`);
  for (const [a, b] of pairs.slice(6)) assert.ok(a.genres.some((genre) => b.genres.includes(genre)), `${a.title} / ${b.title}: narrowed`);
  const weights = genreWeights(taste, pool);
  assert.equal(Object.entries(weights).sort((x, y) => y[1] - x[1])[0][0], 'Thriller');
  const picks = picksFor(pool, { taste, weights, shown });
  assert.equal(picks.length, 3);
  assert.ok(picks.every((entry) => !shown.has(entry.key) && entry.genres.includes('Thriller')), picks.map((entry) => entry.title).join(', '));
});

test('skip (favourites, watched, Seen it) never shows or picks', () => {
  const pool = poolOf(catalog, 'film').slice(0, 30);
  const skip = new Set(pool.slice(0, 28).map((entry) => entry.key));
  const pair = nextPair(pool, { skip, random: randomOf(1) });
  assert.ok(pair.every((entry) => !skip.has(entry.key)));
  assert.equal(nextPair(pool, { skip: new Set(pool.slice(0, 29).map((entry) => entry.key)) }), null, 'fewer than two left');
  assert.ok(picksFor(pool, { skip, weights: {} }).every((entry) => !skip.has(entry.key)));
});

test('Elo and sync merge', () => {
  const taste = { picks: [{ w: 'a', l: 'b', at: 1 }], seen: ['x'] };
  const elo = eloOf(taste);
  assert.ok(elo.get('a') > 1500 && elo.get('b') < 1500);
  const merged = mergeTaste(taste, { picks: [{ w: 'a', l: 'b', at: 1 }, { w: 'c', l: 'a', at: 2 }], seen: ['x', 'y'] });
  assert.equal(merged.picks.length, 2);
  assert.deepEqual(merged.seen, ['x', 'y']);
});
