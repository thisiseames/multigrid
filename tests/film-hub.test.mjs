import test from 'node:test';
import assert from 'node:assert/strict';

const store = new Map();
globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
const hub = await import('../src/film-hub.js');

const entries = [
  { key: 'film:3', kind: 'film', title: 'Dune: Part Three', release: '2026-12-18' },
  { key: 'film:1', kind: 'film', title: 'Dune', release: '2021-10-22' },
  { key: 'show:9', kind: 'show', title: 'Dune: Prophecy', release: '2024-11-17' },
  { key: 'film:2', kind: 'film', title: 'Dune: Part Two', release: '2024-03-01' },
];
const others = entries.map((entry) => entry.title);

test('watch state: new, partway, watched at 90% or when marked', () => {
  assert.equal(hub.filmWatchState({}).state, 'new');
  assert.deepEqual(hub.filmWatchState({ place: { at: 2520, length: 6480 } }), { state: 'partway', at: 2520, length: 6480 });
  assert.equal(hub.filmWatchState({ place: { at: 6000, length: 6480 } }).state, 'watched');
  assert.equal(hub.filmWatchState({ played: true }).state, 'watched');
  assert.equal(hub.filmWatchState({ marked: true, place: { at: 10, length: 100 } }).state, 'watched');
  assert.equal(hub.partwayText(2520, 6480), '42 min in · 1 h 6 min left');
});

test('previous and next film skip shows and go by release', () => {
  assert.equal(hub.previousFilm(entries, 'film:2').title, 'Dune');
  assert.equal(hub.previousFilm(entries, 'film:1'), null);
  assert.equal(hub.nextFilm(entries, 'film:2').title, 'Dune: Part Three');
  assert.equal(hub.nextFilm(entries, 'film:3'), null);
});

test('recap of the previous film: its name, a recap word, not a later film or a trailer', () => {
  const results = [
    { id: 'a', title: 'DUNE RECAP - Everything You Need to Know Before Dune Part 2!', duration: '9:10' },
    { id: 'b', title: 'Dune Official Trailer recap', duration: '2:00' },
    { id: 'c', title: 'Dune: Part 1 RECAP', duration: '5:48' },
  ];
  assert.equal(hub.pickRecap(results, { title: 'Dune' }, others).id, 'c');
  assert.equal(hub.pickRecap(results, null, others), null);
});

test('ending explained: this film only (Part 2 = Part Two), one per channel, no reviews', () => {
  const results = [
    { id: '1', title: 'Dune: Part 2 Ending Explained', channel: 'IGN', duration: '12:00' },
    { id: '2', title: 'Dune Part Two Review', channel: 'X', duration: '12:00' },
    { id: '7', title: 'Dune Part Two (2024) Full Movie in English | Full Story and Ending Explained', channel: 'Q', duration: '40:00' },
    { id: '3', title: 'Dune Part Two Breakdown and Easter Eggs', channel: 'IGN', duration: '20:00' },
    { id: '4', title: 'Dune Part Three ending explained', channel: 'Y', duration: '9:00' },
    { id: '5', title: "The Deeper Meaning In Dune Part Two's Ending", channel: 'Heavy Spoilers', duration: '15:00' },
  ];
  assert.deepEqual(hub.pickEndings(results, { name: 'Dune: Part Two' }, others).map((video) => video.id), ['1', '5']);
  assert.deepEqual(hub.pickEndings([{ id: '6', title: 'Dune Part Two ending explained', channel: 'Z' }], { name: 'Dune' }, others), []);
});

test('film podcasts: named, after release, no previews, the same episode once', () => {
  const ep = (title, source, date) => ({ title, source, audio: 'https://a/x.mp3', time: Date.parse(date) });
  const picks = hub.pickFilmPodcasts([
    ep('Dune Part 2 (2024) - Movie Review', 'Deep Dives', '2024-03-07'),
    ep('Dune Part 2 (2024) - Movie Review', 'Last Podcast', '2024-03-07'),
    ep('Dune: Part Two [PATREON PREVIEW]', 'We Hate Movies', '2024-03-10'),
    ep('Dune: Part Two predictions', 'Early', '2023-06-01'),
    ep('Dune: Part Two (2024)', '70mm', '2024-03-04'),
  ], { name: 'Dune: Part Two', year: 2024 }, { release: '2024-03-01', others });
  assert.deepEqual(picks.map((pick) => pick.source), ['Deep Dives', '70mm']);
});

test('durations, set-up text and the watched mark', () => {
  assert.equal(hub.durationSeconds('1:02:03'), 3723);
  assert.equal(hub.durationSeconds('5:48'), 348);
  assert.equal(hub.durationSeconds(''), 0);
  assert.equal(hub.setupText('One. Two two. Three three three.', 16), 'One. Two two.');
  assert.equal(hub.isMarkedWatched('film:2'), false);
  hub.markWatched('film:2');
  assert.equal(hub.isMarkedWatched('film:2'), true);
  hub.markWatched('film:2', false);
  assert.equal(hub.isMarkedWatched('film:2'), false);
});

test('Wikidata durations in seconds read as minutes', async () => {
  const { filmMinutes } = await import('../src/films.js');
  assert.equal(filmMinutes(10809), 180);
  assert.equal(filmMinutes(121), 121);
  assert.equal(filmMinutes(''), 0);
});
