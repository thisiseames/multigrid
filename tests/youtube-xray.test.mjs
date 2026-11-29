import test from 'node:test';
import assert from 'node:assert/strict';
import { channelHandle, highlightGame, oembedUrl, storiesFor, trailerName } from '../src/youtube-xray.js';

test('trailer titles → the film or show', () => {
  assert.deepEqual(trailerName('Dune: Part Two | Official Trailer'), { name: 'Dune: Part Two', season: 0 });
  assert.deepEqual(trailerName('Severance — Season 2 Official Trailer | Apple TV+'), { name: 'Severance', season: 2 });
  assert.deepEqual(trailerName('WICKED: FOR GOOD - Official Trailer 2 (Universal Pictures) HD'), { name: 'Wicked: For Good', season: 0 });
  assert.deepEqual(trailerName('The Odyssey | Official Teaser'), { name: 'The Odyssey', season: 0 });
  assert.deepEqual(trailerName('Project Hail Mary Official Trailer (2026)'), { name: 'Project Hail Mary', season: 0 });
  assert.deepEqual(trailerName('WAY OF THE WARRIOR KID Official Trailer (2026) Chris Pratt'), { name: 'Way Of The Warrior Kid', season: 0 });
  assert.deepEqual(trailerName('The Law of Beasts Season 2 Netflix Trailer | Crime Drama'), { name: 'The Law of Beasts', season: 2 });
  assert.deepEqual(trailerName('‘Nobody Wants This’ Season 3: Get a First Look at the Trailer'), { name: 'Nobody Wants This', season: 3 });
  assert.deepEqual(trailerName('Black Doves: Season 2 | Official Trailer | Netflix'), { name: 'Black Doves', season: 2 });
  assert.equal(trailerName('Dune Part Two Trailer Reaction'), null, 'not a trailer itself');
  assert.equal(trailerName('Magnitude 5 earthquake rattles Southern California'), null);
});

test('highlights, stories and the channel', () => {
  const games = { g1: { title: 'Man Utd 0–4 Brentford', videos: [{ id: '4Xqrnxs17zY' }, { id: 'q20Sfx_X3dw' }] } };
  assert.equal(highlightGame('q20Sfx_X3dw', games).key, 'g1');
  assert.equal(highlightGame('nope', games), null);
  const items = [{ id: 'a', time: 1, watch: { video: 'v1' } }, { id: 'b', time: 3, watch: { video: 'v1' } }, { id: 'c', time: 2, watch: { video: 'v2' } }];
  assert.deepEqual(storiesFor('v1', items).map((item) => item.id), ['b', 'a']);
  assert.equal(channelHandle({ author_url: 'https://www.youtube.com/@TheWeekndVEVO' }), '@TheWeekndVEVO');
  assert.match(oembedUrl('GT8ornYrDEs'), /oembed\?url=https%3A%2F%2Fwww\.youtube\.com%2Fwatch%3Fv%3DGT8ornYrDEs&format=json$/);
});
