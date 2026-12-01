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
  assert.deepEqual(charactersUpTo(pages, { season: 2, episode: 1 }).map((c) => `${c.character}:${c.episodes.length}`), ['Rick Grimes:2', 'Glenn Rhee:1']);
  // The episode you're on doesn't count yet: Glenn first appears in S1 E2.
  assert.deepEqual(charactersUpTo(pages, { season: 1, episode: 2 }).map((c) => c.character), ['Rick Grimes']);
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

test('the after-show episode: same night, named after it; Atlantic numbering from TMDB by air date', async () => {
  const { afterShowOf, afterShowEpisode, parseTmdbSeason, atlanticAfterEpisode } = await import('../src/show-hub.js');
  assert.equal(afterShowOf('The Walking Dead').tmdb, 42021);
  assert.equal(afterShowOf('Succession'), null);
  const after = [{ season: 3, number: 6, airdate: '2013-11-17', name: 'Live Bait' }, { season: 3, number: 7, airdate: '2013-11-24', name: 'Dead Weight' }];
  assert.equal(afterShowEpisode({ airdate: '2013-11-24', name: 'Dead Weight' }, after).number, 7);
  assert.equal(afterShowEpisode({ airdate: '2010-10-31', name: 'Days Gone Bye' }, after), null);
  const html = ['data-episode-number="6" data-season-number="3" href="x"', 'data-episode-number="6" data-season-number="3"', '<span class="date">November 17, 2013</span>', 'data-episode-number="8" data-season-number="3"', '<span class="date">November  24, 2013</span>'].join('\n');
  const tmdb = parseTmdbSeason(html);
  assert.deepEqual(tmdb, [{ season: 3, number: 6, date: '2013-11-17' }, { season: 3, number: 8, date: '2013-11-24' }]);
  assert.deepEqual(atlanticAfterEpisode(after[1], tmdb), { season: 3, number: 8 });
  assert.deepEqual(atlanticAfterEpisode(after[1], []), { season: 3, number: 7 });
});

test('Did you know?: plain facts, no spoilers', async () => {
  const { episodeTrivia } = await import('../src/show-hub.js');
  const page = `==Trivia==
*First appearance of [[Mitch Dolgen (TV Series)|Mitch Dolgen]].
*First appearance of [[Alisha (TV Series)|Alisha]].
*Last appearance of [[Caesar Martinez (TV Series)|Caesar Martinez]]. ''(Flashback)''
*The title of the episode, '''"Dead Weight"''', refers to Pete's corpse down at the bottom of the lake.
**A sub-point that should not show up on its own line at all.
*This episode marks the moment the group will later return to in Season 6.
*Filming took place at the same farm used for [[Hershel Greene|Hershel]]'s house in earlier seasons.
==Goofs==
*Not trivia.`;
  const facts = episodeTrivia(page, { season: 4, number: 7, met: new Set(['Alisha (TV Series)']) });
  assert.deepEqual(facts, [
    'First appearance of Alisha.',
    'The title of the episode, "Dead Weight", refers to Pete\'s corpse down at the bottom of the lake.',
    "Filming took place at the same farm used for Hershel's house in earlier seasons.",
  ]);
});

test("music in the episode: the episode's songs, not the show's score", async () => {
  const { episodeOnly } = await import('../src/episode-music.js');
  const score = Array.from({ length: 30 }, (_, i) => ({ title: i === 3 ? 'Negan' : `Cue ${i}`, artist: 'Bear McCreary', scene: '' }));
  const songs = [{ title: 'The Last Pale Light In the West', artist: 'Ben Nichols', scene: 'Beginning of the episode' }, { title: 'Une Larme', artist: 'Jeno Jando', scene: 'Brian plays with Megan' }, { title: 'This Old Death', artist: 'Ben Nichols', scene: '' }, ...score];
  assert.deepEqual(episodeOnly(songs).map((s) => s.title), ['The Last Pale Light In the West', 'Une Larme']);
  assert.deepEqual(episodeOnly([{ title: 'A', artist: 'X', scene: '' }, ...score]).map((s) => s.title), ['A']);
});

test('characters: one card per name', async () => {
  const { charactersUpTo } = await import('../src/show-hub.js');
  const pages = [
    { season: 3, number: 1, cast: [{ actor: 'David Morrissey', character: 'Philip Blake', page: 'Philip Blake (TV Series)' }] },
    { season: 4, number: 6, cast: [{ actor: 'David Morrissey', character: 'Philip Blake', page: 'Philip Blake' }] },
  ];
  const people = charactersUpTo(pages, { season: 4, episode: 7 });
  assert.equal(people.length, 1);
  assert.equal(people[0].episodes.length, 2);
});

