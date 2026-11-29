import test from 'node:test';
import assert from 'node:assert/strict';

const { readTwitchProfile, readTwitchStatus, viewerCount } = await import('../src/twitch.js');

test('twitch: a live channel keeps its title, game, viewers and start', () => {
  const status = readTwitchStatus([{
    login: 'kaicenat',
    displayName: 'KaiCenat',
    logo: 'https://static-cdn.jtvnw.net/avatar.png',
    bio: 'Streamer',
    banner: 'https://static-cdn.jtvnw.net/banner.jpeg',
    followers: 6500000,
    createdAt: '2019-01-01T00:00:00Z',
    roles: { isPartner: true },
    lastBroadcast: { startedAt: '2026-11-19T10:00:00Z', title: 'Last night' },
    stream: {
      type: 'live',
      title: 'PLAYING GTA 6',
      game: { displayName: 'Grand Theft Auto VI' },
      viewersCount: 25143,
      createdAt: '2026-11-20T12:39:09Z',
    },
  }], 'KaiCenat');
  assert.equal(status.live, true);
  assert.equal(status.name, 'KaiCenat');
  assert.equal(status.title, 'PLAYING GTA 6');
  assert.equal(status.game, 'Grand Theft Auto VI');
  assert.equal(status.viewers, 25143);
  assert.equal(status.logo, 'https://static-cdn.jtvnw.net/avatar.png');
  assert.equal(status.startedAt, Date.parse('2026-11-20T12:39:09Z'));
  assert.equal(status.bio, 'Streamer');
  assert.equal(status.banner, 'https://static-cdn.jtvnw.net/banner.jpeg');
  assert.equal(status.followers, 6500000);
  assert.equal(status.createdAt, Date.parse('2019-01-01T00:00:00Z'));
  assert.equal(status.partner, true);
  assert.deepEqual(status.lastStream, {
    title: 'Last night', startedAt: Date.parse('2026-11-19T10:00:00Z'),
  });
});

test('twitch: an offline channel is known, but not live', () => {
  const status = readTwitchStatus([{ login: 'hasanabi', displayName: 'HasanAbi', stream: null }], 'hasanabi');
  assert.equal(status.live, false);
  assert.equal(status.name, 'HasanAbi');
  assert.equal(status.title, '');
  assert.equal(status.game, '');
  assert.equal(status.viewers, 0);
});

test('twitch: an unknown channel, empty feed or non-https logo is handled quietly', () => {
  assert.equal(readTwitchStatus([], 'nobody'), null);
  assert.equal(readTwitchStatus(null, 'nobody'), null);
  assert.equal(readTwitchStatus([{ login: 'x', logo: 'http://example.com/a.png', stream: null }], 'x').logo, '');
});

test('twitch: viewer numbers are short', () => {
  assert.equal(viewerCount(999), '999');
  assert.equal(viewerCount(25143), '25k');
  assert.equal(viewerCount(1250000), '1.3M');
  assert.equal(viewerCount(0), '0');
});


test('twitch: the channel card keeps bio, followers, banner, dates and clips', () => {
  const profile = readTwitchProfile({ data: { user: {
    displayName: 'HasanAbi',
    description: 'Political commentator',
    followers: { totalCount: 3148457 },
    bannerImageURL: 'https://static-cdn.jtvnw.net/banner.jpeg',
    profileImageURL: 'https://static-cdn.jtvnw.net/avatar.jpeg',
    createdAt: '2018-03-23T20:06:49Z',
    clips: { edges: [
      { node: {
        id: '1', title: 'A clip', url: 'https://www.twitch.tv/hasanabi/clip/one',
        thumbnailURL: 'https://static-cdn.jtvnw.net/thumb.jpg', durationSeconds: 17,
        createdAt: '2026-11-28T12:00:00Z',
      } },
      { node: {
        id: '2', title: 'Newer clip', url: 'https://www.twitch.tv/hasanabi/clip/two',
        thumbnailURL: 'https://static-cdn.jtvnw.net/thumb2.jpg', durationSeconds: 20,
        createdAt: '2026-11-29T12:00:00Z',
      } },
    ] },
  } } }, 'hasanabi');
  assert.equal(profile.name, 'HasanAbi');
  assert.equal(profile.bio, 'Political commentator');
  assert.equal(profile.followers, 3148457);
  assert.equal(profile.banner, 'https://static-cdn.jtvnw.net/banner.jpeg');
  assert.equal(profile.avatar, 'https://static-cdn.jtvnw.net/avatar.jpeg');
  assert.equal(profile.createdAt, Date.parse('2018-03-23T20:06:49Z'));
  assert.deepEqual(profile.clips.map((clip) => clip.title), ['Newer clip', 'A clip']);
  assert.deepEqual(profile.clips[1], {
    id: '1', title: 'A clip', url: 'https://www.twitch.tv/hasanabi/clip/one',
    thumb: 'https://static-cdn.jtvnw.net/thumb.jpg', seconds: 17,
    createdAt: Date.parse('2026-11-28T12:00:00Z'),
  });
  assert.equal(readTwitchProfile({ data: { user: null } }, 'none'), null);
});
