import test from 'node:test';
import assert from 'node:assert/strict';
import { parseSource, buildEmbedUrl, channelFavoriteInput, extractIframeSrc, isBlockedMixedContent, isYouTubeChannelPage, localInput, orderPlaylist, playlistInput } from '../src/sources.js';

const env = { hostname: 'thisiseames.github.io', origin: 'https://thisiseames.github.io', protocol: 'https:' };
const embed = (input, opts = { muted: true, autoplay: true }) => {
  const source = parseSource(input);
  assert.equal(source.ok, true, `${input}: ${source.error}`);
  return { source, url: new URL(buildEmbedUrl(source, opts, env)) };
};

const youtube = [
  ['https://www.youtube.com/watch?v=dQw4w9WgXcQ', 'dQw4w9WgXcQ'],
  ['https://youtube.com/watch?list=PL1&v=dQw4w9WgXcQ', 'dQw4w9WgXcQ'],
  ['https://m.youtube.com/watch?v=dQw4w9WgXcQ', 'dQw4w9WgXcQ'],
  ['https://music.youtube.com/watch?v=dQw4w9WgXcQ', 'dQw4w9WgXcQ'],
  ['https://youtu.be/dQw4w9WgXcQ?si=abc', 'dQw4w9WgXcQ'],
  ['https://www.youtube.com/live/dQw4w9WgXcQ?feature=share', 'dQw4w9WgXcQ'],
  ['https://www.youtube.com/shorts/dQw4w9WgXcQ', 'dQw4w9WgXcQ'],
  ['https://www.youtube.com/embed/dQw4w9WgXcQ', 'dQw4w9WgXcQ'],
  ['youtube.com/watch?v=dQw4w9WgXcQ', 'dQw4w9WgXcQ'],
  ['//www.youtube.com/embed/dQw4w9WgXcQ', 'dQw4w9WgXcQ'],
];
for (const [input, id] of youtube) {
  test(`youtube: ${input}`, () => {
    const { source, url } = embed(input);
    assert.equal(source.kind, 'youtube');
    assert.equal(url.pathname, `/embed/${id}`);
    assert.equal(url.searchParams.get('enablejsapi'), '1');
    assert.equal(url.searchParams.get('origin'), env.origin);
  });
}

test('youtube: start time carries over', () => {
  assert.equal(embed('https://youtu.be/dQw4w9WgXcQ?t=1m30s').url.searchParams.get('start'), '90');
  assert.equal(embed('https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=45').url.searchParams.get('start'), '45');
});

test('youtube: the quiet player hides YouTube controls', () => {
  const quiet = embed('https://www.youtube.com/shorts/dQw4w9WgXcQ', { muted: true, autoplay: true, controls: false }).url;
  assert.equal(quiet.searchParams.get('controls'), '0');
  assert.equal(embed('https://www.youtube.com/shorts/dQw4w9WgXcQ').url.searchParams.get('controls'), null);
});

test('youtube: live channel id and playlists', () => {
  const channel = embed('https://www.youtube.com/channel/UCabc123/live').url;
  assert.equal(channel.pathname, '/embed/live_stream');
  assert.equal(channel.searchParams.get('channel'), 'UCabc123');
  const embedded = embed('https://www.youtube.com/embed/live_stream?channel=UCabc123').url;
  assert.equal(embedded.pathname, '/embed/live_stream');
  const list = embed('https://www.youtube.com/playlist?list=PLxyz').url;
  assert.equal(list.pathname, '/embed/videoseries');
  assert.equal(list.searchParams.get('list'), 'PLxyz');
});

test('youtube: a playlist position starts at the chosen song', () => {
  const { source, url } = embed('https://www.youtube.com/watch?v=dQw4w9WgXcQ&list=PLxyz&index=4');
  assert.equal(source.youtube.index, 4);
  assert.equal(url.pathname, '/embed/');
  assert.equal(url.searchParams.get('list'), 'PLxyz');
  assert.equal(url.searchParams.get('listType'), 'playlist');
  assert.equal(url.searchParams.get('index'), '4');
});

