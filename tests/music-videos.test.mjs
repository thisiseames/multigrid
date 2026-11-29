import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ageDays, isOfficialVideo, isTheirs, musicVideos, recentVideos, videoSearchUrl, videoSongTitle } from '../src/music-videos.js';

test('official videos only', () => {
  assert.equal(isOfficialVideo({ title: 'The Weeknd - Blinding Lights (Official Video)' }), true);
  assert.equal(isOfficialVideo({ title: 'The Weeknd - Gasoline (Official Music Video)' }), true);
  assert.equal(isOfficialVideo({ title: 'The Weeknd - Blinding Lights (Official Lyric Video)' }), false);
  assert.equal(isOfficialVideo({ title: 'The Weeknd - Dawn FM (Official Visualizer)' }), false);
  assert.equal(isOfficialVideo({ title: 'The Weeknd - Blinding Lights (Official Audio)' }), false);
  assert.equal(isOfficialVideo({ title: 'The Weeknd - Live at SoFi Stadium (Official Video)' }), false);
  assert.equal(isOfficialVideo({ title: 'Interview with The Weeknd' }), false);
  assert.equal(isOfficialVideo({ title: 'Kanye West - Stronger', channel: 'KanyeWestVEVO' }), true);
});

test('their channels only', () => {
  assert.equal(isTheirs({ channelId: 'UC1' }, 'The Weeknd', 'UC1'), true);
  assert.equal(isTheirs({ channel: 'TheWeekndVEVO' }, 'THE WEEKND'), true);
  assert.equal(isTheirs({ channel: 'The Weeknd - Topic' }, 'The Weeknd'), true);
  assert.equal(isTheirs({ channel: 'Reacts Daily' }, 'The Weeknd'), false);
});

test('age from YouTube\'s "ago" text', () => {
  assert.equal(ageDays('2w ago'), 14);
  assert.equal(ageDays('3 weeks ago'), 21);
  assert.equal(ageDays('10y ago'), 3650);
  assert.equal(ageDays('5 days ago'), 5);
  assert.equal(ageDays('Streamed 1 month ago'), 30);
  assert.equal(ageDays('3 hours ago'), 0);
  assert.equal(ageDays(''), Infinity);
});

test('the shelf: theirs, official, once per song, newest first; recent ones', () => {
  const uploads = [
    { id: 'a', title: 'The Weeknd - Hong Kong (Official Music Video)', published: '2 weeks ago' },
    { id: 'z', title: 'The Weeknd - Hong Kong (Official Lyric Video)', published: '2 weeks ago' },
  ];
  const search = [
    { id: 'b', title: 'The Weeknd - Blinding Lights (Official Video)', published: '6y ago', channel: 'The Weeknd', channelId: 'UC1' },
    { id: 'a', title: 'The Weeknd - Hong Kong (Official Music Video)', published: '2w ago', channel: 'The Weeknd', channelId: 'UC1' },
    { id: 'c', title: 'The Weeknd - Blinding Lights (Official Video) 4K', published: '1y ago', channel: 'Fan uploads', channelId: 'UC9' },
    { id: 'd', title: 'The Weeknd - Blinding Lights (Official Video)', published: '5y ago', channel: 'TheWeekndVEVO', channelId: 'UC2' },
    { id: 'e', title: 'The Weeknd - Drive (Official Music Video)', published: '1y ago', channel: 'The Weeknd', channelId: 'UC1' },
  ];
  const shelf = musicVideos({ uploads, search }, 'The Weeknd', 'UC1');
  assert.deepEqual(shelf.map((video) => video.id), ['a', 'e', 'b']);
  assert.deepEqual(recentVideos(shelf).map((video) => video.id), ['a']);
  assert.ok(videoSearchUrl('The Weeknd').includes('The%20Weeknd%20official%20music%20video'));
});

test('song title from a video title', () => {
  assert.equal(videoSongTitle('The Weeknd - Blinding Lights (Official Video)', 'THE WEEKND'), 'Blinding Lights');
  assert.equal(videoSongTitle('The Weeknd ft. Future - Double Fantasy (Official Music Video)', 'The Weeknd'), 'Double Fantasy');
  assert.equal(videoSongTitle('Stronger', 'Kanye West'), 'Stronger');
});
