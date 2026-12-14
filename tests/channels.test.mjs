import test from 'node:test';
import assert from 'node:assert/strict';
import { parseChannelList, parseLocalNowPlaylist, parseXumoPlaylist } from '../src/channels.js';

const LIST = `#EXTM3U
#EXTINF:-1 tvg-id="SkyNews.uk" tvg-name="Sky News" tvg-logo="https://example.com/sky.png" group-title="News",Sky News
https://example.com/sky.m3u8
#EXTINF:-1 tvg-id="NoLogo.us" group-title="News",No Logo Channel (720p)
https://example.com/nologo.m3u8
#EXTINF:-1 tvg-id="Http.us" tvg-name="Insecure" group-title="News",Insecure
http://example.com/insecure.m3u8
#EXTINF:-1 tvg-id="Locked.us" tvg-name="Locked" group-title="News",Locked
#EXTVLCOPT:http-referrer=https://example.com/
https://example.com/locked.m3u8
#EXTINF:-1 tvg-id="Pluto.us" tvg-name="Pluto One" group-title="Movies",Pluto One
https://jmp2.uk/plu-123.m3u8
#EXTINF:-1 tvg-id="Dup.us" tvg-name="Sky News" tvg-logo="https://example.com/sky.png" group-title="News",Sky News
https://example.com/sky.m3u8
`;

test('channels: keeps playable https feeds with their names and logos', () => {
  const list = parseChannelList(LIST);
  assert.deepEqual(list.map((item) => item.name), ['No Logo Channel (720p)', 'Sky News']);
  assert.equal(list.find((item) => item.name === 'Sky News').logo, 'https://example.com/sky.png');
  assert.equal(list.find((item) => item.name === 'No Logo Channel (720p)').group, 'News');
});

test('channels: drops insecure, header-locked, Pluto and duplicate feeds', () => {
  const names = parseChannelList(LIST).map((item) => item.name);
  assert.ok(!names.includes('Insecure'));
  assert.ok(!names.includes('Locked'));
  assert.ok(!names.includes('Pluto One'));
  assert.equal(names.filter((name) => name === 'Sky News').length, 1);
});

test('channels: an empty list is empty', () => {
  assert.deepEqual(parseChannelList(''), []);
});

import { channelTitle } from '../src/channels.js';

test('channels: a favourite title drops quality and notes, and is uppercase', () => {
  assert.equal(channelTitle('CNN International North America (1080p) [Geo-blocked]'), 'CNN INTERNATIONAL NORTH AMERICA');
  assert.equal(channelTitle('Sky Sports  Action (720p)'), 'SKY SPORTS ACTION');
});

import { CHANNEL_EXTRAS, channelMatches, eventLabelFor, extraFeedFor, withChannelExtras } from '../src/channels.js';

test('channels: hand-kept https feeds join their directory kind once', () => {
  const extra = CHANNEL_EXTRAS[0];
  const list = withChannelExtras(extra.category, []);
  assert.equal(list.length, 1);
  assert.equal(list[0].url, extra.url);
  assert.ok(!('category' in list[0]));
  assert.deepEqual(withChannelExtras(extra.category, list), list);
  assert.deepEqual(withChannelExtras('news', list), list);
});

test('channels: a channel name matches the same channel with quality or feed words', () => {
  assert.ok(channelMatches('USA Network (720p)', 'USA NETWORK'));
  assert.ok(channelMatches('Fox News Channel (1080p)', 'FOX NEWS'));
  assert.ok(channelMatches('NBC News Now', 'NBC NEWS NOW'));
  assert.ok(!channelMatches('USA Network', 'USA Today'));
  assert.ok(!channelMatches('Fox News', 'Sky News'));
});

test('channels: a favourite can find its hand-kept direct feed', () => {
  assert.equal(extraFeedFor('USA NETWORK')?.url, CHANNEL_EXTRAS[0].url);
  assert.equal(extraFeedFor('USA')?.url, CHANNEL_EXTRAS[0].url);
  assert.equal(extraFeedFor('USA Today'), null);
  assert.equal(extraFeedFor('Sky News'), null);
});

test('channels: an event URL becomes a searchable label', () => {
  assert.equal(
    eventLabelFor('<iframe src="https://taifood-blog.asia/embed/nba/2026-11-20/tor-det"></iframe>'),
    'NBA · Nov 20 · Raptors at Pistons',
  );
  assert.equal(
    eventLabelFor('https://example.com/embed/nhl/2026-12-01/tor-mtl'),
    'NHL · Dec 1 · TOR at MTL',
  );
  assert.equal(eventLabelFor('https://example.com/live/foo'), '');
});

import { fastCategoryFromGroup, fastCategoryFromName, parsePlexPlaylist, parseRokuPlaylist } from '../src/channels.js';

