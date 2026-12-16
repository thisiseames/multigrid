import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GENRES, MUSIC_GENRE_TTL, MUSIC_GENRES_TTL, genreListUrl, genreTracksUrl, parseGenres, parseGenreTracks } from '../src/music-explore.js';

test('the chosen genres are 16, unique ids, with the addresses', () => {
  assert.equal(GENRES.length, 16);
  assert.equal(new Set(GENRES.map((genre) => genre.id)).size, 16);
  assert.equal(GENRES[0].name, 'Pop');
  assert.equal(genreListUrl(), 'https://r.jina.ai/https://api.deezer.com/genre');
  assert.equal(genreTracksUrl(132), 'https://r.jina.ai/https://api.deezer.com/chart/132/tracks?limit=30');
  assert.equal(genreTracksUrl(116, 10), 'https://r.jina.ai/https://api.deezer.com/chart/116/tracks?limit=10');
  assert.equal(MUSIC_GENRES_TTL, 7 * 24 * 3600 * 1000);
  assert.equal(MUSIC_GENRE_TTL, 6 * 3600 * 1000);
});

test('parseGenres keeps the chosen order and takes names and pictures when the answer has them', () => {
  const answer = {
    data: [
      { id: 999, name: 'Comedy', picture_big: 'https://pic/comedy.jpg' },
      { id: 116, name: 'Rap / Hip-Hop', picture_big: 'https://pic/rap-big.jpg', picture_medium: 'https://pic/rap-med.jpg' },
      { id: 132, name: 'Pop', picture_medium: 'https://pic/pop-med.jpg' },
      { id: 153, name: '  Blues  ', picture_big: '' },
    ],
  };
  const genres = parseGenres(answer);
  assert.equal(genres.length, 16);
  assert.deepEqual(genres.map((genre) => genre.id), GENRES.map((genre) => genre.id));
  assert.deepEqual(genres[0], { id: 132, name: 'Pop', picture: 'https://pic/pop-med.jpg' });
  assert.deepEqual(genres[1], { id: 116, name: 'Rap / Hip-Hop', picture: 'https://pic/rap-big.jpg' });
  assert.deepEqual(genres.at(-1), { id: 153, name: 'Blues', picture: '' });
  assert.equal(genres[2].name, 'Rock');
  assert.equal(genres[2].picture, '');
});

test('parseGenres still gives the 16 fallback genres when the answer is empty or missing', () => {
  for (const answer of [null, {}, { data: null }, { data: [] }]) {
    const genres = parseGenres(answer);
    assert.equal(genres.length, 16);
    assert.ok(genres.every((genre) => genre.name && genre.picture === ''));
  }
});

test('parseGenreTracks reads chart songs once, in order, and treats a bad answer as a failed read', () => {
  assert.equal(parseGenreTracks(null), null);
  assert.equal(parseGenreTracks({}), null);
  assert.deepEqual(parseGenreTracks({ data: [] }), []);
  const answer = {
    data: [
      { title_short: 'Provenza', artist: { name: 'Karol G' }, album: { title: 'Un Verano Sin Ti', cover_big: 'https://c/1.jpg' }, duration: 205 },
      { title: 'Provenza', artist: { name: 'Karol G' }, album: { title: 'Other' }, duration: 205 },
      { title_short: 'One Dance', artist: { name: 'Drake' }, album: { title: 'Views', cover_medium: 'https://c/2.jpg' }, duration: 173 },
      { title: 'No Artist', artist: {} },
      { title: '', artist: { name: 'Nobody' } },
      { title_short: 'No Album', artist: { name: 'SZA' }, duration: 0 },
    ],
  };
  assert.deepEqual(parseGenreTracks(answer), [
    { title: 'Provenza', artist: 'Karol G', album: 'Un Verano Sin Ti', cover: 'https://c/1.jpg', seconds: 205 },
    { title: 'One Dance', artist: 'Drake', album: 'Views', cover: 'https://c/2.jpg', seconds: 173 },
    { title: 'No Album', artist: 'SZA', album: '', cover: '', seconds: 0 },
  ]);
  assert.equal(parseGenreTracks(answer, 1).length, 1);
});
