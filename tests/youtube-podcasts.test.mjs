import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CHART_STALE_MS,
  clearYouTubePodcastCache,
  filterYouTubePodcasts,
  loadYouTubePodcasts,
  parseYouTubePlaylistFeed,
  parseYouTubePopularPodcasts,
  readYouTubePodcasts,
} from '../src/podcasts.js';

const now = Date.UTC(2026, 11, 15, 12, 0, 0);

function popularPage() {
  const part = (content, extra = {}) => ({ text: { content, ...extra } });
  const lockup = ({ id, name, channel, channelId, verified, updated, count, width = 480 }) => ({
    lockupViewModel: {
      contentId: id,
      contentType: 'LOCKUP_CONTENT_TYPE_PODCAST',
      contentImage: { collectionThumbnailViewModel: { primaryThumbnail: { thumbnailViewModel: {
        image: { sources: [
          { url: `https://i.ytimg.com/pl_c/${id}/studio_square_thumbnail.jpg?w=240`, width: 240, height: 240 },
          { url: `https://i.ytimg.com/pl_c/${id}/studio_square_thumbnail.jpg?w=${width}`, width, height: width },
        ] },
        overlays: count ? [{ thumbnailOverlayBadgeViewModel: { thumbnailBadges: [
          { thumbnailBadgeViewModel: { text: count } },
        ] } }] : [],
      } } } },
      metadata: { lockupMetadataViewModel: {
        title: { content: name },
        metadata: { contentMetadataViewModel: { metadataRows: [
          { metadataParts: [{
            text: { content: channel, commandRuns: [{ onTap: { innertubeCommand: { browseEndpoint: { browseId: channelId } } } }] },
            ...(verified ? { icon: { name: 'CHECK_CIRCLE_FILLED', accessibilityLabel: 'Verified' } } : {}),
          }] },
          { metadataParts: [part(updated)] },
          { metadataParts: [part('View full podcast')] },
        ] } },
      } },
    },
  });
  const data = { contents: { lockups: [
    lockup({ id: 'PLfirst000000000000000000000000000', name: 'The MeidasTouch Podcast', channel: 'MeidasTouch', channelId: 'UC9r9', verified: true, updated: 'Updated today', count: '4,799 episodes' }),
    lockup({ id: 'PLsecond00000000000000000000000000', name: 'Dr. Insanity Podcasts', channel: 'Dr Insanity', channelId: 'UCins', verified: false, updated: 'Updated 4 days ago', count: '' }),
    lockup({ id: 'PLfirst000000000000000000000000000', name: 'Duplicate', channel: 'Dup', channelId: 'UCdup', verified: false, updated: 'Updated today', count: '' }),
  ] } };
  return `<!doctype html><html><body><script>var ytInitialData = ${JSON.stringify(data)};</script></body></html>`;
}

test('YouTube Popular podcasts page gives 100-style ranked shows with playlist, channel, count, updated and art', () => {
  const shows = parseYouTubePopularPodcasts(popularPage());
  assert.equal(shows.length, 2);
  assert.deepEqual(shows[0], {
    rank: 1,
    id: 'PLfirst000000000000000000000000000',
    name: 'The MeidasTouch Podcast',
    channel: 'MeidasTouch',
    channelId: 'UC9r9',
    verified: true,
    episodeCount: 4799,
    updatedLabel: 'Updated today',
    art: 'https://i.ytimg.com/pl_c/PLfirst000000000000000000000000000/studio_square_thumbnail.jpg?w=480',
  });
  assert.equal(shows[1].rank, 2);
  assert.equal(shows[1].verified, false);
  assert.equal(shows[1].episodeCount, 0);
  assert.equal(shows[1].updatedLabel, 'Updated 4 days ago');
  assert.deepEqual(parseYouTubePopularPodcasts('no data here'), []);
  assert.deepEqual(parseYouTubePopularPodcasts('<script>var ytInitialData = {broken;</script>'), []);
});

