import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { airText, episodeLink, episodesUrl, imdbByTmdbTvQuery, lookupImdbUrl, markOf, parseEpisodes, parseImdb, showByIdUrl } from '../src/episode-list.js';

// Real TVmaze answers saved Nov 28 (Black Doves).
const fixture = (name) => JSON.parse(readFileSync(new URL(`./fixtures/episodes-${name}.json`, import.meta.url)));

test('addresses', () => {
  assert.equal(episodesUrl(68407), 'https://api.tvmaze.com/shows/68407/episodes');
  assert.equal(lookupImdbUrl('tt27995113'), 'https://api.tvmaze.com/lookup/shows?imdb=tt27995113');
  assert.match(showByIdUrl(68407), /shows\/68407\?embed\[\]=cast&embed\[\]=nextepisode/);
  assert.match(imdbByTmdbTvQuery('225385'), /wdt:P4983 "225385"/);
  assert.match(imdbByTmdbTvQuery('22"5'), /"225"/, 'only digits reach the query');
  assert.equal(parseImdb({ results: { bindings: [{ imdb: { value: 'tt27995113' } }] } }), 'tt27995113');
  assert.equal(parseImdb({ results: { bindings: [] } }), '');
  assert.equal(fixture('lookup-black-doves').id, 68407);
});

test('seasons and episodes, specials left out', () => {
  const seasons = parseEpisodes(fixture('black-doves'));
  assert.deepEqual(seasons.map((s) => [s.season, s.episodes.length]), [[1, 6], [2, 6]]);
  const first = seasons[0].episodes[0];
  assert.equal(first.name, 'To Love Then');
  assert.equal(first.airdate, '2024-12-05');
  assert.match(first.image, /^https:\/\/static\.tvmaze\.com\//);
  assert.doesNotMatch(first.summary, /<p>/);
  assert.deepEqual(parseEpisodes([{ season: 0, number: 1, name: 'Special' }, { season: 1, number: null, name: 'Extra' }]), []);
  assert.deepEqual(parseEpisodes(null), []);
});

test('marks: watching, watched before it, not aired yet', () => {
  const now = Date.parse('2026-11-28T12:00:00Z');
  const ep = (season, number, airdate = '2024-12-05') => ({ season, number, airdate, airstamp: '' });
  const current = { season: 1, episode: 3 };
  assert.equal(markOf(ep(1, 3), current, now), 'watching');
  assert.equal(markOf(ep(1, 2), current, now), 'watched');
  assert.equal(markOf(ep(1, 4), current, now), '');
  assert.equal(markOf(ep(2, 1), current, now), '');
  assert.equal(markOf(ep(2, 1), { season: 2, episode: 3 }, now), 'watched');
  assert.equal(markOf(ep(3, 1, '2027-06-01'), current, now), 'upcoming');
  assert.equal(markOf({ season: 1, number: 1, airstamp: '2026-11-29T01:00:00+00:00' }, null, now), 'upcoming');
  assert.equal(markOf(ep(1, 1), null, now), '');
});

test('the address of another episode on the same site', () => {
  assert.equal(episodeLink('https://atlantic.bz/watch/225385/1/3', 2, 1), 'https://atlantic.bz/watch/225385/2/1');
  assert.equal(episodeLink('https://1flex.example/tv/688/1/1/', 3, 12), 'https://1flex.example/tv/688/3/12/');
  assert.equal(episodeLink('https://site.example/play?id=9&season=1&episode=4', 2, 5), 'https://site.example/play?id=9&season=2&episode=5');
  assert.equal(episodeLink('https://site.example/show/s01e04', 2, 10), 'https://site.example/show/s02e10');
  assert.equal(episodeLink('https://site.example/movie/123', 1, 2), '');
  assert.equal(episodeLink('not a link', 1, 2), '');
});

test('air dates in words', () => {
  const now = new Date('2026-11-28T12:00:00');
  assert.equal(airText('2026-11-05', now), 'Thu, Nov 5');
  assert.equal(airText('2024-12-05', now), 'Dec 5, 2024');
  assert.equal(airText('', now), '');
});
