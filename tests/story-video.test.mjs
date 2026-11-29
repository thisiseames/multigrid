import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { isProgramme, matchStory, nameWords, parseFeed, storyWords, wordCounts } from '../src/story-video.js';

// Real Reader stories and 13 official channels' YouTube feeds, saved Nov 29.
const { channels, feeds } = JSON.parse(readFileSync(new URL('./fixtures/sv-feeds.json', import.meta.url)));
const stories = JSON.parse(readFileSync(new URL('./fixtures/sv-stories.json', import.meta.url)));
const videos = Object.entries(feeds).flatMap(([id, xml]) => parseFeed(xml, channels[id]));
const counts = wordCounts([...stories.map((story) => story.title), ...videos.map((video) => video.title)]);
const story = (start) => stories.find((item) => item.title.startsWith(start));
const match = (start) => matchStory(story(start), videos, counts);

test('feeds: videos with title, time and channel; no Shorts, live streams or whole programmes', () => {
  assert.ok(videos.length > 150);
  assert.ok(videos.every((video) => /^[\w-]{11}$/.test(video.video) && video.channel && Number.isFinite(video.at)));
  for (const title of ['LIVE: ABC News Live - Saturday, November 28', 'Rosemary Barton Live | Nov. 29, 2026', 'Global National: Nov. 27, 2026 | Canada’s top court', 'The Wrap with Gillian Joseph | Saturday 28 November 2026', 'Full coverage | Spain heads to polls in snap election', 'UN rapporteur Albanese arrives in Mexico | AJ #shorts', 'What is the greatest Arsenal combined XI of all-time? | Premier League Weekend Live']) assert.ok(isProgramme(title), title);
  assert.ok(!isProgramme('National Guard deployed to Chicago'));
});

test('real matches from that day', () => {
  assert.equal(match('Student-led protests in Albania').channel, 'CNN');
  assert.match(match('UK makes demand to Argentina').title, /Falklands oil drilling/);
  assert.match(match('Zohran Mamdani has successful surgery').title, /Mamdani recovering/);
  assert.match(match('Pochettino admits Man Utd job is tougher').title, /Pochettino admits Man Utd job tougher/);
  assert.equal(match('WWE’s Bronson Reed Dies').channel, 'ESPN');
  assert.match(match('Doctors Without Borders').title, /Doctors Without Borders/);
});

test('no doubtful matches', () => {
  assert.equal(match('Pacific Blue Cross investigating cyber incident'), null, 'a different cyber incident (the DWP)');
  assert.equal(match('Why are there 2:05pm kick-offs'), null, 'not a Premier League chat show');
  for (const item of stories.filter((s) => /Connections|Wordle|Black Friday Deals/i.test(s.title))) assert.equal(matchStory(item, videos, counts), null, item.title);
  const old = { ...story('Student-led protests in Albania'), time: Date.parse('2026-11-20T12:00:00Z') };
  assert.equal(matchStory(old, videos, counts), null, 'more than 36 hours apart');
});

test('words', () => {
  assert.deepEqual([...storyWords("Man Utd 0-4 Brentford: Pochettino's verdict")], ['man', 'utd', 'brentford', 'pochettino', 'verdict']);
  assert.deepEqual([...nameWords('Explosion at a school in eastern Afghanistan kills 10')], ['afghanistan', '10']);
});