test('YouTube playlist RSS gives episodes; entities decode and newest are kept', () => {
  const entry = (id, title, published) => `<entry>
    <yt:videoId>${id}</yt:videoId>
    <title>${title}</title>
    <published>${published}</published>
    <media:group><media:thumbnail url="https://i.ytimg.com/vi/${id}/hqdefault.jpg"/></media:group>
  </entry>`;
  const xml = `<?xml version="1.0"?><feed>${[
    entry('oldVideo111', 'Old &amp; Cold', '2026-12-01T10:00:00+00:00'),
    entry('newVideo222', 'New &quot;Hot&quot;', '2026-12-15T10:00:00+00:00'),
    entry('newVideo222', 'Duplicate', '2026-12-14T10:00:00+00:00'),
  ].join('')}</feed>`;
  const episodes = parseYouTubePlaylistFeed(xml);
  assert.equal(episodes.length, 2);
  assert.deepEqual(episodes.map((item) => item.id), ['oldVideo111', 'newVideo222']);
  assert.equal(episodes[0].title, 'Old & Cold');
  assert.equal(episodes[1].title, 'New "Hot"');
  assert.equal(episodes[1].time, Date.parse('2026-12-15T10:00:00+00:00'));
  assert.equal(episodes[1].image, 'https://i.ytimg.com/vi/newVideo222/hqdefault.jpg');
  assert.deepEqual(parseYouTubePlaylistFeed('<not-a-feed/>'), []);
});

const sample = (over = {}) => ({
  updated: now - 60_000,
  region: 'ca',
  shows: [
    {
      rank: 1, id: 'PLfirst000000000000000000000000000', name: 'The MeidasTouch Podcast', channel: 'MeidasTouch',
      channelId: 'UC9r9', verified: true, episodeCount: 4799, updatedLabel: 'Updated today',
      art: 'https://i.ytimg.com/pl_c/first.jpg?w=480',
      episodes: [
        { id: 'oldVideo111', title: 'Older', time: now - 7200_000, image: 'https://i.ytimg.com/vi/oldVideo111/hqdefault.jpg' },
        { id: 'newVideo222', title: 'Newer', time: now - 3600_000, image: 'javascript:bad' },
      ],
    },
    {
      rank: 2, id: 'PLsecond00000000000000000000000000', name: 'Dr. Insanity Podcasts', channel: 'Dr Insanity',
      channelId: 'UCins', verified: false, episodeCount: 130, updatedLabel: 'Updated 4 days ago',
      art: 'javascript:bad', episodes: [],
    },
  ],
  ...over,
});

test('the YouTube podcasts file is validated, secured, sorted and 48-hour stale', () => {
  const data = readYouTubePodcasts(sample(), { now });
  assert.equal(data.region, 'ca');
  assert.equal(data.shows.length, 2);
  assert.equal(data.shows[0].episodeCount, 4799);
  assert.deepEqual(data.shows[0].episodes.map((episode) => episode.id), ['newVideo222', 'oldVideo111']);
  assert.equal(data.shows[0].episodes[0].image, 'https://i.ytimg.com/vi/newVideo222/hqdefault.jpg');
  assert.equal(data.shows[1].art, '');
  assert.equal(readYouTubePodcasts(sample({ updated: now - CHART_STALE_MS - 1 }), { now }), null);
  assert.equal(readYouTubePodcasts({ updated: now, shows: [] }, { now }), null);
  assert.equal(readYouTubePodcasts(null, { now }), null);
  assert.equal(readYouTubePodcasts({ updated: now, shows: [{ id: '', name: '' }] }, { now }), null);
});

test('filtering YouTube podcasts matches name or channel and clears all with an empty query', () => {
  const shows = readYouTubePodcasts(sample(), { now }).shows;
  assert.equal(filterYouTubePodcasts(shows, '').length, 2);
  assert.deepEqual(filterYouTubePodcasts(shows, 'meidas').map((show) => show.name), ['The MeidasTouch Podcast']);
  assert.deepEqual(filterYouTubePodcasts(shows, 'insanity').map((show) => show.name), ['Dr. Insanity Podcasts']);
  assert.deepEqual(filterYouTubePodcasts(shows, 'nothing'), []);
});

test('the YouTube podcasts file is read once per cache window', async () => {
  clearYouTubePodcastCache();
  let calls = 0;
  const fetchImpl = async (url) => {
    calls++;
    assert.equal(url, 'youtube-podcasts.json');
    return { ok: true, json: async () => sample() };
  };
  const first = await loadYouTubePodcasts({ fetchImpl, now });
  const second = await loadYouTubePodcasts({ fetchImpl, now: now + 9 * 60_000 });
  assert.equal(first.shows.length, 2);
  assert.deepEqual(second, first);
  assert.equal(calls, 1);
  const third = await loadYouTubePodcasts({ fetchImpl, now: now + 11 * 60_000 });
  assert.equal(third.shows.length, 2);
  assert.equal(calls, 2);
  clearYouTubePodcastCache();
});
