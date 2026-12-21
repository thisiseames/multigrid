import test from 'node:test';
import assert from 'node:assert/strict';
import { DESK_UPLOAD_PER_CHANNEL, DESK_UPLOAD_TOTAL, YOUTUBE_SEARCH_KEEP_MS, deskUploads, favoriteChannelRef, loadYouTubeChannel, loadYouTubePlaylist, readYouTubeChannel, readYouTubeFeed, readYouTubeMusicPlaylist, readYouTubePlaylist, readYouTubePlaylists, readYouTubeShorts, readYouTubeVideos, searchYouTube, youtubeSearchUrl } from '../src/youtube-channel.js';
import { ageDays } from '../src/music-videos.js';

const CHANNEL = `UC${'a'.repeat(22)}`;
const page = (data) => `<!doctype html><html><body><script>var ytInitialData = ${JSON.stringify(data)};</script></body></html>`;

const header = {
  metadata: {
    channelMetadataRenderer: {
      externalId: CHANNEL,
      title: 'Test Channel',
      description: 'A test channel',
      vanityChannelUrl: 'http://www.youtube.com/@testchannel',
      avatar: { thumbnails: [{ url: 'https://example.test/avatar-meta.jpg', width: 900, height: 900 }] },
    },
  },
  header: {
    pageHeaderRenderer: {
      content: {
        pageHeaderViewModel: {
          title: { dynamicTextViewModel: {
            text: { content: 'Test Channel' },
            rendererContext: { accessibilityContext: { label: 'Test Channel, Verified' } },
          } },
          image: { decoratedAvatarViewModel: { avatar: { avatarViewModel: {
            image: { sources: [{ url: 'https://example.test/avatar.jpg', width: 160, height: 160 }] },
          } } } },
          metadata: { contentMetadataViewModel: { metadataRows: [
            { metadataParts: [{ text: { content: '@testchannel' } }] },
            { metadataParts: [{ text: { content: '1.2M subscribers' } }, { text: { content: '100 videos' } }] },
          ] } },
          description: { descriptionPreviewViewModel: { description: { content: 'A test channel' } } },
          banner: { imageBannerViewModel: { image: { sources: [{ url: 'https://example.test/banner.jpg', width: 2120, height: 351 }] } } },
        },
      },
    },
  },
};

const videoLockup = (id, title, live = false) => ({
  richItemRenderer: { content: { lockupViewModel: {
    contentId: id,
    contentType: 'LOCKUP_CONTENT_TYPE_VIDEO',
    contentImage: { thumbnailViewModel: {
      image: { sources: [{ url: `https://example.test/${id}.jpg`, width: 720, height: 404 }] },
      overlays: [{ thumbnailBottomOverlayViewModel: { badges: [
        { thumbnailBadgeViewModel: { text: live ? 'LIVE' : '12:34' } },
      ] } }],
    } },
    metadata: { lockupMetadataViewModel: {
      title: { content: title },
      metadata: { contentMetadataViewModel: { metadataRows: [{ metadataParts: [
        { text: { content: '1.2M' }, accessibilityLabel: '1.2 million views' },
        { text: { content: '2d ago' } },
      ] }] } },
    } },
  } } },
});

const videosPage = page({
  ...header,
  contents: { twoColumnBrowseResultsRenderer: { tabs: [
    { tabRenderer: { title: 'Videos', selected: true, content: { richGridRenderer: { contents: [
      videoLockup('vid1AAAAAAA', 'First video'),
      videoLockup('vid2BBBBBBB', 'Live video', true),
    ] } } } },
    { tabRenderer: { title: 'Shorts' } },
    { tabRenderer: { title: 'Playlists' } },
  ] } },
});

