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
