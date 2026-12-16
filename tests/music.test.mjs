import test from 'node:test';
import assert from 'node:assert/strict';
import { musicAlbumTitle, musicArtistGroups, musicCountText } from '../src/music.js';

const artist = (name, id) => ({ input: `https://www.youtube.com/channel/${id}`, name, group: 'MUSIC' });
const album = (name, list) => ({ input: `https://www.youtube.com/playlist?list=${list}`, name, group: 'MUSIC' });

test('a MUSIC folder groups the artist channel with its prefixed albums', () => {
  const groups = musicArtistGroups([
    artist('DRAKE', 'UCaaaaaaaaaaaaaaaaaaaaaa'),
    album('DRAKE · TAKE CARE', 'PLtakecare'),
    album('DRAKE · NOTHING WAS THE SAME', 'PLnwts'),
    artist('EMINEM', 'UCbbbbbbbbbbbbbbbbbbbbbb'),
    album('EMINEM · THE MARSHALL MATHERS LP', 'PLmmlp'),
    { input: 'https://example.com/radio', name: 'DRAKE · RADIO', group: 'MUSIC' },
    { input: 'https://www.youtube.com/playlist?list=PLsolo', name: 'SOLO', group: 'MUSIC' },
  ]);
  assert.equal(groups.length, 2);
  assert.equal(groups[0].channel.name, 'DRAKE');
  assert.deepEqual(groups[0].albums.map((item) => item.name), ['DRAKE · TAKE CARE', 'DRAKE · NOTHING WAS THE SAME']);
  assert.equal(groups[1].channel.name, 'EMINEM');
  assert.deepEqual(groups[1].albums.map((item) => item.name), ['EMINEM · THE MARSHALL MATHERS LP']);
  assert.deepEqual(musicArtistGroups([artist('DRAKE', 'UCaaaaaaaaaaaaaaaaaaaaaa')]), []);
  assert.deepEqual(musicArtistGroups([]), []);
});

test('the artist prefix is removed from an album name only when it matches', () => {
  assert.equal(musicAlbumTitle('DRAKE', 'DRAKE · TAKE CARE'), 'TAKE CARE');
  assert.equal(musicAlbumTitle('drake', 'Drake · Take Care'), 'Take Care');
  assert.equal(musicAlbumTitle('DRAKE', 'TAKE CARE'), 'TAKE CARE');
  assert.equal(musicAlbumTitle('', 'TAKE CARE'), 'TAKE CARE');
  assert.equal(musicAlbumTitle('DRAKE', ''), '');
});

test('artists are alphabetical, not in the order they were added (owner, Nov 29)', () => {
  const ch = (name, id) => ({ input: `https://www.youtube.com/channel/UC${id.padEnd(22, 'x')}/videos`, name, group: 'MUSIC' });
  const al = (name, n) => ({ input: `https://music.youtube.com/playlist?list=OLAK5uy_${String(n).padEnd(33, 'x')}`, name, group: 'MUSIC' });
  const groups = musicArtistGroups([ch('THE WEEKND', 'a'), al('THE WEEKND · STARBOY', 1), ch('AKON', 'b'), al('AKON · TROUBLE', 2), ch('drake', 'c'), al('drake · VIEWS', 3)]);
  assert.deepEqual(groups.map((group) => group.channel.name), ['AKON', 'drake', 'THE WEEKND']);
});

