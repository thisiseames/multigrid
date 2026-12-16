import test from 'node:test';
import assert from 'node:assert/strict';
import { POPULAR_QUERIES, POPULAR_SERVICES, parsePopularAnswer, popularBackdrop, popularIcon, popularPoster } from '../tools/popular-rows.mjs';
import {
  POPULAR_PROVIDER_IDS, POPULAR_STALE_MS, clearPopularCache, loadPopular, popularChoice, popularList, readPopular,
} from '../src/popular.js';

const now = Date.UTC(2026, 11, 15, 12, 0, 0);

test('the eighteen Popular services and their JustWatch packages are configured', () => {
  assert.deepEqual(POPULAR_SERVICES.map((service) => service.name), [
    'Netflix', 'Prime Video', 'Disney+', 'Max', 'Hulu', 'Apple TV+', 'Paramount+',
    'Peacock Premium', 'Crunchyroll', 'Starz', 'AMC+', 'MGM Plus', 'Discovery+', 'Shudder', 'BritBox', 'The Roku Channel', 'Tubi TV', 'Pluto TV',
  ]);
  assert.deepEqual(POPULAR_SERVICES.map((service) => service.package), ['nfx', 'amp', 'dnp', 'mxx', 'hlu', 'atp', 'pmp', 'pct', 'cru', 'stz', 'acp', 'epx', 'dpu', 'shd', 'bbo', 'rkc', 'tbv', 'ptv']);
  assert.deepEqual(POPULAR_QUERIES.map((query) => query.id), ['movies', 'shows']);
  assert.deepEqual(POPULAR_PROVIDER_IDS, POPULAR_SERVICES.map((service) => service.id));
  assert.equal(new Set(POPULAR_SERVICES.map((service) => service.id)).size, 18);
  assert.equal(new Set(POPULAR_SERVICES.map((service) => service.package)).size, 18);
  assert.ok(POPULAR_SERVICES.every((service) => service.id && service.name && service.icon));
});

test('JustWatch image helpers make HTTPS poster, backdrop and icon URLs', () => {
  assert.equal(popularPoster('/poster/abc/{profile}/{format}'), 'https://images.justwatch.com/poster/abc/s332/jpg');
  assert.equal(popularBackdrop('http://images.justwatch.com/backdrop/abc/{profile}/{format}'), 'https://images.justwatch.com/backdrop/abc/s1440/jpg');
  assert.equal(popularIcon('/icon/1/{profile}/netflix.{format}'), 'https://images.justwatch.com/icon/1/s100/netflix.png');
  assert.equal(popularPoster(''), '');
});

test('a JustWatch popularTitles answer becomes ranked poster entries with scores', () => {
  const edge = (title, extra = {}) => ({ node: {
    objectType: 'MOVIE',
    content: {
      title,
      originalReleaseYear: 2024,
      shortDescription: ' A &amp; B <b>story</b> ',
      posterUrl: `/poster/${title}/{profile}/{format}`,
      backdrops: [{ backdropUrl: `/backdrop/${title}/{profile}/{format}` }],
      scoring: { imdbScore: 7.46, imdbVotes: 120000, tomatoMeter: 88, certifiedFresh: true },
      ...extra,
    },
  } });
  const answer = { data: { popularTitles: { edges: [
    edge('First'),
    edge('First'),
    edge('', {}),
    edge('No art', { posterUrl: '', backdrops: [] }),
    edge('Second', { scoring: {} }),
  ] } } };
  const list = parsePopularAnswer(answer, 'movies');
  assert.deepEqual(list.map((entry) => [entry.rank, entry.title]), [[1, 'First'], [2, 'Second']]);
  assert.equal(list[0].kind, 'film');
  assert.equal(list[0].year, 2024);
  assert.equal(list[0].poster, 'https://images.justwatch.com/poster/First/s332/jpg');
  assert.equal(list[0].backdrop, 'https://images.justwatch.com/backdrop/First/s1440/jpg');
  assert.equal(list[0].desc, 'A & B story');
  assert.equal(list[0].imdb, 7.5);
  assert.equal(list[0].rt, 88);
  assert.equal(list[0].fresh, true);
  assert.equal(list[1].imdb, undefined);
  assert.equal(parsePopularAnswer({ data: { popularTitles: { edges: Array.from({ length: 30 }, (_, i) => edge(`T${i}`)) } } }, 'shows')[0].kind, 'show');
  assert.equal(parsePopularAnswer({ data: { popularTitles: { edges: Array.from({ length: 30 }, (_, i) => edge(`T${i}`)) } } }, 'shows').length, 20);
  assert.deepEqual(parsePopularAnswer(null, 'movies'), []);
});