test('playlists keep file IDs in episode order', () => {
  const files = [
    { id: 'a', name: 'Silo S3E10.mp4', size: 30 },
    { id: 'b', name: 'Silo S3E9.mp4', size: 20 },
    { id: 'c', name: 'Silo S3E8.mp4', size: 10 },
  ];
  const ordered = orderPlaylist(files);
  assert.deepEqual(ordered.map((item) => item.name), ['Silo S3E8.mp4', 'Silo S3E9.mp4', 'Silo S3E10.mp4']);
  const source = parseSource(playlistInput(ordered));
  assert.equal(source.ok, true);
  assert.equal(source.kind, 'playlist');
  assert.equal(source.items.length, 3);
  assert.equal(source.items[0].size, 10);
  assert.equal(source.label, '3 episodes');
  assert.equal(parseSource('playlist:not-json').ok, false);
  const unrelated = [{ id: 'a', name: 'Zebra.mp4' }, { id: 'b', name: 'Alpha.mp4' }];
  assert.deepEqual(orderPlaylist(unrelated).map((item) => item.name), ['Zebra.mp4', 'Alpha.mp4']);
});

test('youtube: a saved channel plays its uploads feed', () => {
  const page = 'https://www.youtube.com/channel/UCkgsrOXWQNZRS_Cj8-_7sPw';
  const id = `UC${'a'.repeat(22)}`;
  assert.equal(channelFavoriteInput(`${page}/live`), `${page}/videos`);
  assert.equal(channelFavoriteInput(page), `${page}/videos`);
  assert.equal(channelFavoriteInput(id), `https://www.youtube.com/channel/${id}/videos`);
  assert.equal(channelFavoriteInput(` ${id} `), `https://www.youtube.com/channel/${id}/videos`);
  assert.equal(channelFavoriteInput('UCabc123'), 'UCabc123');
  assert.equal(channelFavoriteInput('https://www.youtube.com/@TheRestIsFootball'), 'https://www.youtube.com/@TheRestIsFootball');
  const { source, url } = embed(channelFavoriteInput(page));
  assert.equal(source.kind, 'youtube');
  assert.equal(url.pathname, '/embed/videoseries');
  assert.equal(url.searchParams.get('list'), 'UUkgsrOXWQNZRS_Cj8-_7sPw');
  assert.equal(isYouTubeChannelPage(page), true);
  assert.equal(isYouTubeChannelPage('https://www.youtube.com/@TheRestIsFootball/videos'), true);
  assert.equal(isYouTubeChannelPage('https://www.youtube.com/watch?v=dQw4w9WgXcQ'), false);
});

test('youtube: privacy host stays private', () => {
  assert.equal(embed('https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ').url.hostname, 'www.youtube-nocookie.com');
});

test('youtube: channel names explain themselves instead of pretending', () => {
  for (const input of ['https://www.youtube.com/@NASA/live', 'https://www.youtube.com/@NASA', 'https://www.youtube.com/c/NASA']) {
    const result = parseSource(input);
    assert.equal(result.ok, false);
    assert.match(result.error, /Share button/);
  }
  assert.equal(parseSource('https://www.youtube.com/feed/trending').ok, false);
  assert.equal(parseSource('https://www.youtube.com/watch').ok, false);
});

test('twitch: channel, video and clip links all carry the real parent', () => {
  const channel = embed('https://www.twitch.tv/Shroud').url;
  assert.equal(channel.origin + channel.pathname, 'https://player.twitch.tv/');
  assert.equal(channel.searchParams.get('channel'), 'shroud');
  assert.equal(channel.searchParams.get('parent'), env.hostname);

  const video = embed('https://www.twitch.tv/videos/1234567?t=1h2m3s').url;
  assert.equal(video.searchParams.get('video'), 'v1234567');
  assert.equal(video.searchParams.get('time'), '1h2m3s');
  assert.equal(video.searchParams.get('parent'), env.hostname);

  for (const input of [
    'https://www.twitch.tv/shroud/clip/FunnyClipName-abc',
    'https://clips.twitch.tv/FunnyClipName-abc',
    'https://clips.twitch.tv/embed?clip=FunnyClipName-abc&parent=other.example',
    'https://m.twitch.tv/shroud/clip/FunnyClipName-abc',
  ]) {
    const clip = embed(input).url;
    assert.equal(clip.origin + clip.pathname, 'https://clips.twitch.tv/embed', input);
    assert.equal(clip.searchParams.get('clip'), 'FunnyClipName-abc', input);
    assert.deepEqual(clip.searchParams.getAll('parent'), [env.hostname], input);
  }
});