const shortsPage = page({
  ...header,
  contents: { twoColumnBrowseResultsRenderer: { tabs: [
    { tabRenderer: { title: 'Videos' } },
    { tabRenderer: { title: 'Shorts', selected: true, content: { richGridRenderer: { contents: [
      { richItemRenderer: { content: { shortsLockupViewModel: {
        entityId: 'shorts-shelf-item-short1AAA',
        accessibilityText: 'A short, 24 thousand views - play Short',
        overlayMetadata: { primaryText: { content: 'A short' }, secondaryText: { content: '24K views' } },
        thumbnailViewModel: { image: { sources: [{ url: 'https://example.test/short.jpg', width: 405, height: 720 }] } },
        onTap: { innertubeCommand: { reelWatchEndpoint: { videoId: 'short1AAA' } } },
      } } } },
    ] } } } },
    { tabRenderer: { title: 'Playlists' } },
  ] } },
});

const playlistsPage = page({
  ...header,
  contents: { twoColumnBrowseResultsRenderer: { tabs: [
    { tabRenderer: { title: 'Videos' } },
    { tabRenderer: { title: 'Shorts' } },
    { tabRenderer: { title: 'Playlists', selected: true, content: { sectionListRenderer: { contents: [
      { itemSectionRenderer: { contents: [
        { gridRenderer: { items: [
          { lockupViewModel: {
            contentId: 'PLtest12345',
            contentType: 'LOCKUP_CONTENT_TYPE_PLAYLIST',
            contentImage: { collectionThumbnailViewModel: { primaryThumbnail: { thumbnailViewModel: {
              image: { sources: [{ url: 'https://example.test/playlist.jpg', width: 480, height: 270 }] },
              overlays: [{ thumbnailOverlayBadgeViewModel: { thumbnailBadges: [{ thumbnailBadgeViewModel: { text: '16 videos' } }] } }],
            } } } },
            metadata: { lockupMetadataViewModel: { title: { content: 'A playlist' } } },
          } },
        ] } },
      ] } },
    ] } } } },
  ] } },
});

test('Desk YouTube uploads: newest first, max 6 per channel, max 30, duplicates once', () => {
  const videos = (prefix, count) => Array.from({ length: count }, (_, i) => ({
    id: `${prefix}${i}`,
    title: `${prefix} video ${i}`,
    published: `${i + 1} days ago`,
  }));
  const channels = [
    { ref: 'UCa', name: 'Channel A' },
    { ref: 'UCb', name: 'Channel B' },
    { ref: 'UCc', name: 'Channel C' },
    { ref: 'UCd', name: 'Channel D' },
    { ref: 'UCe', name: 'Channel E' },
    { ref: 'UCf', name: 'Channel F' },
  ];
  const store = {
    UCa: { videos: [...videos('a', 8), { id: 'a0', title: 'dup', published: '1 hour ago' }] },
    UCb: { videos: videos('b', 8) },
    UCc: { videos: [] },
    UCd: { videos: [{ id: 'd0', title: 'D live', published: '3 hours ago' }, ...videos('d', 7)] },
    UCe: { videos: videos('e', 8) },
    UCf: { videos: videos('f', 8) },
  };
  const found = deskUploads(channels, store);
  assert.equal(found.length, DESK_UPLOAD_TOTAL);
  for (const channel of channels) {
    assert.ok(found.filter((item) => item.channel.ref === channel.ref).length <= DESK_UPLOAD_PER_CHANNEL);
  }
  assert.equal(found.filter((item) => item.channel.name === 'Channel A').length, 6);
  assert.equal(found[0].channel.name, 'Channel D');
  assert.equal(found[0].video.id, 'd0');
  assert.equal(found.filter((item) => item.video.id === 'a0').length, 1);
  // Upload ages are ascending across the result (newest first), except equal-age ties keep channel order.
  const days = found.map((item) => ageDays(item.video.published));
  assert.deepEqual(days, [...days].sort((a, b) => a - b));
  // Unknown age sits last, and smaller options cap the list.
  const extra = deskUploads([{ ref: 'x', name: 'X' }], { x: { videos: [{ id: 'old', title: 'Old', published: '' }, { id: 'new', title: 'New', published: '5 minutes ago' }] } });
  assert.deepEqual(extra.map((item) => item.video.id), ['new', 'old']);
  assert.equal(deskUploads(channels, store, { total: 4, perChannel: 2 }).length, 4);
  assert.deepEqual(deskUploads([], store), []);
  // Hours and minutes sort precisely ("31 min ago" is newer than "20h ago", which is newer than "2d ago").
  const hourly = deskUploads([{ ref: 'a', name: 'A' }, { ref: 'b', name: 'B' }, { ref: 'c', name: 'C' }], {
    a: { videos: [{ id: 'a1', title: 'A', published: '20h ago' }] },
    b: { videos: [{ id: 'b1', title: 'B', published: '2d ago' }, { id: 'b2', title: 'B2', published: '31 min ago' }] },
    c: { videos: [{ id: 'c1', title: 'C', published: '2h ago' }] },
  });
  assert.deepEqual(hourly.map((item) => item.video.id), ['b2', 'c1', 'a1', 'b1']);
  // Saved publication times win over stale relative labels ("55 min ago" fetched an hour ago is now older than "1h ago").
  const now = 10_000_000;
  const stamped = deskUploads([{ ref: 'a', name: 'A' }, { ref: 'b', name: 'B' }], {
    a: { videos: [{ id: 'a1', title: 'A old label', published: '55 min ago', at: now - 3 * 3600000 }] },
    b: { videos: [{ id: 'b1', title: 'B newer', published: '1h ago', at: now - 90 * 60000 }] },
  });
  assert.deepEqual(stamped.map((item) => item.video.id), ['b1', 'a1']);
});

