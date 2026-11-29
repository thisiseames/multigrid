import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sameTitle, singleSearchUrl, albumSearchUrl, artistSearchUrl, coverUrl, mergeNew, newFor, nextOffset, pickArtist, pickRelease, releaseLine, releasesOf, releasesUrl } from '../src/new-releases.js';

// Real MusicBrainz answers and a YouTube search (via r.jina.ai), saved Nov 28.
const fixture = (name) => JSON.parse(readFileSync(new URL(`./fixtures/nr-${name}.json`, import.meta.url)));
const now = Date.parse('2026-11-28T12:00:00Z');
const DRAKE_CARD = ['Thank Me Later', 'Take Care', 'Nothing Was the Same', "If You're Reading This It's Too Late", 'Views', 'Scorpion', 'Certified Lover Boy', 'Honestly, Nevermind', 'Her Loss', 'For All the Dogs', '$ome $exy $ongs 4 U'];

test('addresses', () => {
  assert.equal(artistSearchUrl('DRAKE'), 'https://musicbrainz.org/ws/2/artist?query=%22DRAKE%22&fmt=json&limit=5');
  assert.match(releasesUrl('abc', 100), /release-group\?artist=abc&type=album\|single\|ep&fmt=json&limit=100&offset=100$/);
  assert.equal(coverUrl('rg1'), 'https://coverartarchive.org/release-group/rg1/front-250');
  assert.match(albumSearchUrl({ artist: 'Drake', title: 'ICEMAN', kind: 'Album' }), /search_query=Drake%20ICEMAN%20album$/);
});

test('the right artist (not Nick Drake), and paging', () => {
  assert.equal(pickArtist(fixture('artist-drake'), 'DRAKE'), '9fff2f8a-21e6-47de-a2b8-7f449929d43f');
  assert.equal(pickArtist(fixture('artist-weeknd'), 'THE WEEKND'), 'c8b03190-306c-4120-bb0b-6f2ebfc06ea9');
  assert.equal(pickArtist(fixture('artist-drake'), 'Somebody Else'), '');
  assert.equal(nextOffset(fixture('rg-drake'), 0), 100, 'Drake has 259 releases: read the next page');
  assert.equal(nextOffset(fixture('rg-drake'), 200), 0, 'never more than 300');
});

test('own records only: no live, compilations, remixes or soundtracks', () => {
  const weeknd = releasesOf([fixture('rg-weeknd')]);
  assert.ok(!weeknd.some((release) => /Original Motion Picture Score/.test(release.title)));
  assert.equal(weeknd[0].title, 'Hong Kong');
  assert.ok(weeknd.every((release, i) => i === 0 || weeknd[i - 1].date >= release.date), 'newest first');
});

test('new releases and albums missing from the card', () => {
  const drake = newFor('Drake', releasesOf([fixture('rg-drake')]), DRAKE_CARD, now);
  const titles = drake.map((item) => item.title);
  for (const title of ['ICEMAN', 'HABIBTI', 'MAID OF HONOUR']) assert.ok(titles.includes(title), title);
  assert.ok(!titles.includes('Take Care'), 'already in the card');
  assert.ok(!titles.includes('$ome $exy $ongs 4 U'), '$ spelled S still matches the card');
  assert.ok(drake.every((item) => item.artist === 'Drake' && !item.inCard));
  assert.ok(!titles.includes('So Far Gone'), 'at most 3 older missing albums per artist (the newest)');
  const weeknd = newFor('The Weeknd', releasesOf([fixture('rg-weeknd')]), ['Hurry Up Tomorrow', 'Dawn FM', 'After Hours', 'Starboy', 'Beauty Behind the Madness', 'Kiss Land', 'House of Balloons', 'Thursday', 'Echoes of Silence', 'Trilogy', 'My Dear Melancholy,'], now);
  assert.equal(weeknd[0].title, 'Hong Kong');
  assert.equal(weeknd[0].kind, 'Single');
  assert.equal(weeknd[0].isNew, false, 'Oct 31 is more than 14 days ago');
  const merged = mergeNew([drake, weeknd], 3);
  assert.deepEqual(merged.map((item) => item.title), ['Hong Kong', ...merged.slice(1).map((item) => item.title)]);
  assert.equal(merged.length, 3);
});

test('a single sharing a new album’s name shows once, as the album', () => {
  const items = newFor('X', [{ id: 'a', title: 'Song', kind: 'Album', date: '2026-11-20' }, { id: 's', title: 'Song', kind: 'Single', date: '2026-11-01' }], [], now);
  assert.deepEqual(items.map((item) => item.kind), ['Album']);
  assert.equal(items[0].isNew, true);
});

