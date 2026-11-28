import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { episodeUrl, isMissing, parseEpisodeSongs, parseSeason, pickSearchVideo, seasonUrl, showSlug, youtubeSearchUrl } from '../src/episode-music.js';

// Tunefind pages as r.jina.ai returned them, Nov 28 (long tracking links shortened).
const page = (name) => readFileSync(new URL(`./fixtures/tunefind-${name}.md`, import.meta.url), 'utf8');

test('show names as Tunefind writes them, and addresses', () => {
  assert.equal(showSlug('The West Wing'), 'the-west-wing');
  assert.equal(showSlug('BLACK DOVES'), 'black-doves');
  assert.equal(showSlug("Grey's Anatomy"), 'greys-anatomy');
  assert.equal(showSlug('Law & Order: SVU'), 'law-and-order-svu');
  assert.equal(showSlug('MobLand'), 'mobland');
  assert.equal(seasonUrl('black-doves', 1), 'https://r.jina.ai/https://www.tunefind.com/show/black-doves/season-1');
  assert.equal(episodeUrl('https://www.tunefind.com/show/black-doves/season-1/262362'), 'https://r.jina.ai/https://www.tunefind.com/show/black-doves/season-1/262362');
});

test('a show Tunefind does not have', () => {
  assert.equal(isMissing(page('missing')), true);
  assert.equal(isMissing(page('season')), false);
  assert.equal(isMissing(''), true);
});

test('the season page: episodes in order with their song counts', () => {
  const episodes = parseSeason(page('season'), 'black-doves', 1);
  assert.deepEqual(episodes.map((ep) => [ep.number, ep.name, ep.tracks]), [
    [1, 'To Love Then', 2], [2, 'A Little Black Dove', 1], [3, 'The Coming Night', 0],
    [4, 'Go Bang Time', 1], [5, 'The Cost of It All', 1], [6, 'In the Bleak Midwinter', 2]]);
  assert.equal(episodes[0].page, 'https://www.tunefind.com/show/black-doves/season-1/262362');
  assert.deepEqual(parseSeason(page('season'), 'black-doves', 2), [], 'only this season’s links count');
  assert.deepEqual(parseSeason('', 'x', 1), []);
});

test('an episode page: its own songs with the scene, not the page’s Popular Songs', () => {
  const songs = parseEpisodeSongs(page('episode'));
  assert.deepEqual(songs, [
    { title: 'Lonely This Christmas', artist: 'Mud', scene: 'Sam arrives in London.' },
    { title: 'Bang Bang', artist: 'Nancy Sinatra', scene: 'Ending scene' },
  ]);
  assert.deepEqual(parseEpisodeSongs(page('missing')), []);
  assert.deepEqual(parseEpisodeSongs(''), []);
});

test('playing a song: the official video from a YouTube search, never a mix, live take or cover', () => {
  const results = readFileSync(new URL('./fixtures/ytsearch-mud.md', import.meta.url), 'utf8');
  assert.equal(pickSearchVideo(results, { title: 'Lonely This Christmas', artist: 'Mud' }), 'NJ6kJ7GWtv0');
  assert.equal(pickSearchVideo(results, { title: 'Bang Bang', artist: 'Nancy Sinatra' }), '', 'nothing that names the song: no guess');
  const fake = '[Mix - Song A - Artist](https://www.youtube.com/watch?v=AAAAAAAAAAA)\n[Artist - Song A (Live)](https://www.youtube.com/watch?v=BBBBBBBBBBB)\n[Artist - Song A (Official Video)](https://www.youtube.com/watch?v=AAAAAAAAAAA)';
  assert.equal(pickSearchVideo(fake, { title: 'Song A', artist: 'Artist' }), 'AAAAAAAAAAA', 'a mix sharing the id does not hide the official video');
  assert.equal(youtubeSearchUrl({ title: 'Bang Bang', artist: 'Nancy Sinatra' }), 'https://r.jina.ai/https://www.youtube.com/results?search_query=Bang%20Bang%20Nancy%20Sinatra');
});
