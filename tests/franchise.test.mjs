import test from 'node:test';
import assert from 'node:assert/strict';
import {
  collectionIdFromMovieHtml, franchiseCandidatesQuery, franchisePartsQuery, franchiseState,
  hasStoryOrder, nextEntry, orderFranchise, parseFranchiseCandidates, parseFranchiseParts,
  parseMoviePoster, parseTmdbCollection, shortDate,
} from '../src/franchise.js';

const duneMarkdown = `Title: Dune Collection — The Movie Database (TMDB)

## [Dune Collection](https://www.themoviedb.org/collection/726871-dune-collection)

![Image 42: Dune](https://media.themoviedb.org/t/p/w94_and_h141_face/v1tRXZ4JtD2Iv6fjkPvT4GiwslV.jpg)](https://www.themoviedb.org/movie/438631-dune)

## [Dune](https://www.themoviedb.org/movie/438631-dune)October 22, 2021

Paul Atreides must travel to Arrakis.

![Image 43: Dune: Part Two](https://media.themoviedb.org/t/p/w94_and_h141_face/6izwz7rsy95ARzTR3poZ8H6c5pp.jpg)](https://www.themoviedb.org/movie/693134-dune-part-two)

## [Dune: Part Two](https://www.themoviedb.org/movie/693134-dune-part-two)March 1, 2024

Paul unites with Chani.

![Image 44: Dune: Part Three](https://media.themoviedb.org/t/p/w94_and_h141_face/d43fvHQsIMa4kpyhKXw0haEJIvI.jpg)](https://www.themoviedb.org/movie/1170608-dune-part-three)

## [Dune: Part Three](https://www.themoviedb.org/movie/1170608-dune-part-three)December 18, 2026

The final chapter.`;

test('a TMDB collection lists its films with dates and posters', () => {
  const collection = parseTmdbCollection(duneMarkdown);
  assert.equal(collection.name, 'Dune Collection');
  assert.deepEqual(collection.entries.map((entry) => entry.title), ['Dune', 'Dune: Part Two', 'Dune: Part Three']);
  assert.equal(collection.entries[0].tmdb, '438631');
  assert.equal(collection.entries[0].year, 2021);
  assert.equal(collection.entries[0].release, '2021-10-22');
  assert.equal(collection.entries[2].release, '2026-12-18');
  assert.match(collection.entries[1].poster, /w342\/6izwz7rsy95ARzTR3poZ8H6c5pp/);
});

test('a movie page exposes its collection id and first poster', () => {
  const html = `<script>url: kendo.format(decodeURI('/collection/{0}/static_cache/movie_card'), '726871'),</script>`;
  assert.equal(collectionIdFromMovieHtml(html), '726871');
  assert.equal(collectionIdFromMovieHtml('no collection here'), '');
  const markdown = '![Image 14: Dune: Part Two](https://media.themoviedb.org/t/p/w300_and_h450_face/6izwz7rsy95ARzTR3poZ8H6c5pp.jpg)';
  assert.match(parseMoviePoster(markdown), /w342\/6izwz7rsy95ARzTR3poZ8H6c5pp/);
});

test('the Wikidata queries bind the current film or show and its franchise', () => {
  assert.match(franchiseCandidatesQuery({ q: 'Q192724' }), /wd:Q192724/);
  assert.match(franchiseCandidatesQuery({ imdb: 'tt0903747' }), /tt0903747/);
  assert.equal(franchiseCandidatesQuery({ q: 'nope' }), '');
  assert.match(franchisePartsQuery('Q642878'), /wd:Q642878 wdt:P527\+/);
  assert.equal(franchisePartsQuery('nope'), '');
});

