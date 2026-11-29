import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { extractOf, productionSections, triviaFacts, wikiTextUrl } from '../src/trivia.js';

// Real Wikipedia articles (plain-text extracts), saved Nov 29.
const page = (name) => extractOf(JSON.parse(readFileSync(new URL(`./fixtures/trivia-${name}.json`, import.meta.url))));

test('address', () => {
  assert.match(wikiTextUrl('Arrival (film)'), /prop=extracts&explaintext=1&exsectionformat=wiki&titles=Arrival%20\(film\)$/);
});

test('only the production sections, tagged', () => {
  assert.deepEqual(productionSections(page('arrival')).map((section) => section.tag), ['Production', 'Filming', 'Effects', 'Language', 'Music']);
  const dune = productionSections(page('dune-2')).map((section) => section.tag);
  assert.ok(['Writing', 'Filming', 'Effects', 'Design', 'Music'].every((tag) => dune.includes(tag)));
  assert.ok(!productionSections(page('dune-2')).some((section) => /grossed \$|Rotten Tomatoes/i.test(section.text)), 'not Release/Reception');
});

test('facts: specific things, at most 2 per tag, at most 8', () => {
  const arrival = triviaFacts(page('arrival')).map((fact) => fact.text);
  assert.ok(arrival.some((text) => /56 days/.test(text)));
  assert.ok(arrival.some((text) => /Story of Your Life/.test(text)));
  const dune = triviaFacts(page('dune-2'));
  assert.ok(dune.length <= 8);
  assert.ok(dune.some((fact) => fact.tag === 'Filming' && /Budapest/.test(fact.text)));
  assert.ok(!dune.some((fact) => /^(She|The site) /.test(fact.text)), 'no sentence that leans on the one before');
  for (const tag of new Set(dune.map((fact) => fact.tag))) assert.ok(dune.filter((fact) => fact.tag === tag).length <= 2, tag);
});

test('a series with one Production section: more from it, no cast lists or renewals', () => {
  const facts = triviaFacts(page('black-doves')).map((fact) => fact.text);
  assert.ok(facts.includes('Barton derived the series name from the Black Dove, his local pub in Brighton.'));
  assert.ok(facts.includes('Filming began in London in October 2023.'));
  assert.ok(!facts.some((text) => /added to the cast|renewed|was announced/.test(text)));
});

test('no production section → no facts (no Trivia section)', () => {
  assert.deepEqual(triviaFacts('== Plot ==\nA man walks into a bar in Toronto in 1999 and orders 12 drinks.\n== Reception ==\nCritics praised it.'), []);
});