test('singles: a saved video named "ARTIST · TITLE" joins the card as a single (plan notes/plans/singles.md)', () => {
  const video = (name, id) => ({ input: `https://www.youtube.com/watch?v=${id}`, name, group: 'MUSIC' });
  const groups = musicArtistGroups([
    video('FALL OUT BOY · ACES', 'YNtgQdfvhag'),
    artist('FALL OUT BOY', 'UCaaaaaaaaaaaaaaaaaaaaaa'),
    album('FALL OUT BOY · SO MUCH (FOR) STARDUST', 'OLAK5uy_stardust'),
    video('FALL OUT BOY · DOOMSDAY GENERATION (SLACKER FOR THE AGES)', 'Cj6fYm8obic'),
    artist('AKON', 'UCbbbbbbbbbbbbbbbbbbbbbb'),
    video('AKON · 123 BACK IT UP', 'AAAFmen7T2U'),
    video('SOMEONE ELSE · SONG', 'BBBBBBBBBBB'),
  ]);
  assert.deepEqual(groups.map((group) => group.channel.name), ['AKON', 'FALL OUT BOY'], 'a singles-only artist gets a card');
  assert.deepEqual(groups[1].albums.map((item) => item.name), ['FALL OUT BOY · SO MUCH (FOR) STARDUST']);
  assert.deepEqual(groups[1].singles.map((item) => item.name), ['FALL OUT BOY · ACES', 'FALL OUT BOY · DOOMSDAY GENERATION (SLACKER FOR THE AGES)'], 'as saved: newest added first');
  assert.equal(musicCountText(groups[1]), '1 album · 2 singles');
  assert.equal(musicCountText(groups[0]), '1 single');
  assert.equal(musicCountText({ albums: [1, 2], singles: [] }), '2 albums');
});

test('the same artist saved twice (two capitalisations or two channel links) is one artist, with every album once', () => {
  const UC = `UC${'r'.repeat(22)}`;
  const groups = musicArtistGroups([
    { input: 'https://www.youtube.com/@rihanna/videos', name: 'Rihanna', group: 'MUSIC' },
    { input: `https://www.youtube.com/channel/${UC}/videos`, name: 'RIHANNA', group: 'MUSIC', poster: 'https://pic/r.jpg' },
    album('RIHANNA · LOUD', 'PLloud'),
    album('Rihanna · ANTI', 'PLanti'),
    album('RIHANNA · LOUD', 'PLloud'),
    { input: 'https://www.youtube.com/watch?v=UMBRELLA001', name: 'RIHANNA · UMBRELLA', group: 'MUSIC' },
  ]);
  assert.equal(groups.length, 1);
  assert.equal(groups[0].channel.name, 'RIHANNA');
  assert.equal(groups[0].channel.input, `https://www.youtube.com/channel/${UC}/videos`);
  assert.equal(groups[0].channel.poster, 'https://pic/r.jpg');
  assert.deepEqual(groups[0].albums.map((item) => item.name), ['RIHANNA · LOUD', 'Rihanna · ANTI']);
  assert.deepEqual(groups[0].singles.map((item) => item.name), ['RIHANNA · UMBRELLA']);

  // Same name on two different channel URLs (one synced from each device with different ids): still one card.
  const sameName = musicArtistGroups([
    { input: `https://www.youtube.com/channel/UC${'a'.repeat(22)}/videos`, name: 'Rihanna', group: 'MUSIC' },
    { input: `https://www.youtube.com/channel/UC${'b'.repeat(22)}/videos`, name: 'RIHANNA', group: 'MUSIC' },
    album('RIHANNA · GOOD GIRL GONE BAD', 'PLgood'),
    album('RIHANNA · TALK THAT TALK', 'PLtalk'),
  ]);
  assert.equal(sameName.length, 1);
  assert.deepEqual(sameName[0].albums.map((item) => item.name), ['RIHANNA · GOOD GIRL GONE BAD', 'RIHANNA · TALK THAT TALK']);

  // Same UC id under another display name is the same channel: one card, albums from either name join it.
  const bridged = musicArtistGroups([
    { input: `https://www.youtube.com/channel/UC${'c'.repeat(22)}`, name: 'RiRi', group: 'MUSIC' },
    { input: `https://www.youtube.com/channel/UC${'c'.repeat(22)}/videos`, name: 'RIHANNA', group: 'MUSIC' },
    album('RiRi · ANTI', 'PLanti2'),
    album('RIHANNA · LOUD', 'PLloud2'),
  ]);
  assert.equal(bridged.length, 1);
  assert.deepEqual(bridged[0].albums.map((item) => item.name), ['RiRi · ANTI', 'RIHANNA · LOUD']);
  assert.deepEqual(bridged[0].channel.input, `https://www.youtube.com/channel/UC${'c'.repeat(22)}/videos`);
});