test('FAST: Plex channels keep their IDs and infer a category', () => {
  const list = parsePlexPlaylist(`#EXTM3U
#EXTINF:-1 channel-id="plex-1" tvg-id="plex-1" tvg-name="CBC News" tvg-logo="https://example.com/cbc.png" group-title="Canada",CBC News
https://epg.provider.plex.tv/library/parts/plex-1/?X-Plex-Token=abc
#EXTINF:-1 channel-id="plex-2" tvg-id="plex-2" tvg-name="NFL Channel" group-title="Canada",NFL Channel
https://epg.provider.plex.tv/library/parts/plex-2/?X-Plex-Token=abc
#EXTINF:-1 tvg-name="Not Plex" group-title="Canada",Not Plex
https://example.com/not-plex.m3u8
`);
  assert.deepEqual(list.map((item) => item.name), ['CBC News', 'NFL Channel']);
  assert.equal(list[0].channelId, 'plex-1');
  assert.equal(list[0].category, 'News');
  assert.equal(list[1].category, 'Sports');
  assert.equal(list[0].provider, 'plex');
});

test('FAST: Roku channels keep their IDs and group categories', () => {
  const list = parseRokuPlaylist(`#EXTM3U
#EXTINF:-1 channel-id="roku-1" tvg-id="roku-1" tvg-name="Unbeaten Sports" group-title="Sports",Unbeaten Sports
https://jmp2.uk/rok-roku-1.m3u8
#EXTINF:-1 channel-id="roku-2" tvg-id="roku-2" tvg-name="Curiosity Explora" group-title="Documentary",Curiosity Explora
https://jmp2.uk/rok-roku-2.m3u8
#EXTINF:-1 tvg-name="Not Roku" group-title="News",Not Roku
https://example.com/not-roku.m3u8
`);
  assert.deepEqual(list.map((item) => item.name), ['Curiosity Explora', 'Unbeaten Sports']);
  assert.equal(list.find((item) => item.name === 'Unbeaten Sports').category, 'Sports');
  assert.equal(list.find((item) => item.name === 'Curiosity Explora').category, 'Documentary');
  assert.equal(list[0].provider, 'roku');
});

test('Xumo: keeps its channel id, logo and direct stream once', () => {
  const list = parseXumoPlaylist(`#EXTM3U url-tvg="https://example.com/xumo.xml.gz"
#EXTINF:-1 tvg-id="99991247" tvg-name="NBC News NOW" tvg-logo="https://image.xumo.com/x.png" group-title="News",NBC News NOW
https://d4whmvwm0rdvi.cloudfront.net/10007/99991247/hls/master.m3u8?ads.xumo_channelId=99991247
#EXTINF:-1 tvg-id="99991247" tvg-name="NBC News NOW duplicate" group-title="News",NBC News NOW duplicate
https://example.com/duplicate.m3u8
`);
  assert.equal(list.length, 1);
  assert.equal(list[0].channelId, '99991247');
  assert.equal(list[0].provider, 'xumo');
  assert.equal(list[0].country, 'US');
  assert.equal(list[0].category, 'News');
  assert.match(list[0].url, /cloudfront/);
});

test('Local Now: cleans the group and treats city channels as news', () => {
  const list = parseLocalNowPlaylist(`#EXTM3U\r\n#EXTINF:-1 tvg-id="LN_1" tvg-name="Local Now NYC" tvg-logo="https://x/1.png" group-title="🇺🇸 LᴏᴄᴀʟNᴏᴡ: More Cities",Local Now NYC\r\nhttps://s5host4.localnow.api.cms.amdvids.com/v1/master/x/playlist.m3u8?a=1\r\n#EXTINF:-1 tvg-id="LN_2" tvg-logo="https://x/2.png" group-title="🇺🇸 LᴏᴄᴀʟNᴏᴡ: Sports",Stadium\r\nhttps://s5host4.localnow.api.cms.amdvids.com/v1/master/y/playlist.m3u8\r\n`);
  assert.equal(list.length, 2);
  const nyc = list.find((item) => item.name === 'Local Now NYC');
  assert.equal(nyc.channelId, 'LN_1');
  assert.equal(nyc.tvgId, 'LN_1');
  assert.equal(nyc.group, 'More Cities');
  assert.equal(nyc.category, 'News');
  assert.equal(nyc.provider, 'localnow');
  assert.equal(nyc.country, 'US');
  assert.match(nyc.url, /playlist\.m3u8/);
  const sports = list.find((item) => item.name === 'Stadium');
  assert.equal(sports.group, 'Sports');
  assert.equal(sports.category, 'Sports');
  assert.equal(sports.tvgId, 'LN_2');
});

test('FAST: group and name categories cover the common kinds', () => {
  assert.equal(fastCategoryFromGroup('News'), 'News');
  assert.equal(fastCategoryFromGroup('Sports'), 'Sports');
  assert.equal(fastCategoryFromGroup('TV & Entertainment'), 'Entertainment');
  assert.equal(fastCategoryFromGroup('Animals'), 'Documentary');
  assert.equal(fastCategoryFromName('CTV News'), 'News');
  assert.equal(fastCategoryFromName('NFL Channel'), 'Sports');
  assert.equal(fastCategoryFromName('Kids Cartoons'), 'Kids');
  assert.equal(fastCategoryFromName('21 Jump Street'), 'General');
});