test('a YouTube favorite points at its channel in every saved form', () => {
  const id = 'UCabcdefghijklmnopqrstuv';
  assert.equal(favoriteChannelRef(id), id);
  assert.equal(favoriteChannelRef(`https://www.youtube.com/channel/${id}`), id);
  assert.equal(favoriteChannelRef(`https://www.youtube.com/channel/${id}/videos`), id);
  assert.equal(favoriteChannelRef(`https://www.youtube.com/channel/${id}/live?x=1`), id);
  assert.equal(favoriteChannelRef(`youtubechannel:${id}`), id);
  assert.equal(favoriteChannelRef(`https://www.youtube.com/playlist?list=UU${id.slice(2)}`), id);
  assert.equal(favoriteChannelRef('https://www.youtube.com/@Some.Handle/videos'), '@Some.Handle');
  assert.equal(favoriteChannelRef('https://www.youtube.com/@handle'), '@handle');
  assert.equal(favoriteChannelRef('ytpodcast:PLabcdefghijklmnop'), '');
  assert.equal(favoriteChannelRef('https://www.youtube.com/watch?v=abcdefghijk'), '');
  assert.equal(favoriteChannelRef(''), '');
  assert.equal(favoriteChannelRef(null), '');
});

test('YouTube search reads results, caches each query for 10 minutes, skips short queries', async () => {
  const resultVideo = (id, title) => ({ videoRenderer: {
    videoId: id,
    title: { runs: [{ text: title }] },
    thumbnail: { thumbnails: [{ url: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`, width: 480, height: 360 }] },
    ownerText: { runs: [{ text: 'Test Channel' }] },
    viewCountText: { simpleText: '12K views' },
    publishedTimeText: { simpleText: '2d ago' },
    lengthText: { simpleText: '8:30' },
  } });
  const html = page({ contents: { twoColumnSearchResultsRenderer: { primaryContents: { sectionListRenderer: { contents: [
    { itemSectionRenderer: { contents: [resultVideo('vid1AAAAAAA', 'First result'), resultVideo('vid2BBBBBBB', 'Second result')] } },
  ] } } } } });
  const calls = [];
  const fetchImpl = async (url, options) => { calls.push({ url, options }); return { ok: true, text: async () => html }; };
  const cache = new Map();
  const inflight = new Map();
  let now = 1_000_000;
  const options = { fetchImpl, cache, inflight, now: () => now };
  assert.deepEqual(await searchYouTube(' a ', options), []);
  assert.equal(calls.length, 0);
  const first = await searchYouTube('  Arsenal goals ', options);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, youtubeSearchUrl('Arsenal goals'));
  assert.match(calls[0].url, /search_query=Arsenal%20goals$/);
  assert.equal(calls[0].options.headers['X-Return-Format'], 'html');
  assert.deepEqual(first.map((video) => video.id), ['vid1AAAAAAA', 'vid2BBBBBBB']);
  assert.equal(first[0].title, 'First result');
  assert.equal(first[0].channel, 'Test Channel');
  assert.equal(first[0].views, '12K views');
  assert.equal(first[0].published, '2d ago');
  assert.equal(first[0].cover, 'https://i.ytimg.com/vi/vid1AAAAAAA/hqdefault.jpg');
  const cached = await searchYouTube('arsenal goals', options);
  assert.deepEqual(cached.map((video) => video.id), ['vid1AAAAAAA', 'vid2BBBBBBB']);
  assert.equal(calls.length, 1);
  now += YOUTUBE_SEARCH_KEEP_MS + 1;
  await searchYouTube('arsenal goals', options);
  assert.equal(calls.length, 2);
  // A failed search is not cached.
  let fails = 0;
  const failing = async () => { fails += 1; return { ok: false, status: 503 }; };
  await assert.rejects(() => searchYouTube('broken query', { ...options, fetchImpl: failing }));
  await assert.rejects(() => searchYouTube('broken query', { ...options, fetchImpl: failing }));
  assert.equal(fails, 2);
});

test('a YouTube channel page gives the header and latest videos', () => {
  const data = readYouTubeChannel(videosPage, 'videos');
  assert.equal(data.header.id, CHANNEL);
  assert.equal(data.header.name, 'Test Channel');
  assert.equal(data.header.handle, 'testchannel');
  assert.equal(data.header.verified, true);
  assert.equal(data.header.subscribers, '1.2M subscribers');
  assert.equal(data.header.videos, '100 videos');
  assert.equal(data.header.banner, 'https://example.test/banner.jpg');
  assert.deepEqual(data.header.tabs, ['Videos', 'Shorts', 'Playlists']);
  assert.equal(data.videos.length, 2);
  assert.equal(data.videos[0].title, 'First video');
  assert.equal(data.videos[0].views, '1.2M views');
  assert.equal(data.videos[0].published, '2d ago');
  assert.equal(data.videos[0].duration, '12:34');
  assert.equal(data.videos[1].live, true);
  assert.equal(readYouTubeVideos(videosPage)[0].url, 'https://www.youtube.com/watch?v=vid1AAAAAAA');
});

test('a YouTube channel Shorts tab gives Shorts', () => {
  const data = readYouTubeChannel(shortsPage, 'shorts');
  assert.equal(data.shorts.length, 1);
  assert.equal(data.shorts[0].id, 'short1AAA');
  assert.equal(data.shorts[0].url, 'https://www.youtube.com/shorts/short1AAA');
  assert.equal(data.shorts[0].title, 'A short');
  assert.equal(data.shorts[0].views, '24K views');
  assert.equal(readYouTubeShorts(shortsPage)[0].cover, 'https://example.test/short.jpg');
});

test('a YouTube channel Playlists tab gives playlists', () => {
  const data = readYouTubeChannel(playlistsPage, 'playlists');
  assert.equal(data.playlists.length, 1);
  assert.equal(data.playlists[0].id, 'PLtest12345');
  assert.equal(data.playlists[0].title, 'A playlist');
  assert.equal(data.playlists[0].count, '16 videos');
  assert.equal(readYouTubePlaylists(playlistsPage)[0].url, 'https://www.youtube.com/playlist?list=PLtest12345');
});

test('a page without channel data is not a channel', () => {
  assert.equal(readYouTubeChannel('<html>no data</html>', 'videos'), null);
});

test('channel loads are cached, and force asks again', async () => {
  const realFetch = globalThis.fetch;
  let calls = 0;
  globalThis.fetch = async () => {
    calls += 1;
    return new Response(videosPage, { status: 200 });
  };
  try {
    const first = await loadYouTubeChannel(CHANNEL, { force: true });
    assert.equal(first.header.name, 'Test Channel');
    const callsAfterFirst = calls;
    const second = await loadYouTubeChannel(CHANNEL);
    assert.equal(second.videos.length, 2);
    assert.equal(calls, callsAfterFirst);
    await loadYouTubeChannel(CHANNEL, { force: true });
    assert.equal(calls, callsAfterFirst + 1);
  } finally {
    globalThis.fetch = realFetch;
  }
});


test('a playlist page becomes a song list in order', () => {
  const playlist = {
    header: { playlistHeaderRenderer: { title: { simpleText: 'Test Album' } } },
    contents: {
      playlistVideoListRenderer: { contents: [
        { playlistVideoRenderer: { videoId: 'bbbbbbbbbbb', index: { simpleText: '2' }, title: { runs: [{ text: 'Second song' }] }, lengthText: { simpleText: '3:02' }, thumbnail: { thumbnails: [{ url: 'https://example.test/2.jpg', width: 480, height: 360 }] } } },
        { playlistVideoRenderer: { videoId: 'aaaaaaaaaaa', index: { simpleText: '1' }, title: { runs: [{ text: 'First song' }] }, lengthText: { simpleText: '2:41' }, thumbnail: { thumbnails: [{ url: 'https://example.test/1.jpg', width: 480, height: 360 }] } } },
        { playlistVideoRenderer: { videoId: 'bbbbbbbbbbb', index: { simpleText: '2' }, title: { runs: [{ text: 'Second song again' }] } } },
      ] },
    },
  };
  const data = readYouTubePlaylist(page(playlist));
  assert.equal(data.title, 'Test Album');
  assert.deepEqual(data.tracks.map((track) => [track.id, track.title, track.length]), [
    ['aaaaaaaaaaa', 'First song', '2:41'],
    ['bbbbbbbbbbb', 'Second song', '3:02'],
  ]);
  assert.deepEqual(data.tracks.map((track) => track.url), [
    'https://www.youtube.com/watch?v=aaaaaaaaaaa',
    'https://www.youtube.com/watch?v=bbbbbbbbbbb',
  ]);
  assert.equal(readYouTubePlaylist('<html>no data</html>'), null);
  assert.equal(readYouTubePlaylist(page({ contents: {} })), null);
});


test('a current playlist page (lockup rows) becomes the same song list', () => {
  const badge = (text) => ({ thumbnailBottomOverlayViewModel: { badges: [{ thumbnailBadgeViewModel: { text } }] } });
  const lockup = (id, title, length) => ({
    lockupViewModel: {
      contentId: id,
      contentType: 'LOCKUP_CONTENT_TYPE_VIDEO',
      metadata: { lockupMetadataViewModel: { title: { simpleText: title } } },
      contentImage: { thumbnailViewModel: { image: { sources: [{ url: `https://example.test/${id}.jpg`, width: 480, height: 360 }] }, overlays: [badge(length)] } },
    },
  });
  const data = readYouTubePlaylist(page({ contents: { playlistVideoListRenderer: { contents: [lockup('ccccccccccc', 'Lockup song', '4:05'), lockup('ddddddddddd', 'Another song', '2:10')] } } }));
  assert.deepEqual(data.tracks.map((track) => [track.id, track.title, track.length]), [
    ['ccccccccccc', 'Lockup song', '4:05'],
    ['ddddddddddd', 'Another song', '2:10'],
  ]);
  assert.deepEqual(data.tracks.map((track) => track.cover), ['https://example.test/ccccccccccc.jpg', 'https://example.test/ddddddddddd.jpg']);
});


const musicRow = (id, title, length, index) => ({
  musicResponsiveListItemRenderer: {
    index: { runs: [{ text: String(index) }] },
    playlistItemData: { videoId: id },
    flexColumns: [
      { musicResponsiveListItemFlexColumnRenderer: { text: { runs: [{ text: title }] } } },
      { musicResponsiveListItemFlexColumnRenderer: { text: { runs: [{ text: 'Test Artist' }] } } },
    ],
    fixedColumns: [{ musicResponsiveListItemFixedColumnRenderer: { text: { runs: [{ text: length }] } } }],
  },
});

test('a YouTube Music album page becomes a song list in order', () => {
  const album = {
    microformat: { microformatDataRenderer: {
      title: 'Test Album',
      thumbnail: { thumbnails: [{ url: 'https://example.test/album.jpg', width: 544, height: 544 }] },
    } },
    contents: { twoColumnBrowseResultsRenderer: { secondaryContents: { sectionListRenderer: { contents: [
      { musicShelfRenderer: { contents: [
        musicRow('aaaaaaaaaaa', 'First song', '6:07', 1),
        musicRow('bbbbbbbbbbb', 'Second song', '4:28', 2),
      ] } },
    ] } } } },
  };
  const literal = JSON.stringify(album).replace(/'/g, "\\'");
  const html = `<script>const initialData = [];initialData.push({path: '\\/browse', params: JSON.parse('{}'), data: '${literal}'});</script>`;
  const data = readYouTubeMusicPlaylist(html);
  assert.equal(data.title, 'Test Album');
  assert.equal(data.poster, 'https://example.test/album.jpg');
  assert.deepEqual(data.tracks.map((track) => [track.id, track.title, track.length, track.index]), [
    ['aaaaaaaaaaa', 'First song', '6:07', 1],
    ['bbbbbbbbbbb', 'Second song', '4:28', 2],
  ]);
  assert.equal(readYouTubeMusicPlaylist('<html>no data</html>'), null);
});

const FEED = `<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns:yt="http://www.youtube.com/xml/schemas/2015" xmlns:media="http://search.yahoo.com/mrss/" xmlns="http://www.w3.org/2005/Atom">
 <title>Test Album</title>
 <entry>
  <id>yt:video:aaaaaaaaaaa</id>
  <yt:videoId>aaaaaaaaaaa</yt:videoId>
  <title>First &amp; Song</title>
  <media:thumbnail url="https://example.test/1.jpg" width="480" height="360"/>
 </entry>
 <entry>
  <id>yt:video:bbbbbbbbbbb</id>
  <yt:videoId>bbbbbbbbbbb</yt:videoId>
  <title>Second song</title>
  <media:thumbnail url="https://example.test/2.jpg" width="480" height="360"/>
 </entry>
</feed>`;

test('a playlist RSS feed becomes a song list with its pictures', () => {
  const data = readYouTubeFeed(FEED);
  assert.equal(data.title, 'Test Album');
  assert.deepEqual(data.tracks.map((track) => [track.id, track.title, track.cover]), [
    ['aaaaaaaaaaa', 'First & Song', 'https://example.test/1.jpg'],
    ['bbbbbbbbbbb', 'Second song', 'https://example.test/2.jpg'],
  ]);
  assert.equal(readYouTubeFeed('<html>no data</html>'), null);
});

test('a playlist page failure falls back to the RSS feed', async () => {
  const realFetch = globalThis.fetch;
  const calls = [];
  globalThis.fetch = async (url) => {
    calls.push(String(url));
    if (String(url).includes('/feeds/videos.xml')) return new Response(FEED, { status: 200 });
    return new Response('nope', { status: 500 });
  };
  try {
    const data = await loadYouTubePlaylist('OLAK5uy_feedfallbacktest', { force: true });
    assert.equal(data.title, 'Test Album');
    assert.deepEqual(data.tracks.map((track) => track.id), ['aaaaaaaaaaa', 'bbbbbbbbbbb']);
    assert.equal(calls.length, 2);
    assert.match(calls[0], /music\.youtube\.com\/playlist/);
    assert.match(calls[1], /feeds\/videos\.xml/);
  } finally {
    globalThis.fetch = realFetch;
  }
});