test('a Wikidata franchise gives playable films and series in one list', () => {
  const answer = {
    results: {
      bindings: [
        { franchise: { value: 'http://www.wikidata.org/entity/Q113461786' }, franchiseLabel: { value: 'Breaking Bad' } },
        { franchise: { value: 'http://www.wikidata.org/entity/Q113461786' }, franchiseLabel: { value: 'Breaking Bad' } },
      ],
    },
  };
  const candidates = parseFranchiseCandidates(answer);
  assert.deepEqual(candidates, [{ id: 'Q113461786', name: 'Breaking Bad' }]);
  const parts = {
    results: {
      bindings: [
        {
          part: { value: 'http://www.wikidata.org/entity/Q1079' }, partLabel: { value: 'Breaking Bad' },
          tv: { value: '1396' }, imdb: { value: 'tt0903747' }, start: { value: '2008-01-20T00:00:00Z' },
        },
        {
          part: { value: 'http://www.wikidata.org/entity/Q14925221' }, partLabel: { value: 'Better Call Saul' },
          tv: { value: '60059' }, imdb: { value: 'tt3032476' }, start: { value: '2015-02-08T00:00:00Z' },
        },
        {
          part: { value: 'http://www.wikidata.org/entity/Q61741521' }, partLabel: { value: 'El Camino: A Breaking Bad Movie' },
          movie: { value: '559969' }, imdb: { value: 'tt8111012' }, release: { value: '2019-10-11T00:00:00Z' },
        },
        {
          part: { value: 'http://www.wikidata.org/entity/Q1079' }, partLabel: { value: 'Breaking Bad' },
          tv: { value: '1396' }, imdb: { value: 'tt0903747' }, start: { value: '2008-01-20T00:00:00Z' },
        },
      ],
    },
  };
  const entries = parseFranchiseParts(parts);
  assert.deepEqual(entries.map((entry) => entry.key), ['show:1396', 'show:60059', 'film:559969']);
  assert.equal(entries[0].title, 'Breaking Bad');
  assert.equal(entries[0].year, 2008);
  assert.equal(entries[2].kind, 'film');
  assert.equal(entries[2].imdb, 'tt8111012');
});

test('release and story order follow the checked list', () => {
  const entries = [
    { key: 'show:1396', kind: 'show', title: 'Breaking Bad', release: '2008-01-20' },
    { key: 'show:60059', kind: 'show', title: 'Better Call Saul', release: '2015-02-08' },
    { key: 'film:559969', kind: 'film', title: 'El Camino: A Breaking Bad Movie', release: '2019-10-11' },
  ];
  assert.deepEqual(orderFranchise(entries, 'Q113461786', 'release').map((entry) => entry.key), ['show:1396', 'show:60059', 'film:559969']);
  assert.deepEqual(orderFranchise(entries, 'Q113461786', 'story').map((entry) => entry.key), ['show:60059', 'show:1396', 'film:559969']);
  assert.equal(hasStoryOrder('Q113461786', entries), true);
  assert.equal(hasStoryOrder('Q462', entries), false);
  const incomplete = entries.filter((entry) => entry.key !== 'film:559969');
  assert.deepEqual(orderFranchise(incomplete, 'Q113461786', 'story').map((entry) => entry.key), ['show:60059', 'show:1396']);
  const unknown = [...entries, { key: 'film:new', kind: 'film', title: 'A New Film', release: '2020-01-01' }];
  assert.equal(orderFranchise(unknown, 'Q113461786', 'story'), null);
  assert.equal(orderFranchise(entries, 'Q999', 'story'), null);
});

test('next entry, state and short dates are stable', () => {
  const entries = [{ key: 'a', title: 'A', release: '2000-01-01' }, { key: 'b', title: 'B', release: '2099-01-01' }];
  assert.equal(nextEntry(entries, 'a').key, 'b');
  assert.equal(nextEntry(entries, 'b'), null);
  assert.equal(franchiseState(entries[0], { currentKey: 'a' }), 'This one');
  assert.equal(franchiseState(entries[0], { progress: '40 min in' }), '40 min in');
  assert.equal(franchiseState(entries[0], { watched: true }), 'Watched');
  assert.match(franchiseState(entries[1], {}), /^Coming /);
  assert.match(shortDate('2026-12-18'), /Dec 18, 2026/);
});
