import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SLEEP_CHOICES, parseRelatedArtists, performanceQuery, pickPerformances, pickRelatedArtists, pickRelatedSongs, sleepClock, sleepExpired, sleepLabel, sleepNote, sleepRemaining } from '../src/music-extra.js';

test('sleep timer choices and clock text', () => {
  assert.deepEqual(SLEEP_CHOICES.map((choice) => choice.id), ['off', '5', '15', '30', '60', 'track']);
  assert.equal(sleepClock(0), '0:00');
  assert.equal(sleepClock(59_400), '0:59');
  assert.equal(sleepClock(14 * 60_000 + 32_000), '14:32');
  assert.equal(sleepClock(3_600_000 + 2 * 60_000 + 5_000), '1:02:05');
  assert.equal(sleepClock(-5), '0:00');
  assert.equal(sleepClock('abc'), '0:00');
});

test('sleep timer remaining, expiry, label and note', () => {
  const now = 1_000_000;
  const timer = { type: 'minutes', minutes: 15, until: now + 900_000 };
  assert.equal(sleepRemaining(timer, now), 900_000);
  assert.equal(sleepRemaining(timer, now + 100_000), 800_000);
  assert.equal(sleepRemaining(timer, now + 2_000_000), 0);
  assert.equal(sleepExpired(timer, now), false);
  assert.equal(sleepExpired(timer, now + 899_999), false);
  assert.equal(sleepExpired(timer, now + 900_000), true);
  assert.equal(sleepLabel(timer, now), '15:00 left');
  assert.equal(sleepLabel(timer, now + 60_000), '14:00 left');
  assert.equal(sleepNote(timer, now), 'Pauses in 15:00');
  assert.equal(sleepRemaining({ type: 'track' }, now), 0);
  assert.equal(sleepExpired({ type: 'track' }, now), false);
  assert.equal(sleepLabel({ type: 'track' }, now), 'End of track');
  assert.equal(sleepNote({ type: 'track' }, now), 'Pauses when this track ends.');
  assert.equal(sleepLabel(null, now), '');
  assert.equal(sleepNote(null, now), 'Off');
  assert.equal(sleepExpired(null, now), false);
});

test('related artists are read once and filtered against your library and the artist playing', () => {
  const related = parseRelatedArtists({ data: [
    { id: 1, name: 'Feid', picture_big: 'https://p/1.jpg' },
    { id: 1, name: 'Feid', picture_medium: 'https://p/dup.jpg' },
    { id: 2, name: 'Shakira', picture_medium: 'https://p/2.jpg' },
    { id: 3, name: '' },
    { name: 'No id' },
  ] });
  assert.deepEqual(related, [
    { id: 1, name: 'Feid', picture: 'https://p/1.jpg' },
    { id: 2, name: 'Shakira', picture: 'https://p/2.jpg' },
  ]);
  assert.equal(parseRelatedArtists([{ id: 9, name: 'Array Form' }]).length, 1);
  assert.deepEqual(parseRelatedArtists(null), []);
  assert.deepEqual(pickRelatedArtists(related, ['KAROL G', 'feid'], 4).map((a) => a.name), ['Shakira']);
  assert.deepEqual(pickRelatedArtists(related, [], 1).map((a) => a.name), ['Feid']);
  assert.deepEqual(pickRelatedArtists(null, []), []);
});

test('related songs go round-robin across artists, own songs only, first songs before seconds', () => {
  const groups = [
    { artist: { name: 'Feid' }, songs: [
      { title: 'Feliz Cumpleaños', artist: 'Feid', album: 'FELIZ', cover: 'c1' },
      { title: 'Feature Song', artist: 'Someone Else' },
      { title: 'Normal', artist: 'Feid', cover: 'c2' },
      { title: 'Third', artist: 'Feid' },
    ] },
    { artist: { name: 'Shakira' }, songs: [
      { title: 'Session #53', artist: 'Shakira & Bizarrap', cover: 'c3' },
      { title: 'Waka Waka', artist: 'Shakira' },
    ] },
    { name: 'No Songs', songs: [] },
    { artist: { name: 'Bad' }, songs: [{ title: '' }] },
  ];
  const songs = pickRelatedSongs(groups, { limit: 6, perArtist: 2 });
  assert.deepEqual(songs.map((song) => song.title), ['Feliz Cumpleaños', 'Session #53', 'Normal', 'Waka Waka'], 'first songs first, then the second songs; never third; no features');
  assert.equal(pickRelatedSongs(groups, { limit: 2, perArtist: 2 }).map((s) => s.title).join('|'), 'Feliz Cumpleaños|Session #53');
  assert.equal(pickRelatedSongs(groups, { limit: 6, perArtist: 1 }).length, 2);
  assert.deepEqual(pickRelatedSongs(null), []);
  // Duplicate songs across groups only appear once.
  const dup = pickRelatedSongs([
    { name: 'A', songs: [{ title: 'Same', artist: 'A' }] },
    { name: 'B', songs: [{ title: 'Same', artist: 'B' }] },
  ]);
  assert.equal(dup.length, 2, 'same title by different artist is a different song');
});

test('other performances: live, acoustic, covers and sessions; no official videos, lyrics, reactions or interviews', () => {
  assert.equal(performanceQuery('Karol G'), 'Karol G live performance');
  const videos = [
    { id: 'perfLive001', title: 'Karol G - PROVENZA (Live at Coachella)', channel: 'Karol G', cover: 'c1', duration: '4:10' },
    { id: 'perfAcou001', title: 'Karol G - TUSA (Acoustic)', channel: 'Karol G' },
    { id: 'official001', title: 'Karol G - BICHOTA (Official Video)', channel: 'Karol G' },
    { id: 'lyric000001', title: 'Karol G - BICHOTA (Lyrics)', channel: 'Lyrics Zone' },
    { id: 'react000001', title: 'Karol G - PROVENZA LIVE REACTION', channel: 'Some Reactor' },
    { id: 'interv00001', title: 'Karol G Live Interview 2024', channel: 'Radio Show', cover: 'c2' },
    { id: 'otherArt001', title: 'Drake - Live in Toronto', channel: 'Drake' },
    { id: 'sameTitle01', title: 'Karol G - PROVENZA (Live at Coachella)', channel: 'Karol G' },
    { id: 'shortId', title: 'Karol G live performance', channel: 'Karol G' },
    { id: 'session0001', title: 'Karol G: Tiny Desk Concert', channel: 'NPR Music', cover: 'c3' },
    { id: 'cover000001', title: 'Karol G - Ojos Asi (Cover)', channel: 'Karol G' },
  ];
  const picked = pickPerformances(videos, 'Karol G', { exclude: ['official001'], limit: 5 });
  assert.deepEqual(picked.map((video) => video.id), ['perfLive001', 'perfAcou001', 'session0001', 'cover000001']);
  assert.equal(picked[0].cover, 'c1');
  assert.equal(picked[1].cover, 'https://i.ytimg.com/vi/perfAcou001/mqdefault.jpg');
  assert.equal(pickPerformances(videos, 'Karol G', { limit: 1 }).length, 1);
  assert.deepEqual(pickPerformances(videos, '', {}), []);
  assert.deepEqual(pickPerformances(null, 'Karol G'), []);
});