const sample = (over = {}) => ({
  updated: now - 60_000,
  country: 'us',
  providers: [
    {
      id: 'hulu', name: 'Hulu', icon: 'https://images.justwatch.com/icon/1/s100/hulu.png',
      movies: [{ rank: 1, title: 'Hulu Movie', kind: 'film', year: 2020, poster: 'https://images.justwatch.com/p/1.jpg', backdrop: 'https://images.justwatch.com/b/1.jpg', desc: '', imdb: 7 }],
      shows: [],
    },
    {
      id: 'netflix', name: 'Netflix', icon: 'https://images.justwatch.com/icon/2/s100/netflix.png',
      movies: [{ rank: 2, title: 'Netflix Movie 2', kind: 'film', poster: 'https://images.justwatch.com/p/2.jpg', backdrop: '', desc: '' }, { rank: 1, title: 'Netflix Movie 1', kind: 'film', poster: 'http://insecure.example/p.jpg', backdrop: '', desc: '' }],
      shows: [{ rank: 1, title: 'Netflix Show', kind: 'show', poster: 'https://images.justwatch.com/p/3.jpg', backdrop: '', desc: '', rt: 90 }],
    },
    { id: 'empty', name: 'Empty', icon: '', movies: [], shows: [] },
  ],
  ...over,
});

test('popular.json is validated, secured, ordered and 48-hour stale', () => {
  const data = readPopular(sample(), { now });
  assert.deepEqual(data.providers.map((provider) => provider.id), ['netflix', 'hulu']);
  assert.deepEqual(popularList(data, 'netflix', 'movies').map((entry) => entry.title), ['Netflix Movie 1', 'Netflix Movie 2']);
  assert.equal(popularList(data, 'netflix', 'movies')[0].poster, '');
  assert.equal(popularList(data, 'netflix', 'shows')[0].title, 'Netflix Show');
  assert.deepEqual(popularList(data, 'hulu', 'shows'), []);
  assert.deepEqual(popularList(data, 'missing', 'movies'), []);
  assert.equal(data.country, 'us');
  assert.equal(readPopular(sample({ updated: now - POPULAR_STALE_MS - 1 }), { now }), null);
  assert.equal(readPopular({ updated: now, providers: [{ id: 'netflix', name: 'Netflix', movies: [], shows: [] }] }, { now }), null);
  assert.equal(readPopular(null, { now }), null);
  assert.equal(readPopular(sample({ updated: now / 1000 }), { now }).providers.length, 2);
});

test('the saved popular choice is made safe', () => {
  assert.deepEqual(popularChoice(null), { provider: 'netflix', kind: 'movies' });
  assert.deepEqual(popularChoice({ provider: 'max', kind: 'shows' }), { provider: 'max', kind: 'shows' });
  assert.deepEqual(popularChoice({ provider: 'nope', kind: 'films' }), { provider: 'netflix', kind: 'movies' });
});

test('popular.json is read once per cache window', async () => {
  clearPopularCache();
  let calls = 0;
  const fetchImpl = async (url) => {
    calls += 1;
    assert.equal(url, 'popular.json');
    return { ok: true, json: async () => sample() };
  };
  const first = await loadPopular({ fetchImpl, now });
  const second = await loadPopular({ fetchImpl, now: now + 9 * 60_000 });
  assert.equal(first.providers.length, 2);
  assert.deepEqual(second, first);
  assert.equal(calls, 1);
  const third = await loadPopular({ fetchImpl, now: now + 11 * 60_000 });
  assert.equal(third.providers.length, 2);
  assert.equal(calls, 2);
  clearPopularCache();
});
