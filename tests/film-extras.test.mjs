import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { extrasSearchUrl, pickFilmExtras } from '../src/film-extras.js';

// A YouTube search as r.jina.ai returned it, Nov 28 ("Dune: Part Two 2024 behind the scenes interview").
const results = readFileSync(new URL('./fixtures/ytsearch-dune-extras.md', import.meta.url), 'utf8');
const dune = { name: 'Dune: Part Two', year: 2024 };

test('the search address', () => {
  assert.equal(extrasSearchUrl(dune), 'https://r.jina.ai/https://www.youtube.com/results?search_query=Dune%3A%20Part%20Two%202024%20behind%20the%20scenes%20interview');
});

test('a mix of studio featurettes and cast interviews, all about this film', () => {
  const extras = pickFilmExtras(results, dune);
  assert.equal(extras.length, 4);
  assert.deepEqual(extras.map((extra) => extra.kind), ['Featurette', 'Featurette', 'Interview', 'Interview']);
  assert.match(extras[0].title, /Warner Bros/);
  assert.ok(extras.every((extra) => /dune/i.test(extra.title)));
  assert.ok(!extras.some((extra) => /Part Three/i.test(extra.title)), 'not the sequel');
  assert.ok(!extras.some((extra) => /^[a-z]/.test(extra.title)), 'no transcript snippets');
  assert.ok(!extras.some((extra) => ['Abu Dhabi', 'Intro', 'Namibia'].includes(extra.title)), 'chapter names are not titles');
});

test('nothing for a film the page is not about', () => {
  assert.deepEqual(pickFilmExtras(results, { name: 'Challengers', year: 2024 }), []);
  assert.deepEqual(pickFilmExtras('', dune), []);
});
