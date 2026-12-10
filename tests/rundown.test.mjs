import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { agoTime, commonWords, lengthSeconds, namesIn, rundownStories, showsLine, storyTitle } from '../src/rundown.js';

// Dec 10, 2026: the owner's 33 YouTube shows' last 15 uploads and the Reader's last 36 hours, as read that morning.
const day = JSON.parse(readFileSync(new URL('./fixtures/rundown-dec10.json', import.meta.url)));
const stories = rundownStories(day.takes, day.stories, day.now);
const find = (word) => stories.find((story) => story.words.includes(word));

test('real day: the AOC story gathers every show that covered it', () => {
  const aoc = find('aoc');
  assert.ok(aoc, 'an AOC story');
  for (const show of ['HASANABI', 'THE DAILY SHOW', 'POD SAVE AMERICA', 'THE MAJORITY REPORT WITH SAM SEDER']) assert.ok(aoc.shows.includes(show), show);
  assert.ok(aoc.takes.every((take) => /AOC/.test(take.title)));
  assert.equal(aoc.title, 'AOC Running For Senate');
});

test('real day: United 1-1 Leipzig is United fan channels only, not National League "United" clubs', () => {
  const united = find('leipzig');
  assert.equal(united.title, 'Manchester United 1-1 RB Leipzig');
  assert.ok(united.takes.every((take) => /Leipzig|Point Gained/i.test(take.title)), united.takes.map((t) => t.title).join(' / '));
  assert.ok(!stories.some((story) => story.takes.some((take) => /Southend|Boreham|Hartlepool/.test(take.title))));
});

test('real day: ordinary words never make a story, and a story is not titled by an unrelated article', () => {
  for (const story of stories) {
    for (const word of ['don', 'point', 'running', 'united', 'city', 'football', 'same']) assert.ok(!(story.words.length === 1 && story.words[0] === word), `${word} alone`);
  }
  const iran = find('iran');
  assert.ok(iran && !/terror plots/.test(iran.title), iran?.title);
  assert.ok(stories.length >= 5 && stories.length <= 8);
  // Each take is in one story only.
  const ids = stories.flatMap((story) => story.takes.map((take) => take.id));
  assert.equal(new Set(ids).size, ids.length);
});

test('a story needs two shows, or one show and a Reader story', () => {
  const now = Date.parse('2026-12-10T12:00:00Z');
  const take = (id, channel, title, hours = 2, seconds = 600) => ({ id, channel, title, at: now - hours * 3600000, seconds });
  const filler = Array.from({ length: 30 }, (_, i) => take(`f${i}`, `Other ${i}`, `Filler Story Number${i}`));
  assert.equal(rundownStories([take('a', 'TYT', 'Kash Patel In Moscow'), ...filler], [], now).length, 0);
  assert.equal(rundownStories([take('a', 'TYT', 'Kash Patel In Moscow'), take('b', 'TYT', 'Patel Moscow Trip Questions'), ...filler], [], now).length, 0, 'one show twice is not two shows');
  const two = rundownStories([take('a', 'TYT', 'Kash Patel In Moscow'), take('b', 'MS NOW', "Psaki: What was Kash Patel doing in Moscow?"), ...filler], [], now);
  assert.equal(two.length, 1);
  assert.deepEqual(two[0].shows.sort(), ['MS NOW', 'TYT']);
  const withArticle = rundownStories([take('a', 'TYT', 'Kash Patel In Moscow'), ...filler], [{ id: 's', title: 'Kash Patel visited Moscow, records show', summary: '', time: now - 3600000 }], now);
  assert.equal(withArticle.length, 1);
  assert.equal(withArticle[0].articles.length, 1);
  // Older than 36 hours is out; a whole episode can join but doesn't make a story.
  assert.equal(rundownStories([take('a', 'TYT', 'Kash Patel In Moscow', 40), take('b', 'MS NOW', 'Kash Patel Moscow', 2), ...filler], [], now).length, 0);
  // One shared first name is three different people, not a story.
  assert.equal(rundownStories([take('a', 'MLH', 'Knicks SKIP the White House, Owner James Dolan Goes Alone!'), take('b', 'Majority Report', 'Is James Carville OK??'), ...filler],
    [{ id: 's', title: 'Chelsea latest: James provides update on injury recovery', summary: '', time: now - 3600000 }], now).length, 0);
  assert.equal(rundownStories([take('a', 'TYT', 'Kash Patel In Moscow', 2, 7200), take('b', 'MS NOW', 'Kash Patel Moscow', 2), ...filler], [], now).length, 0);
});

test('small helpers', () => {
  const now = Date.parse('2026-12-10T12:00:00Z');
  assert.equal(agoTime('3 hours ago', now), now - 3 * 3600000);
  assert.equal(agoTime('Streamed 2 days ago', now), now - 2 * 86400000);
  // What YouTube's channel page actually says now (Dec 11: every take was dropped because of this).
  assert.equal(agoTime('1h ago', now), now - 3600000);
  assert.equal(agoTime('2d ago', now), now - 2 * 86400000);
  assert.equal(agoTime('Streamed 5h ago', now), now - 5 * 3600000);
  assert.equal(agoTime('1mo ago', now), now - 2592e6);
  assert.ok(Number.isNaN(agoTime('', now)));
  assert.equal(lengthSeconds('1:02:03'), 3723);
  assert.equal(lengthSeconds('12:45'), 765);
  assert.equal(showsLine(['A', 'B', 'C', 'D']), 'A, B, C + 1');
  assert.equal(showsLine(['A', 'B']), 'A, B');
  assert.ok(namesIn("AOC's Plan To Run").has('aoc'));
  assert.ok(!namesIn('Mike Huckabee: Don’t YOU Tell Israel').has('don'));
  assert.ok(commonWords(['we kept running late']).has('running'));
  assert.ok(!commonWords(['WE KEPT RUNNING LATE']).has('running'), 'all-capital titles say nothing');
  assert.equal(storyTitle([], [{ title: 'Big Tech is Powering Israel’s Genocide in Gaza' }, { title: 'Israel Bootlickers DEMAND NBC Apologize For Ad EXPOSING Genocide In Gaza' }], ['israel', 'genocide', 'gaza']), 'Big Tech is Powering Israel’s Genocide in Gaza');
});
