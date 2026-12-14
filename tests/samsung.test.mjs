import test from 'node:test';
import assert from 'node:assert/strict';
import { parseSamsungPlaylist, samsungCategory } from '../src/samsung.js';

const LIST = `#EXTM3U
#EXTINF:-1 channel-id="CABB26000082J" tvg-id="CABB26000082J" tvg-chno="1600" tvg-name="21 Jump Street" tvg-logo="https://example.com/21.png" group-title="Entertainment",21 Jump Street
https://jmp2.uk/stvp-CABB26000082J
#EXTINF:-1 channel-id="CA1400004AE" tvg-id="CA1400004AE" tvg-name="CTV News" tvg-logo="https://example.com/ctv.png" group-title="News & Opinion",CTV News
https://jmp2.uk/stvp-CA1400004AE
#EXTINF:-1 channel-id="CABB26000082J" tvg-id="CABB26000082J" tvg-name="21 Jump Street" group-title="Entertainment",21 Jump Street
https://jmp2.uk/stvp-CABB26000082J
#EXTINF:-1 channel-id="OTHER" tvg-name="Not Samsung" group-title="News",Not Samsung
https://example.com/other.m3u8
`;

test('Samsung: keeps its channels, IDs, logos and groups once', () => {
  const list = parseSamsungPlaylist(LIST);
  assert.deepEqual(list.map((item) => item.name), ['21 Jump Street', 'CTV News']);
  const ctv = list.find((item) => item.name === 'CTV News');
  assert.equal(ctv.channelId, 'CA1400004AE');
  assert.equal(ctv.tvgId, 'CA1400004AE');
  assert.equal(ctv.logo, 'https://example.com/ctv.png');
  assert.equal(ctv.group, 'News & Opinion');
  assert.equal(ctv.category, 'News');
  assert.equal(ctv.provider, 'samsung');
  assert.equal(ctv.url, 'https://jmp2.uk/stvp-CA1400004AE');
});

test('Samsung: group names map to the guide categories', () => {
  assert.equal(samsungCategory('News & Opinion'), 'News');
  assert.equal(samsungCategory('Sports & Outdoors'), 'Sports');
  assert.equal(samsungCategory('Motor Sports'), 'Sports');
  assert.equal(samsungCategory('Movies'), 'Movies');
  assert.equal(samsungCategory('Kids'), 'Kids');
  assert.equal(samsungCategory('Nature, History & Science'), 'Documentary');
  assert.equal(samsungCategory('Music'), 'Music');
  assert.equal(samsungCategory('Comedy'), 'Entertainment');
  assert.equal(samsungCategory('Home & Food'), 'Entertainment');
  assert.equal(samsungCategory('Ambiance'), 'General');
});

test('Samsung: an empty playlist is empty', () => {
  assert.deepEqual(parseSamsungPlaylist(''), []);
});
