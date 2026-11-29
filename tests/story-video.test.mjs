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

test('match reports take the game’s official highlights (highlights.json), skipping youth videos', async () => {
  const { matchGame } = await import('../src/story-video.js');
  const games = {
    a: { league: 'Premier League', title: 'Man Utd 0–4 Brentford', start: Date.parse('2026-11-28T15:00:00Z'), videos: [{ id: '4Xqrnxs17zY', title: 'Manchester United vs. Brentford FC | PREMIER LEAGUE HIGHLIGHTS | Week 12 | Fubo Canada' }] },
    b: { league: 'Premier League', title: 'Nottm Forest 3–2 Chelsea', start: Date.parse('2026-11-27T20:00:00Z'), videos: [{ id: 'Pd07_PcdukQ', title: 'Nottingham Forest vs. Chelsea FC | PREMIER LEAGUE HIGHLIGHTS' }] },
    c: { league: 'Champions League', title: 'Sporting 2–2 Man Utd', start: Date.parse('2026-11-25T20:00:00Z'), videos: [{ id: 'cICYhxnmWHA', title: 'Sporting U19s 2-2 Man Utd U19s | Highlights | UEFA Youth League' }, { id: 'C02Vp7ZJb4w', title: 'Sporting 2-2 Man Utd | Highlights | UEFA Champions League' }] },
  };
  const at = (iso) => Date.parse(iso);
  assert.deepEqual(matchGame({ title: "Man Utd 0 Brentford 4: Relegation concerns grow as Pochettino's first game at Old Trafford ends in humiliation", time: at('2026-11-28T18:00:00Z') }, games), { video: '4Xqrnxs17zY', channel: 'Premier League highlights', title: games.a.videos[0].title });
  assert.equal(matchGame({ title: 'Nottingham Forest 3 Chelsea 2: Where does this desperate defeat leave Xabi Alonso?', time: at('2026-11-28T09:00:00Z') }, games).video, 'Pd07_PcdukQ');
  assert.equal(matchGame({ title: 'Sporting 2-2 Man Utd: talking points', time: at('2026-11-26T09:00:00Z') }, games).video, 'C02Vp7ZJb4w', 'not the U19s');
  assert.equal(matchGame({ title: 'Pochettino admits Man Utd job is tougher than he expected', time: at('2026-11-28T20:00:00Z') }, games), null, 'one club only: not a match report');
  assert.equal(matchGame({ title: 'Man Utd v Brentford preview', time: at('2026-11-27T09:00:00Z') }, games), null, 'before kick-off');
});
