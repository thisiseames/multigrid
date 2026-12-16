import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MUSIC_SEARCH_TTL, deezerArtistSearchUrl, matchScore, mbAlbumSearchUrl, normSearch, parseAlbumSearch, parseArtistSearch, rankMatches, searchLocal, youtubeSongs } from '../src/music-search.js';

test('normSearch ignores case, accents and punctuation', () => {
  assert.equal(normSearch('  Beyoncé!!  '), 'beyonce');
  assert.equal(normSearch('DRAKE · One Dance'), 'drake one dance');
  assert.equal(normSearch(''), '');
  assert.equal(normSearch(null), '');
  assert.equal(MUSIC_SEARCH_TTL, 10 * 60 * 1000);
});

test('matchScore ranks exact over prefix over a word start over partway in', () => {
  assert.equal(matchScore('Beyonce', 'beyonce'), 4);
  assert.equal(matchScore('Beyonce Knowles', 'bey'), 3);
  assert.equal(matchScore('The Weeknd', 'week'), 2);
  assert.equal(matchScore('Doja Cat', 'oja'), 1);
  assert.equal(matchScore('Doja Cat', 'zzz'), 0);
  assert.equal(matchScore('', 'a'), 0);
  assert.equal(matchScore('a', ''), 0);
});

test('rankMatches sorts by score then keeps the original order, capped by limit', () => {
  const items = [{ name: 'Doja Cat' }, { name: 'Cat Stevens' }, { name: 'Cat' }, { name: 'Bob Cat' }, { name: 'Other' }];
  assert.deepEqual(rankMatches(items, 'cat', (item) => item.name, 3).map((item) => item.name), ['Cat', 'Cat Stevens', 'Doja Cat']);
  assert.deepEqual(rankMatches(items, 'CAT', (item) => item.name, 10).map((item) => item.name), ['Cat', 'Cat Stevens', 'Doja Cat', 'Bob Cat']);
  assert.deepEqual(rankMatches([{ name: 'Bob Cat' }, { name: 'Doja Cat' }], 'cat', (item) => item.name).map((item) => item.name), ['Bob Cat', 'Doja Cat']);
  assert.deepEqual(rankMatches(null, 'cat'), []);
});

test('searchLocal matches artists by name and albums and songs by title or artist', () => {
  const library = {
    artists: [{ name: 'Karol G' }, { name: 'Drake' }, { name: 'SZA' }],
    albums: [
      { title: 'Test Album', artist: 'Karol G' },
      { title: 'Views', artist: 'Drake' },
      { title: 'Drake & Future', artist: 'Someone' },
    ],
    songs: [
      { title: 'Provenza', artist: 'Karol G' },
      { title: 'One Dance', artist: 'Drake' },
      { title: 'Dance Again', artist: 'Elsewhere' },
    ],
  };
  const byArtist = searchLocal(library, 'karol', { limit: 5 });
  assert.deepEqual(byArtist.artists.map((a) => a.name), ['Karol G']);
  assert.deepEqual(byArtist.albums.map((a) => a.title), ['Test Album']);
  assert.deepEqual(byArtist.songs.map((s) => s.title), ['Provenza']);
  const byWord = searchLocal(library, 'dance', { limit: 5 });
  assert.deepEqual(byWord.songs.map((s) => s.title), ['Dance Again', 'One Dance']);
  const drake = searchLocal(library, 'drake', { limit: 5 });
  assert.deepEqual(drake.artists.map((a) => a.name), ['Drake']);
  assert.deepEqual(drake.albums.map((a) => a.title), ['Views', 'Drake & Future']);
  assert.deepEqual(drake.songs.map((s) => s.title), ['One Dance']);
  assert.deepEqual(searchLocal({}, 'x'), { artists: [], albums: [], songs: [] });
  assert.equal(searchLocal(library, 'a', { limit: 1 }).songs.length, 1);
});

