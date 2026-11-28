import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { albumYear, creditsOf, isAlbumSummary, linksUrl, mbPage, playableOf, rankRecordings, recordingUrl, sampledByOf, samplesOf, searchUrl, workIdOf, workUrl, MB_GAP } from '../src/song-xray.js';

// Real MusicBrainz answers saved Nov 28 (search trimmed to the fields used).
const fixture = (name) => JSON.parse(readFileSync(new URL(`./fixtures/mbx-${name}.json`, import.meta.url)));

test('addresses', () => {
  assert.equal(searchUrl({ title: 'Stronger', artist: 'KANYE WEST' }), 'https://musicbrainz.org/ws/2/recording?query=recording%3A%22Stronger%22%20AND%20artist%3A%22KANYE%20WEST%22&fmt=json&limit=15');
  assert.doesNotMatch(searchUrl({ title: 'A "quoted" song', artist: 'X' }), /%22quoted%22/, 'quotes in a title cannot break the search');
  assert.match(recordingUrl('abc'), /recording\/abc\?inc=artist-credits\+recording-rels\+artist-rels\+work-rels\+url-rels\+releases&fmt=json$/);
  assert.match(workUrl('w1'), /work\/w1\?inc=artist-rels/);
  assert.match(linksUrl('r1'), /recording\/r1\?inc=artist-credits\+url-rels/);
  assert.equal(mbPage('r1'), 'https://musicbrainz.org/recording/r1');
  assert.ok(MB_GAP >= 1000, 'MusicBrainz allows about one request a second');
});

test('the right copy of a hit: on this album, closest length', () => {
  const ranked = rankRecordings(fixture('search-stronger'), { title: 'Stronger', album: 'Graduation', length: 312 });
  assert.equal(ranked[0].id, '8009d470-912b-42fa-8261-b88c488eb935');
  assert.ok(ranked.length > 3);
  // A live version is never first.
  const liveIds = ['42fd484d', '814d0618', 'd3236c66'];
  assert.ok(!liveIds.some((id) => ranked[0].id.startsWith(id)));
  assert.deepEqual(rankRecordings({ recordings: [] }, { title: 'x' }), []);
  assert.deepEqual(rankRecordings(null, { title: 'x' }), []);
});

test('credits grouped by role, in order, names once', () => {
  const credits = creditsOf(fixture('rec-stronger'), fixture('work-stronger'));
  assert.deepEqual(credits.map((group) => group.role).slice(0, 3), ['Producers', 'Writers', 'Mixing']);
  assert.deepEqual(credits[0].names, ['Mike Dean', 'Ye']);
  assert.ok(credits[1].names.includes('Thomas Bangalter'), 'writers come from the work (Daft Punk wrote the sample)');
  assert.ok(credits.find((group) => group.role === 'Programming').names.includes('Timbaland'));
  for (const group of credits) assert.equal(new Set(group.names).size, group.names.length);
  assert.deepEqual(creditsOf(null), []);
  assert.equal(workIdOf(fixture('rec-stronger')), '972c1bcc-b1dd-38e2-b881-37825c07d9ef');
});

test('featured artists from the song credit', () => {
  const rec = { 'artist-credit': [{ name: 'Kanye West', joinphrase: ' feat. ' }, { name: 'Adam Levine', joinphrase: '' }], relations: [] };
  assert.deepEqual(creditsOf(rec), [{ role: 'Featuring', names: ['Adam Levine'] }]);
});

test('samples, and what sampled it (your Music artists first)', () => {
  const samples = samplesOf(fixture('rec-stronger'));
  assert.deepEqual(samples.map((song) => [song.title, song.artist]), [['Harder, Better, Faster, Stronger', 'Daft Punk']]);
  const by = sampledByOf(fixture('rec-hbfs'), ['KANYE WEST', 'EMINEM']);
  assert.deepEqual(by.mine.map((song) => [song.title, song.artist]), [['Stronger', 'Kanye West']], 'listed twice in MusicBrainz, shown once');
  assert.equal(by.others, 16);
  assert.deepEqual(sampledByOf(fixture('rec-hbfs'), []).mine, []);
  assert.deepEqual(samplesOf(null), []);
});

test('a playable link, the album year, the album story check', () => {
  assert.equal(playableOf(fixture('rec-hbfs')), 'JhulBGMA7G4');
  assert.equal(playableOf({ relations: [{ url: { resource: 'https://open.spotify.com/track/x' } }] }), '');
  assert.equal(albumYear(fixture('rec-stronger'), 'Graduation'), 2007);
  assert.equal(albumYear({ releases: [] }, 'X'), 0);
  assert.ok(isAlbumSummary({ description: '2007 studio album by Kanye West' }));
  assert.ok(!isAlbumSummary({ description: 'American rapper' }));
});
