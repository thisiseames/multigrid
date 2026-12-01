import test from 'node:test';
import assert from 'node:assert/strict';
import { wikiSlugs, wikiSearchUrl, wikiTitles, episodesFromWiki, episodesFromSummaries, findResults } from '../src/find-episode.js';

const ep = (season, number, name, summary = '') => ({ season, number, name, summary });
const seasons = [
  { season: 5, episodes: [ep(5, 16, 'The One with the Cop', 'Phoebe finds a police badge; Joey has a romantic dream about Monica; Rachel helps Ross move his new couch.'), ep(5, 1, "The One After Ross Says Rachel", 'Ross and Emily get married.')] },
  { season: 4, episodes: [ep(4, 12, 'The One with the Embryos', 'Phoebe has embryos implanted; the gang has a trivia quiz and Monica and Rachel lose their apartment.')] },
];

test('wiki addresses to try', () => {
  assert.deepEqual(wikiSlugs('Friends'), ['friends']);
  assert.deepEqual(wikiSlugs('The Bear'), ['thebear', 'the-bear', 'bear']);
  assert.ok(wikiSearchUrl('friends', 'pivot').startsWith('https://friends.fandom.com/api.php?action=query&list=search&srsearch=pivot'));
});

test('wiki pages → episodes; other pages left out', () => {
  const titles = wikiTitles({ query: { search: [{ title: 'The One With The Cop' }, { title: 'Ross Geller/Gallery' }, { title: 'The One with the Embryos (episode)' }] } });
  assert.deepEqual(episodesFromWiki(titles, seasons).map((e) => e.number), [16, 12]);
  assert.equal(wikiTitles('<html>not a wiki</html>'), null);
});

test('summary search: words that matter, best first', () => {
  assert.equal(episodesFromSummaries('moving the couch', seasons)[0].number, 16);
  assert.equal(episodesFromSummaries('the quiz where they lose the apartment', seasons)[0].number, 12);
  assert.deepEqual(episodesFromSummaries('the one where', seasons), []);
});

test('wiki first, then summaries, each once, up to 5', () => {
  const [a, b, c] = [seasons[0].episodes[0], seasons[0].episodes[1], seasons[1].episodes[0]];
  assert.deepEqual(findResults([c], [c, a, b], 2), [c, a]);
});