test('twitch: pasted player links replace someone else\'s parent', () => {
  const url = embed('https://player.twitch.tv/?channel=shroud&parent=someoneelse.example').url;
  assert.deepEqual(url.searchParams.getAll('parent'), [env.hostname]);
  assert.equal(embed('https://player.twitch.tv/?video=v123&parent=x.example').url.searchParams.get('video'), 'v123');
});

test('twitch: site pages are not channels', () => {
  assert.equal(parseSource('https://www.twitch.tv/directory').ok, false);
  assert.equal(parseSource('https://www.twitch.tv/').ok, false);
});

test('kick: channels and player links', () => {
  const url = embed('https://kick.com/xQc').url;
  assert.equal(url.origin + url.pathname, 'https://player.kick.com/xqc');
  assert.equal(url.searchParams.get('muted'), 'true');
  assert.equal(url.searchParams.get('autoplay'), 'true');
  assert.equal(embed('https://player.kick.com/xqc?muted=false').url.pathname, '/xqc');
  assert.equal(parseSource('https://kick.com/browse').ok, false);
  assert.equal(parseSource('https://kick.com/xqc/videos/abc-123').kind, 'iframe');
});

test('tiktok: video links become the official player', () => {
  for (const input of [
    'https://www.tiktok.com/@scout2015/video/6718335390845095173',
    'https://www.tiktok.com/@scout2015/video/6718335390845095173?is_from_webapp=1&sender_device=pc',
    'tiktok.com/@scout2015/video/6718335390845095173',
    'https://m.tiktok.com/@scout2015/video/6718335390845095173',
    'https://www.tiktok.com/player/v1/6718335390845095173',
    'https://www.tiktok.com/embed/v2/6718335390845095173',
    '<blockquote cite="x"></blockquote><iframe src="https://www.tiktok.com/player/v1/6718335390845095173"></iframe>',
  ]) {
    const { source, url } = embed(input);
    assert.equal(source.kind, 'tiktok', input);
    assert.equal(url.origin + url.pathname, 'https://www.tiktok.com/player/v1/6718335390845095173', input);
    assert.equal(url.searchParams.get('autoplay'), '1', input);
  }
  assert.equal(parseSource('https://www.tiktok.com/@scout2015/video/6718335390845095173').label, 'TikTok · @scout2015');
});

test('Bluesky trending opens a native video feed', () => {
  for (const input of ['bluesky:trending', 'bsky:trending', 'bluesky:videos']) {
    const source = parseSource(input);
    assert.equal(source.ok, true, input);
    assert.equal(source.kind, 'blueskyvideos', input);
    assert.equal(source.bluesky.trending, true, input);
  }
  assert.equal(parseSource('bluesky:something-else').ok, false);
});

test('YouTube Shorts opens a native vertical feed', () => {
  for (const input of ['shorts:feed', 'youtubeshorts:feed', 'shorts:']) {
    const source = parseSource(input);
    assert.equal(source.ok, true, input);
    assert.equal(source.kind, 'youtubeshorts', input);
    assert.equal(source.shorts.feed, true, input);
  }
  const started = parseSource(`shorts:feed:UC${'a'.repeat(22)}:dQw4w9WgXcQ`);
  assert.equal(started.ok, true);
  assert.equal(started.kind, 'youtubeshorts');
  assert.equal(started.shorts.channel, `UC${'a'.repeat(22)}`);
  assert.equal(started.shorts.start, 'dQw4w9WgXcQ');
  assert.equal(parseSource('shorts:something-else').ok, false);
  assert.equal(parseSource(`shorts:feed:not-a-channel:dQw4w9WgXcQ`).ok, false);
});

test('TikTok Following can open on a chosen account and video', () => {
  const started = parseSource('tiktokfeed:following:example.name:7314531310154825774');
  assert.equal(started.ok, true);
  assert.equal(started.kind, 'tiktok');
  assert.equal(started.tiktok.following, true);
  assert.equal(started.tiktok.handle, 'example.name');
  assert.equal(started.tiktok.start, '7314531310154825774');
  assert.equal(parseSource('tiktokfeed:following:bad:1').ok, false);
});