test('Deezer artist search URL and parser', () => {
  assert.equal(deezerArtistSearchUrl(' Karol G ', 8), 'https://r.jina.ai/https://api.deezer.com/search/artist?q=Karol%20G&limit=8');
  const parsed = parseArtistSearch({
    data: [
      { id: 1, name: 'Karol G', picture_big: 'https://pic/big.jpg', nb_fan: 1234567 },
      { id: 1, name: 'Karol G', picture_medium: 'https://pic/med.jpg', nb_fan: 5 },
      { id: 2, name: 'Karol', picture_medium: 'https://pic/2.jpg', nb_fan: 10 },
      { id: 3, name: '  ', nb_fan: 10 },
      { id: 4, name: 'No Picture', picture: 'https://pic/4.jpg' },
    ],
  });
  assert.deepEqual(parsed, [
    { id: 1, name: 'Karol G', picture: 'https://pic/big.jpg', fans: 1234567 },
    { id: 2, name: 'Karol', picture: 'https://pic/2.jpg', fans: 10 },
    { id: 4, name: 'No Picture', picture: 'https://pic/4.jpg', fans: 0 },
  ]);
  assert.equal(parseArtistSearch({ data: parsed }, 2).length, 2);
  assert.deepEqual(parseArtistSearch(null), []);
});

test('MusicBrainz album search URL and parser keep real studio releases', () => {
  assert.equal(mbAlbumSearchUrl('drake views', 24), 'https://musicbrainz.org/ws/2/release-group?query=drake%20views&fmt=json&limit=24');
  const answer = {
    'release-groups': [
      { id: 'rg1', title: 'Views', 'primary-type': 'Album', 'first-release-date': '2016-04-29', 'artist-credit': [{ name: 'Drake' }] },
      { id: 'rg1', title: 'Views', 'primary-type': 'Album', 'first-release-date': '2016-04-29', 'artist-credit': [{ name: 'Drake' }] },
      { id: 'rg2', title: 'Views', 'primary-type': 'Album', 'first-release-date': '2016-04-29', 'artist-credit': [{ name: 'Drake' }] },
      { id: 'rg3', title: 'Live in Paris', 'primary-type': 'Album', 'secondary-types': ['Live'], 'first-release-date': '2017-01-01', 'artist-credit': [{ name: 'Drake' }] },
      { id: 'rg4', title: 'Some Single', 'primary-type': 'Single', 'first-release-date': '2020', 'artist-credit': [{ name: 'Drake', joinphrase: ' & ' }, { name: 'Future' }] },
      { id: 'rg5', title: 'No Type', 'first-release-date': '2020-01-01', 'artist-credit': [{ name: 'Drake' }] },
      { id: 'rg6', title: 'No Artist', 'primary-type': 'Album', 'first-release-date': '2020-01-01' },
      { id: 'rg7', title: 'No Date EP', 'primary-type': 'EP', 'artist-credit': [{ name: 'Drake' }] },
    ],
  };
  const parsed = parseAlbumSearch(answer, 10);
  assert.deepEqual(parsed, [
    { id: 'rg1', title: 'Views', artist: 'Drake', kind: 'Album', date: '2016-04-29', yearOnly: false },
    { id: 'rg4', title: 'Some Single', artist: 'Drake & Future', kind: 'Single', date: '2020-01-01', yearOnly: true },
    { id: 'rg7', title: 'No Date EP', artist: 'Drake', kind: 'EP', date: '', yearOnly: false },
  ]);
  assert.equal(parseAlbumSearch(answer, 1).length, 1);
  assert.deepEqual(parseAlbumSearch({}), []);
});

test('youtubeSongs keeps playable videos once, with 11-character ids', () => {
  const songs = youtubeSongs([
    { id: 'abc12345678', title: 'Provenza', channel: 'Karol G', cover: 'c1', duration: '3:20' },
    { id: 'abc12345678', title: 'Provenza', channel: 'Karol G' },
    { id: 'short', title: 'Bad id', channel: 'X' },
    { id: 'def12345678', title: '  ', channel: 'X' },
    { id: 'ghi12345678', title: 'Tusa', channel: '' },
  ]);
  assert.deepEqual(songs, [
    { id: 'abc12345678', title: 'Provenza', channel: 'Karol G', cover: 'c1', duration: '3:20' },
    { id: 'ghi12345678', title: 'Tusa', channel: '', cover: '', duration: '' },
  ]);
  assert.equal(youtubeSongs([{ id: 'abc12345678', title: 'One' }, { id: 'def12345678', title: 'Two' }], 1).length, 1);
  assert.deepEqual(youtubeSongs(null), []);
});
