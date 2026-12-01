import test from 'node:test';
import assert from 'node:assert/strict';
import { hubPlace, visibleSeasons, timeLeft, parseEpisodePage, charactersUpTo, episodeCodes, pickInside, pickPodcasts } from '../src/show-hub.js';

const ep = (season, number, runtime = 43) => ({ season, number, name: `E${season}.${number}`, runtime });
const seasons = [
  { season: 1, episodes: [ep(1, 1), ep(1, 2)] },
  { season: 2, episodes: [ep(2, 1), ep(2, 2), ep(2, 3)] },
  { season: 3, episodes: [ep(3, 1)] },
];

test('where you are: done, total, previous/next, time left', () => {
  const place = hubPlace(seasons, { season: 2, episode: 2 });
  assert.deepEqual([place.done, place.total, place.percent, place.previous.number, place.next.number], [3, 6, 50, 1, 3]);
  assert.equal(place.minutesLeft, 43 * 3);
  assert.equal(timeLeft(5940), 'about 99 hours left');
  assert.equal(timeLeft(40), 'about 40 minutes left');
});

test('the spoiler line: nothing after your episode unless Show everything', () => {
  const shown = visibleSeasons(seasons, { season: 2, episode: 2 });
  assert.deepEqual(shown.map((s) => [s.season, s.episodes.length, s.hidden]), [[1, 2, 0], [2, 2, 1], [3, 0, 1]]);
  assert.deepEqual(visibleSeasons(seasons, { season: 2, episode: 2 }, true).map((s) => s.hidden), [0, 0, 0]);
});

const page = (season, number, cast) => `{{Episode\n|season   = ${season}\n|number   = ${number}\n|cast     = ${cast}\n|next = x\n}}\n==Cast==\n===Co-Stars===\n*[[Juliana Harkavy]] as [[Alisha (TV Series)|Alisha]]\n===Uncredited===\n*Unknown as [[Howard (TV Series)|Howard]]\n`;

test('an episode page: season, number and main cast (no co-stars or uncredited)', () => {
  const parsed = parseEpisodePage(page(4, 7, "[[Andrew Lincoln]] as [[Rick Grimes (TV Universe)|Rick Grimes]]**<br>[[Norman Reedus]] as [[Daryl Dixon (TV Universe)|Daryl Dixon]]*<br>[[David Morrissey]] as [[Philip Blake]]"));
  assert.deepEqual([parsed.season, parsed.number], [4, 7]);
  assert.deepEqual(parsed.cast.map((c) => `${c.actor}/${c.character}`), ['Andrew Lincoln/Rick Grimes', 'Norman Reedus/Daryl Dixon', 'David Morrissey/Philip Blake']);
});

test("characters you've met: up to your episode, most episodes first", () => {
  const pages = [
    parseEpisodePage(page(1, 1, '[[Andrew Lincoln]] as [[Rick Grimes (TV Universe)|Rick Grimes]]')),
    parseEpisodePage(page(1, 2, '[[Andrew Lincoln]] as [[Rick Grimes (TV Universe)|Rick Grimes]]<br>[[Steven Yeun]] as [[Glenn Rhee (TV Universe)|Glenn Rhee]]')),
    parseEpisodePage(page(2, 1, '[[Lauren Cohan]] as [[Maggie Rhee (TV Universe)|Maggie Greene]]')),
  ];
  assert.deepEqual(charactersUpTo(pages, { season: 1, episode: 2 }).map((c) => `${c.character}:${c.episodes.length}`), ['Rick Grimes:2', 'Glenn Rhee:1']);
});

test('episode codes as people write them', () => {
  for (const title of ['TWD S4E7 Rewatch', 'S04E07- Dead Weight', '4.07 | Dead Weight', 'Season 4 Episode 7 Recap', 'The Walking Dead S:4 | Dead Weight E:7', 'Inside Episode 407']) {
    assert.ok(episodeCodes(4, 7).some((code) => code.test(title)), title);
  }
  assert.ok(!episodeCodes(4, 7).some((code) => code.test('S4E17 review')));
});

test("the episode's behind-the-scenes video, from the show's channel", () => {
  const results = [
    { id: 'rev', title: 'The Walking Dead Season 4 Episode 7 Review', channel: 'Emergency Awesome' },
    { id: 'mk', title: 'Making of Episode 407 The Walking Dead: Dead Weight', channel: 'The Walking Dead' },
    { id: 'in', title: 'Inside Episode 407 The Walking Dead: Dead Weight', channel: 'The Walking Dead' },
    { id: 'no', title: 'Inside Episode 416: The Walking Dead: A', channel: 'The Walking Dead' },
  ];
  assert.equal(pickInside(results, 'The Walking Dead', 4, 7).id, 'in');
  assert.equal(pickInside(results.slice(0, 1), 'The Walking Dead', 4, 7), null);
});

test('podcasts on the episode: from when it aired first, rewatches marked, no spin-offs, one per show', () => {
  const day = 86400000;
  const aired = Date.parse('2013-11-24');
  const pods = [
    { title: '625: "Dead Weight" (TWD S4E7 Rewatch)', source: "The Walking Dead 'Cast", audio: 'a', time: aired + 3000 * day },
    { title: '122: "Dead Weight" (S4E7)', source: "The Walking Dead 'Cast", audio: 'b', time: aired + 2 * day },
    { title: '313: "The Wrong Side" (FTWD:S4E7)', source: "The Walking Dead 'Cast", audio: 'c', time: aired },
    { title: 'The Walking Dead, S04E07- Dead Weight', source: 'UNspoiled! The Walking Dead', audio: 'd', time: aired + 1000 * day },
    { title: 'Tulsa King - Season 3 - Episode 9 - Dead Weight', source: 'The TV Terminal', audio: 'e', time: aired },
  ];
  const picks = pickPodcasts(pods, { show: 'The Walking Dead', season: 4, number: 7, name: 'Dead Weight', airdate: '2013-11-24' });
  assert.deepEqual(picks.map((p) => [p.audio, p.rewatch]), [['b', false], ['d', true]]);
});