test('a TikTok feed player can stop at the end instead of looping', () => {
  const quiet = embed('https://www.tiktok.com/@example/video/7314531310154825774', { muted: true, autoplay: true, loop: false }).url;
  assert.equal(quiet.searchParams.get('loop'), '0');
  assert.equal(quiet.searchParams.get('muted'), '1');
  assert.equal(embed('https://www.tiktok.com/@example/video/7314531310154825774').url.searchParams.get('loop'), null);
});

test('tiktok live links become a native live source', () => {
  for (const input of [
    'https://www.tiktok.com/@typicalgamer/live',
    'https://tiktok.com/@typicalgamer/live?lang=en',
    'tiktoklive:@typicalgamer',
    'tiktoklive:typicalgamer',
  ]) {
    const source = parseSource(input);
    assert.equal(source.ok, true, input);
    assert.equal(source.kind, 'tiktoklive', input);
    assert.equal(source.tiktoklive.username, 'typicalgamer', input);
    assert.equal(source.label, '@typicalgamer', input);
  }
  assert.equal(parseSource('https://www.tiktok.com/@typicalgamer').kind, 'tiktok');
  assert.equal(parseSource('tiktoklive:not a name').ok, false);
});

test('a YouTube channel room is a native source', () => {
  const id = `UC${'a'.repeat(22)}`;
  const source = parseSource(`youtubechannel:${id}`);
  assert.equal(source.ok, true);
  assert.equal(source.kind, 'youtubechannel');
  assert.equal(source.youtubechannel.id, id);
  assert.equal(source.label, 'YouTube · Channel');
  assert.equal(parseSource('youtubechannel:nope').ok, false);
});

test('a profile tile opens TikTok public data without the site in a frame', () => {
  for (const input of ['tiktokprofile:@scout2015', 'tiktokprofile:scout2015']) {
    const source = parseSource(input);
    assert.equal(source.ok, true, input);
    assert.equal(source.kind, 'tiktokprofile', input);
    assert.equal(source.tiktokprofile.username, 'scout2015', input);
    assert.equal(source.label, 'TikTok · @scout2015', input);
    assert.equal(source.openUrl, 'https://www.tiktok.com/@scout2015', input);
  }
  assert.equal(parseSource('tiktokprofile:not a name').ok, false);
});

