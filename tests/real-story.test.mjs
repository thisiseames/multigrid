import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseRealStory, realStoryHeading, realStoryQuery, realStoryTimeline } from '../src/real-story.js';

// Saved Wikidata answer shapes for the real-story query, Nov 30.
const fixture = (name) => JSON.parse(readFileSync(new URL(`./fixtures/real-story-${name}.json`, import.meta.url)));

test('real story: the query asks for sources, real subjects, pictures, dates and page links', () => {
  const byItem = realStoryQuery({ item: 'Q487' });
  assert.match(byItem, /BIND\(wd:Q487 AS \?work\)/);
  assert.match(byItem, /wdt:P144/);
  assert.match(byItem, /wdt:P921/);
  assert.match(byItem, /wdt:P569/);
  assert.match(byItem, /wdt:P570/);
  assert.match(byItem, /wdt:P585/);
  assert.match(byItem, /schema:about/);
  assert.match(realStoryQuery({ imdb: 'tt15398776' }), /wdt:P345 "tt15398776"/);
  assert.equal(realStoryQuery({}), '');
  assert.equal(realStoryQuery({ item: 'not-an-item' }), '');
});

test('real story: a novel adaptation is one Based on card, with author, cover and year', () => {
  const story = parseRealStory(fixture('dune'));
  assert.equal(story.subjects.length, 0);
  assert.equal(story.sources.length, 1);
  const [book] = story.sources;
  assert.equal(book.name, 'Dune');
  assert.equal(book.description, '1965 novel by Frank Herbert');
  assert.deepEqual(book.authors, ['Frank Herbert']);
  assert.equal(book.publishedYear, 1965);
  assert.equal(book.wiki, 'Dune_(novel)');
  assert.match(book.image, /^https:\/\/commons\.wikimedia\.org\/.+\?width=240$/);
  assert.deepEqual(realStoryTimeline(story), [{ year: 1965, text: 'Dune published' }]);
});

test('real story: a true story keeps the biography and the real event, deduped and best known first', () => {
  const story = parseRealStory(fixture('oppenheimer'));
  assert.equal(story.sources.length, 1);
  assert.deepEqual(story.sources[0].authors, ['Kai Bird', 'Martin J. Sherwin']);
  assert.equal(story.subjects.length, 2);
  assert.deepEqual(story.subjects.map((subject) => subject.name), ['J. Robert Oppenheimer', 'Manhattan Project']);
  assert.equal(story.subjects[0].bornYear, 1904);
  assert.equal(story.subjects[0].diedYear, 1967);
  assert.equal(story.subjects[1].eventYear, 1942);
  assert.deepEqual(realStoryTimeline(story), [
    { year: 1904, text: 'J. Robert Oppenheimer born' },
    { year: 1942, text: 'Manhattan Project' },
    { year: 1967, text: 'J. Robert Oppenheimer died' },
    { year: 2005, text: 'American Prometheus published' },
  ]);
});

test('real story: a game adaptation keeps its creator and hides the real-story heading', () => {
  const story = parseRealStory(fixture('last-of-us'));
  assert.equal(story.sources.length, 1);
  assert.deepEqual(story.sources[0].authors, ['Naughty Dog']);
  assert.equal(story.sources[0].publishedYear, 2013);
  assert.equal(story.subjects.length, 0);
});

test('real story: the heading never claims a true story from a novel or game alone', () => {
  assert.equal(realStoryHeading(parseRealStory(fixture('dune'))), 'Based on');
  assert.equal(realStoryHeading(parseRealStory(fixture('last-of-us'))), 'Based on');
  assert.equal(realStoryHeading(parseRealStory(fixture('oppenheimer'))), 'The Real Story');
  assert.equal(realStoryHeading(null), 'Based on');
});

test('real story: nothing linked, Q-number labels and broken pictures are dropped', () => {
  assert.equal(parseRealStory(fixture('empty')), null);
  assert.equal(parseRealStory(null), null);
  const story = parseRealStory({ results: { bindings: [
    {
      source: { value: 'http://www.wikidata.org/entity/Q1' },
      sourceLabel: { value: 'Q987' },
      sourceImage: { value: 'javascript:alert(1)' },
      subject: { value: 'http://www.wikidata.org/entity/Q2' },
      subjectLabel: { value: 'A real person' },
      subjectDescription: { value: 'a real person' },
      subjectArticle: { value: 'https://example.com/not-wikipedia' },
      subjectDate: { value: '1950-01-01T00:00:00Z' },
    },
    {
      subject: { value: 'http://www.wikidata.org/entity/Q3' },
      subjectLabel: { value: 'Arrakis' },
      subjectDescription: { value: 'fictional planet' },
      subjectDate: { value: '1965-01-01T00:00:00Z' },
    },
    {
      subject: { value: 'http://www.wikidata.org/entity/Q4' },
      subjectLabel: { value: 'A broad concept' },
      subjectDescription: { value: 'idea' },
    },
  ] } });
  assert.equal(story.sources.length, 0);
  assert.equal(story.subjects.length, 1);
  assert.equal(story.subjects[0].name, 'A real person');
  assert.equal(story.subjects[0].image, '');
  assert.equal(story.subjects[0].wiki, '');
});

test('real story: dates are only sourced facts, sorted, unique and capped', () => {
  const story = { sources: [{ name: 'A', publishedYear: 2000 }], subjects: [
    { name: 'B', bornYear: 1900, diedYear: 1980 },
    { name: 'C', eventYear: 1950 },
  ] };
  assert.deepEqual(realStoryTimeline(story, 3).map((fact) => fact.year), [1900, 1950, 1980]);
  assert.deepEqual(realStoryTimeline({ sources: [{ name: 'A', publishedYear: 2000 }] }, 5), [{ year: 2000, text: 'A published' }]);
  assert.deepEqual(realStoryTimeline(null), []);
});