test("a character whose name changes is one card, named as in the latest episode you've seen", async () => {
  const { charactersUpTo } = await import('../src/show-hub.js');
  const pages = [
    { season: 2, number: 1, cast: [{ actor: 'Lauren Cohan', character: 'Maggie Greene', page: 'Maggie Rhee (TV Universe)' }] },
    { season: 6, number: 1, cast: [{ actor: 'Lauren Cohan', character: 'Maggie Rhee', page: 'Maggie Rhee (TV Universe)' }] },
  ];
  assert.deepEqual(charactersUpTo(pages, { season: 3, episode: 1 }).map((p) => p.character), ['Maggie Greene']);
  assert.deepEqual(charactersUpTo(pages, { season: 8, episode: 10 }).map((p) => [p.character, p.episodes.length]), [['Maggie Rhee', 2]]);
});

test('bios: backstory + the main show seasons up to yours; spin-offs and the overview left out', async () => {
  const { bioPlan } = await import('../src/show-hub.js');
  const sections = [
    [2, 1, 'Overview'], [2, 2, 'Pre-Apocalypse'], [3, 3, 'Northern Georgia'], [2, 4, 'Post-Apocalypse'], [3, 5, 'Survival Instinct'],
    [3, 10, 'TV Series'], [4, 11, 'Season 1'], [4, 12, 'Season 2'], [4, 18, 'Season 8'], [4, 19, 'Onslaught'], [4, 20, 'Season 9'],
    [3, 30, 'Fear the Walking Dead'], [4, 31, 'Season 8'], [2, 40, 'Killed Victims'],
  ].map(([level, index, line]) => ({ level: String(level), index: String(index), line }));
  const plan = bioPlan(sections, { season: 8 });
  assert.deepEqual([plan.before, plan.overview, plan.seasons.map((s) => `${s.season}@${s.index}`)], ['2', null, ['1@11', '2@12', '8@18']]);
  assert.equal(bioPlan(sections, { season: 8, everything: true }).overview, '1');
});

test('bios: per-episode parts, the season you are on only up to what you watched', async () => {
  const { buildBio, plainWiki } = await import('../src/show-hub.js');
  const season = (eps) => `{{SeasonCollapsed\n|content=\n${eps.map(([name, text]) => `;"[[${name} (TV Series)|${name}]]"\n${text} Second sentence here.\n`).join('\n')}}}`;
  const bio = buildBio({
    before: "Daryl grew up in [[Georgia]] with his brother {{Cite|x}}. He was a hunter.<ref>x</ref>\n\nMore.",
    seasons: [{ season: 7, wikitext: season([['The Day Will Come', 'Daryl is held captive.']]) }, { season: 8, wikitext: season([['Mercy', 'Daryl leads an attack.'], ['Honor', 'Daryl fights at Alexandria.'], ['The Lost and the Plunderers', 'Daryl talks with Rick.']]) }],
    current: { season: 8, episode: 10 },
    watched: new Set(['Mercy', 'Honor']),
  });
  assert.equal(bio.before, 'Daryl grew up in Georgia with his brother. He was a hunter.');
  assert.deepEqual(bio.seasons.map((s) => [s.season, s.parts.map((p) => `${p.episode}: ${p.text}`)]), [[7, ['The Day Will Come: Daryl is held captive.']], [8, ['Mercy: Daryl leads an attack.', 'Honor: Daryl fights at Alexandria.']]]);
  assert.deepEqual(plainWiki('[[File:A.png|thumb|[[Rick]] smiles]]\nText [[Rick Grimes (TV Universe)|Rick]] says.'), ['Text Rick says.']);
});

test('bios: each episode keeps the wiki\'s whole write-up, every paragraph', async () => {
  const { buildBio } = await import('../src/show-hub.js');
  const wikitext = `;"[[The Damned (TV Series)|The Damned]]"\nRick fades into the screen.\n\nRick leads [[Alexandria]] in an attack on the [[Sanctuary]].{{Cite|x}}\n\nHe finds a photo of [[Gracie]].\n;"[[Monsters]]"\nRick is attacked.\n`;
  const bio = buildBio({ before: 'Rick was a deputy.\n\nHe married Lori.', seasons: [{ season: 8, wikitext }], current: { season: 8, episode: 10 }, watched: new Set(['The Damned', 'Monsters']) });
  const damned = bio.seasons[0].parts.find((p) => p.episode === 'The Damned');
  assert.deepEqual(damned.paragraphs, ['Rick fades into the screen.', 'Rick leads Alexandria in an attack on the Sanctuary.', 'He finds a photo of Gracie.']);
  assert.deepEqual(bio.beforeAll, ['Rick was a deputy.', 'He married Lori.']);
});