test('tiktok: short links and non-video pages explain themselves', () => {
  for (const input of ['https://vm.tiktok.com/ZMabc/', 'https://vt.tiktok.com/ZSabc/', 'https://www.tiktok.com/t/ZTabc/']) {
    assert.match(parseSource(input).error, /Short links/, input);
  }
  assert.equal(parseSource('https://www.tiktok.com/@scout2015').ok, true);
  assert.match(parseSource('https://www.tiktok.com/foryou').error, /isn't a video/);
});

test('x: post links from either address become the player', () => {
  for (const input of [
    'https://x.com/NASA/status/1882886092866621448',
    'https://twitter.com/NASA/status/1882886092866621448',
    'https://mobile.twitter.com/NASA/status/1882886092866621448?s=20',
    'https://www.x.com/NASA/status/1882886092866621448/video/1',
    'x.com/i/status/1882886092866621448',
    'https://platform.twitter.com/embed/Tweet.html?id=1882886092866621448',
  ]) {
    const { source, url } = embed(input);
    assert.equal(source.kind, 'x', input);
    assert.equal(url.origin + url.pathname, 'https://platform.twitter.com/embed/Tweet.html', input);
    assert.equal(url.searchParams.get('id'), '1882886092866621448', input);
  }
  assert.equal(parseSource('https://x.com/NASA/status/1882886092866621448').label, 'X · @NASA');
  assert.equal(parseSource('https://x.com/i/status/1882886092866621448').label, 'X · 1882886092866621448');
});

test('x: short links and non-post pages explain themselves', () => {
  assert.match(parseSource('https://t.co/abc123').error, /Short links/);
  assert.equal(parseSource('https://x.com/NASA').x.profile, 'NASA');
  assert.match(parseSource('https://twitter.com/home').error, /isn't a post/);
});

test('local files: only the name and a pointer id are stored, never a path', () => {
  const input = localInput('abc-123', 'My clip: final (1).mov');
  const source = parseSource(input);
  assert.equal(source.kind, 'file');
  assert.equal(source.localId, 'abc-123');
  assert.equal(source.label, 'My clip: final (1).mov');
  assert.equal(source.openUrl, null);
  assert.equal(parseSource('local:').ok, false);
  assert.equal(parseSource('local:bad id with spaces:x').ok, false);
});

test('hls: direct streams', () => {
  const source = parseSource('https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8');
  assert.equal(source.kind, 'hls');
  assert.equal(parseSource('https://cdn.example.com/live/index.M3U8?token=abc').kind, 'hls');
  // Samsung TV Plus and Roku short links are HLS without an .m3u8 path.
  assert.equal(parseSource('https://jmp2.uk/stvp-CA1500002Q4').kind, 'hls');
  assert.equal(parseSource('https://jmp2.uk/rok-abc123').kind, 'hls');
  assert.equal(parseSource('https://jmp2.uk/plu-123.m3u8').kind, 'hls');
  assert.equal(parseSource('https://jmp2.uk/something-else').kind, 'iframe');
  assert.equal(parseSource('https://epg.provider.plex.tv/library/parts/abc/?X-Plex-Token=1').kind, 'hls');
  assert.equal(isBlockedMixedContent(parseSource('http://cdn.example.com/a.m3u8'), env), true);
  assert.equal(isBlockedMixedContent(parseSource('https://cdn.example.com/a.m3u8'), env), false);
  assert.equal(isBlockedMixedContent(parseSource('http://cdn.example.com/a.m3u8'), { protocol: 'http:' }), false);
});

test('iframe code: src is extracted, including hard cases', () => {
  assert.equal(extractIframeSrc('<iframe width="560" src="https://a.example/x" title="y"></iframe>'), 'https://a.example/x');
  assert.equal(extractIframeSrc("<iframe src='https://a.example/x'></iframe>"), 'https://a.example/x');
  assert.equal(extractIframeSrc('<IFRAME SRC=https://a.example/x allowfullscreen></IFRAME>'), 'https://a.example/x');
  assert.equal(extractIframeSrc('<iframe src="https://a.example/x?a=1&amp;b=2"></iframe>'), 'https://a.example/x?a=1&b=2');
  assert.equal(extractIframeSrc('<iframe data-src="https://bad.example" src="https://good.example"></iframe>'), 'https://good.example');
  assert.equal(extractIframeSrc('<iframe title="a > b" src="https://a.example/x"></iframe>'), 'https://a.example/x');
  assert.equal(extractIframeSrc('<iframe\n  width="1"\n  src="https://a.example/x"\n></iframe>'), 'https://a.example/x');
  assert.equal(extractIframeSrc('<iframe width="1"></iframe>'), null);
  assert.equal(extractIframeSrc('<div>hello</div>'), null);
});

test('iframe code: known providers are still recognised', () => {
  const youtube = parseSource('<iframe width="560" height="315" src="https://www.youtube.com/embed/dQw4w9WgXcQ?si=abc" frameborder="0" allowfullscreen></iframe>');
  assert.equal(youtube.kind, 'youtube');
  assert.equal(youtube.youtube.id, 'dQw4w9WgXcQ');
  const twitch = parseSource('<iframe src="https://player.twitch.tv/?channel=shroud&parent=www.example.com" height="378"></iframe>');
  assert.equal(twitch.kind, 'twitch');
  assert.equal(twitch.twitch.id, 'shroud');
});

test('iframe code: dangerous values never get through', () => {
  for (const input of [
    '<iframe src="javascript:alert(1)"></iframe>',
    '<iframe src="JaVaScRiPt:alert(1)"></iframe>',
    '<iframe src="data:text/html,<script>alert(1)</script>"></iframe>',
    '<iframe srcdoc="<script>alert(1)</script>"></iframe>',
    '<script>alert(1)</script>',
    '<img src=x onerror=alert(1)>',
    'javascript:alert(1)',
    'data:text/html,hello',
    'file:///etc/passwd',
  ]) {
    assert.equal(parseSource(input).ok, false, input);
  }
});

test('other sites: no whitelist, anything http or https is tried', () => {
  const vimeo = parseSource('https://player.vimeo.com/video/76979871');
  assert.equal(vimeo.kind, 'iframe');
  assert.equal(vimeo.url, 'https://player.vimeo.com/video/76979871');
  assert.equal(parseSource('example.com/player').kind, 'iframe');
  assert.equal(parseSource('http://localhost:8080/player').kind, 'iframe');
});

test('nonsense gets a useful message', () => {
  assert.equal(parseSource('').ok, false);
  assert.equal(parseSource('   ').ok, false);
  assert.equal(parseSource('shroud').ok, false);
  assert.equal(parseSource('not a link at all').ok, false);
});

test('x: an account link becomes a feed, other pages still explain themselves', () => {
  for (const input of ['https://x.com/Acyn', 'https://twitter.com/acyn', 'https://www.x.com/@Acyn']) {
    const source = parseSource(input);
    assert.equal(source.kind, 'x', input);
    assert.equal(source.x.profile.toLowerCase(), 'acyn', input);
    assert.match(source.label, /^X · @Acyn$/i, input);
  }
  assert.match(parseSource('https://x.com/home').error, /isn't a post/);
  assert.match(parseSource('https://x.com/search?q=acyn').error, /isn't a post/);
});

test('note: text is kept with the tile and comes back decoded', () => {
  const source = parseSource(`note:${encodeURIComponent('Hello\nworld')}`);
  assert.equal(source.kind, 'note');
  assert.equal(source.label, 'Note');
  assert.equal(source.note.text, 'Hello\nworld');
  assert.equal(parseSource('note:').note.text, '');
});

import { episodePage } from '../src/sources.js';

test("a website tile's next episode is kept only on the same site, over https, and when it moved", () => {
  const series = 'https://atlantic.example/watch/247718/1/1';
  assert.equal(episodePage(series, 'https://atlantic.example/watch/247718/2/8'), 'https://atlantic.example/watch/247718/2/8');
  assert.equal(episodePage(series, 'https://atlantic.example/watch/247718/2/8?t=1#x'), 'https://atlantic.example/watch/247718/2/8?t=1#x');
  assert.equal(episodePage(series, series), null);
  assert.equal(episodePage(series, 'https://ads.example/win'), null);
  assert.equal(episodePage(series, 'http://atlantic.example/watch/247718/2/8'), null);
  assert.equal(episodePage(series, 'not a link'), null);
  assert.equal(episodePage(series, undefined), null);
  // Pasted iframe code counts by the address inside it.
  assert.equal(episodePage(`<iframe src="${series}"></iframe>`, 'https://atlantic.example/watch/247718/3/1'), 'https://atlantic.example/watch/247718/3/1');
  // Only plain website tiles: YouTube, Twitch and video links manage themselves.
  assert.equal(episodePage('https://www.youtube.com/watch?v=dQw4w9WgXcQ', 'https://www.youtube.com/watch?v=abc'), null);
  assert.equal(episodePage('https://cdn.example/live.m3u8', 'https://cdn.example/other.m3u8'), null);
});

import { episodeOf } from '../src/sources.js';

test('season and episode come from the common kinds of episode address', () => {
  assert.deepEqual(episodeOf('https://atlantic.example/watch/247718/2/8'), { season: 2, episode: 8 });
  assert.deepEqual(episodeOf('https://atlantic.example/watch/247718/1/1/'), { season: 1, episode: 1 });
  assert.deepEqual(episodeOf('https://site.example/tv/mobland-s02e08'), { season: 2, episode: 8 });
  assert.deepEqual(episodeOf('https://site.example/show/mobland/season-2-episode-8'), { season: 2, episode: 8 });
  assert.deepEqual(episodeOf('https://site.example/play?id=9&season=3&episode=12'), { season: 3, episode: 12 });
  // Not an episode: a year, a single id, or no address at all.
  assert.equal(episodeOf('https://site.example/movie/2024/550'), null);
  assert.equal(episodeOf('https://site.example/watch/247718'), null);
  assert.equal(episodeOf(''), null);
});

test('Pluto channels keep their id and resolve their own stream', () => {
  const source = parseSource('pluto:6536725167bd1a00084481bc');
  assert.equal(source.ok, true);
  assert.equal(source.kind, 'pluto');
  assert.equal(source.pluto.id, '6536725167bd1a00084481bc');
  assert.equal(parseSource('pluto:').ok, false);
});

test('a followed podcast show is recognised as a show, not a website', () => {
  const source = parseSource('podcastshow:1439621628');
  assert.equal(source.ok, true);
  assert.equal(source.kind, 'podcastshow');
  assert.equal(source.showId, '1439621628');
  assert.equal(parseSource('podcastshow:').ok, false);
});
