import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { deezerTopUrl, fansAlsoLike, fansText, forYou, forYouMix, isMine, parseSimilar, parseTop, pickDeezer, readJson, similarUrl } from '../src/fans-also-like.js';

// Real ListenBrainz and Deezer answers through r.jina.ai, saved Nov 29.
const saved = (name) => readJson(readFileSync(new URL(`./fixtures/fal-${name}.json`, import.meta.url), 'utf8'));
const mine = ['DRAKE', 'THE WEEKND', 'KANYE WEST', 'LIL WAYNE'];

test('addresses go through the reader', () => {
  assert.match(similarUrl('9fff2f8a-21e6-47de-a2b8-7f449929d43f'), /^https:\/\/r\.jina\.ai\/https:\/\/labs\.api\.listenbrainz\.org\/similar-artists\/json\?artist_mbids=9fff2f8a/);
  assert.equal(deezerTopUrl(525046), 'https://r.jina.ai/https://api.deezer.com/artist/525046/top?limit=5');
});

test('Drake: fans also like, without yours (Ye counts as Kanye West)', () => {
  const similar = parseSimilar(saved('lb-drake'));
  assert.equal(similar[0].name, 'Kendrick Lamar');
  assert.ok(isMine({ name: 'Ye', comment: 'formerly Kanye West' }, mine));
  assert.ok(isMine({ name: 'The Weeknd' }, mine));
  const six = fansAlsoLike(similar, mine);
  assert.equal(six.length, 6);
  assert.deepEqual(six.slice(0, 2).map((artist) => artist.name), ['Kendrick Lamar', 'Rihanna']);
  assert.ok(!six.some((artist) => /^(Ye|The Weeknd|Lil Wayne)$/.test(artist.name)));
});

test('For you: artists that several of yours point to come first', () => {
  const a = [{ name: 'Kendrick Lamar', mbid: 'k', score: 100 }, { name: 'Future', mbid: 'f', score: 90 }, { name: 'Drake', mbid: 'd', score: 80 }];
  const b = [{ name: 'Future', mbid: 'f', score: 50 }, { name: 'SZA', mbid: 's', score: 40 }];
  const list = forYou([{ artist: 'DRAKE', similar: a }, { artist: 'THE WEEKND', similar: b }], mine);
  assert.deepEqual(list.map((entry) => entry.name), ['Future', 'Kendrick Lamar', 'SZA']);
  assert.deepEqual(list[0].because, ['DRAKE', 'THE WEEKND']);
});

test('Deezer: the artist, fans and top songs', () => {
  const kendrick = pickDeezer(saved('dz-search-kendrick'), 'Kendrick Lamar');
  assert.equal(kendrick.id, 525046);
  assert.ok(kendrick.picture.startsWith('https://') && kendrick.fans > 1e6);
  assert.equal(pickDeezer(saved('dz-search-kendrick'), 'Somebody Else'), null);
  const top = parseTop(saved('dz-top-kendrick'));
  assert.equal(top.length, 5);
  assert.equal(top[0].title, 'Not Like Us');
  assert.equal(fansText(6214531), '6.2M fans');
  assert.equal(fansText(830000), '830K fans');
});

test('For you mix: leaders stay, the rest rotate by seed (a day or New picks), never yours', () => {
  // Four artists pointing at many of the same names, plus a long tail only one artist points to.
  const names = Array.from({ length: 30 }, (_, n) => `Candidate ${n}`);
  const row = (artist, list) => ({ artist, similar: list.map((name, n) => ({ name, mbid: `m-${name}`, score: 100 - n })) });
  const rows = [
    row('DRAKE', [names[0], names[1], names[2], names[3], 'The Weeknd', ...names.slice(4, 18)]),
    row('SZA', [names[0], names[1], names[2], names[3], ...names.slice(6, 22)]),
    row('LIL WAYNE', [names[0], names[1], names[2], names[3], ...names.slice(10, 26)]),
    row('NICKI MINAJ', [names[0], names[1], names[2], names[3], ...names.slice(14, 30)]),
  ];
  const a = forYouMix(rows, mine, { max: 16, seed: 1 });
  const b = forYouMix(rows, mine, { max: 16, seed: 1 });
  const c = forYouMix(rows, mine, { max: 16, seed: 2 });
  assert.deepEqual(a, b, 'the same seed gives the same picks');
  assert.equal(a.length, 16);
  assert.ok(!a.some((entry) => /the weeknd/i.test(entry.name)), 'your own artists never appear');
  assert.deepEqual(a.slice(0, 4).map((entry) => entry.name), names.slice(0, 4), 'the four closest names stay every time');
  assert.deepEqual(c.slice(0, 4).map((entry) => entry.name), names.slice(0, 4));
  assert.notDeepEqual(a.map((entry) => entry.name), c.map((entry) => entry.name), 'a new seed brings a different set');
  assert.ok(a.slice(4).every((entry) => entry.because.length >= 1 && entry.mbid.startsWith('m-Candidate')));
  const small = forYouMix(rows, mine, { max: 16, seed: 3, pool: 6, keep: 2 });
  assert.deepEqual(small.slice(0, 2).map((entry) => entry.name), names.slice(0, 2));
  assert.equal(small.length, 6, 'pool limits the wider choice to the top six');
  assert.deepEqual(forYouMix([], mine), []);
  assert.deepEqual(forYouMix(rows, mine, { max: 0 }), []);
});