test('playing it: the official album playlist from a search page, no guess', () => {
  const page = readFileSync(new URL('./fixtures/nr-ytsearch-iceman.md', import.meta.url), 'utf8');
  assert.equal(pickRelease(page, { title: 'ICEMAN', artist: 'Drake', kind: 'Album' }).list, 'OLAK5uy_kqSi8_5xftV9vMPCPCGn5WyKaoBKn8YEo');
  assert.equal(pickRelease(page, { title: 'HABIBTI', artist: 'Drake', kind: 'Album' }), null);
  assert.equal(pickRelease(page, { title: 'ICEMAN', artist: 'Somebody', kind: 'Album' }), null);
  const card = '[ICEMAN ICEMAN Album • Drake](https://www.youtube.com/playlist?list=OLAK5uy_abc)';
  assert.deepEqual(pickRelease(card, { title: 'ICEMAN', artist: 'Drake', kind: 'Album' }), { list: 'OLAK5uy_abc' });
  const single = '[The Weeknd - Hong Kong (Lyrics)](https://www.youtube.com/watch?v=AAAAAAAAAAA)\n[The Weeknd - Hong Kong (feat. Faye Wong) (Official Music Video)](https://www.youtube.com/watch?v=BBBBBBBBBBB)';
  assert.deepEqual(pickRelease(single, { title: 'Hong Kong', artist: 'The Weeknd', kind: 'Single' }), { video: 'BBBBBBBBBBB' });
});

test('release lines', () => {
  assert.equal(releaseLine({ kind: 'Album', date: '2026-05-15' }, new Date(now)), 'Album · May 15');
  assert.equal(releaseLine({ kind: 'EP', date: '2024-08-10' }, new Date(now)), 'EP · Aug 10, 2024');
});

test('nothing not out yet; title matching', () => {
  assert.deepEqual(newFor('X', [{ id: 'f', title: 'Later', kind: 'Album', date: '2027-02-01' }], [], now), []);
  assert.ok(sameTitle('$ome $exy $ongs 4 U', 'Some Sexy Songs 4 U'));
  assert.ok(!sameTitle('Views', 'Scorpion'));
});

// Owner, Nov 29: only Hong Kong played; other singles said "Not found to play". Real search pages saved Nov 29.
const page = (name) => readFileSync(new URL(`./fixtures/nr-ytsearch-${name}.md`, import.meta.url), 'utf8');
test('singles: French "Clip officiel", "123" = "1 2 3", and the official single playlist when there is no video', () => {
  assert.deepEqual(pickRelease(page('vegedream'), { title: 'Longue vie à nous', artist: 'Vegedream', kind: 'Single' }), { video: 'dTAvRT_4eQk' });
  assert.deepEqual(pickRelease(page('akon'), { title: '123 Back It Up', artist: 'Akon', kind: 'Single' }), { video: 'AAAFmen7T2U' });
  const doomsday = { title: 'Doomsday Generation (Slacker for the Ages)', artist: 'Fall Out Boy', kind: 'Single' };
  assert.equal(pickRelease(page('doomsday'), doomsday), null, 'only leaks, lyrics and covers: no guess');
  assert.deepEqual(pickRelease(page('doomsday-single'), doomsday), { list: 'OLAK5uy_n8i8Hqj5XAo7GVCT0mwowWQHN3C5HYNBg', video: 'Cj6fYm8obic' }, 'the playlist and its song, so it can be saved as a single');
  assert.equal(pickRelease(page('doomsday-single'), { title: 'DOOMSDAY', artist: 'Fall Out Boy', kind: 'Single' }), null, 'DOOMSDAY is not Doomsday Generation');
  assert.equal(pickRelease('[Fall Out Boy - DOOMSDAY GENERATION (Official Video)](https://www.youtube.com/watch?v=CCCCCCCCCCC)', { title: 'DOOMSDAY', artist: 'Fall Out Boy', kind: 'Single' }), null);
  assert.match(singleSearchUrl(doomsday), /search_query=Fall%20Out%20Boy%20Doomsday%20Generation%20\(Slacker%20for%20the%20Ages\)%20single$/);
});

test('artists filed under another name: Kanye West is "Ye", Yung Bleu is "BLEU"', () => {
  const ye = { artists: [{ id: 'ye', name: 'Ye', score: 100, aliases: [{ name: 'Kanye West' }, { name: 'Ye' }] }, { id: 'tribute', name: 'Kanye West Tribute Band', score: 80 }] };
  assert.equal(pickArtist(ye, 'KANYE WEST'), 'ye');
  const bleu = { artists: [{ id: 'bleu', name: 'BLEU', score: 100, aliases: [{ name: 'Yung Bleu' }] }] };
  assert.equal(pickArtist(bleu, 'YUNG BLEU'), 'bleu');
});
